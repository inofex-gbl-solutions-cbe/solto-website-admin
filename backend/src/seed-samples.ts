import { INestApplication } from '@nestjs/common';
import { getRepositoryToken } from '@nestjs/typeorm';
import type { Repository } from 'typeorm';
import * as fs from 'fs';
import * as path from 'path';
import {
  Capability, Certification, Download, Facility, Industry, JobOpening, Leader, Milestone, Offering, Project, ProductCategory, SiteSetting, Workspace,
} from './entities';
import { DEFAULT_SETTINGS, SettingsService, STORAGE } from './services';
import { PUBLIC_BUCKET, sbEnabled, sbUpload } from './supabase';

/**
 * Every start, once per workspace: sample content for each Website content module, so the admin and the websites
 * are not empty. Only modules that have no rows yet in that workspace are filled; nothing already entered is changed.
 *
 * General catalogue content (categories, services, capabilities, industries, facilities) is shown on the website.
 * Company facts that only the company can confirm (projects, leadership, certifications, history, job openings) are added
 * hidden / unpublished / draft: edit them, then switch them on.
 */
export async function ensureSampleContent(app: INestApplication) {
  const repo = <T>(e: any) => app.get(getRepositoryToken(e)) as Repository<T>;
  const site = repo<SiteSetting>(SiteSetting);
  const settings = app.get(SettingsService);

  for (const [key, data] of Object.entries(SAMPLES)) {
    const ws = (await repo<Workspace>(Workspace).findOne({ where: { key } }))?.id;
    if (!ws) continue;
    const FLAG = `seed_samples_v1@${ws}`;
    if (await site.findOne({ where: { key: FLAG } })) continue;

    const fill = async (e: any, rows: any[]) => {
      const r = repo<any>(e);
      if (await r.count({ where: { workspaceId: ws } })) return;
      await r.save(rows.map((x, i) => r.create({ sortOrder: i + 1, ...x, workspaceId: ws })));
    };

    // Products are never created here: they are added in the admin (Website content > Products & services).
    const offers = repo<any>(Offering);
    const left = await offers.find({ where: { workspaceId: ws } });
    if (!left.some((o: Offering) => o.kind === 'SERVICE')) {
      await offers.save(data.services.map((x, i) => offers.create({ kind: 'SERVICE', sortOrder: 100 + i, ...x, workspaceId: ws })));
    }

    await fill(ProductCategory, data.categories);
    await fill(Capability, data.capabilities);
    await fill(Industry, data.industries);
    await fill(Facility, data.facilities);
    await fill(Project, data.projects.map((x) => ({ published: false, caseStudy: true, ...x })));
    await fill(Leader, data.leaders.map((x) => ({ active: false, ...x })));
    await fill(Certification, data.certifications.map((x) => ({ published: false, ...x })));
    await fill(Milestone, data.milestones.map((x) => ({ active: false, ...x })));
    await fill(JobOpening, data.jobs.map((x) => ({ status: 'DRAFT', ...x })));

    // Company profile: fill empty fields; a workspace still showing the built-in placeholder profile gets this website's own.
    const stored = await site.findOne({ where: { key: ws === 1 ? 'website_profile' : `website_profile@${ws}` } });
    const cur: any = await settings.get('website_profile', ws);
    const placeholder = !stored || cur.heroTitle === DEFAULT_SETTINGS.website_profile.heroTitle;
    const next: any = placeholder ? { ...cur, ...data.profile } : { ...cur };
    for (const [k, v] of Object.entries(data.profile)) {
      const empty = Array.isArray(next[k]) ? !next[k].length : !next[k];
      if (empty) next[k] = v;
    }
    // text saved through a wrong encoding shows "Â·" instead of "·"
    for (const k of Object.keys(next)) if (typeof next[k] === 'string') next[k] = next[k].replace(/Â·/g, '·');
    await settings.set('website_profile', next, ws);

    await site.save(site.create({ key: FLAG, value: { at: new Date().toISOString() } as any }));
    console.log(`Sample website content added for workspace "${key}"`);
  }
}


/** Starter PDFs for Website content > Brochures & downloads (built by scripts/make-downloads.py from the live content). */
const DOWNLOADS: { file: string; title: string; category: string; summary: string }[] = [
  { file: 'company-brochure.pdf', title: 'Company Brochure', category: 'Company', summary: 'Who we are, what we do, our facilities, the industries we serve and our approach to quality.' },
  { file: 'product-catalogue.pdf', title: 'Product Catalogue', category: 'Product catalogues', summary: 'The full product range by category, with typical specifications, applications and benefits.' },
];

/**
 * Once per workspace: puts the starter brochure and catalogue (assets/downloads/<workspace key>/) in its Downloads list,
 * so the website's Downloads page is not empty. Skipped when the workspace already has downloads; a deleted one stays deleted.
 */
export async function ensureSampleDownloads(app: INestApplication) {
  const site = app.get(getRepositoryToken(SiteSetting)) as Repository<SiteSetting>;
  const downloads = app.get(getRepositoryToken(Download)) as Repository<Download>;
  for (const w of await (app.get(getRepositoryToken(Workspace)) as Repository<Workspace>).find()) {
    const dir = path.join(process.cwd(), 'assets', 'downloads', w.key);
    if (!fs.existsSync(dir)) continue;
    const FLAG = `seed_downloads_v1@${w.id}`;
    if (await site.findOne({ where: { key: FLAG } })) continue;
    if (!(await downloads.count({ where: { workspaceId: w.id } }))) {
      const rows: Partial<Download>[] = [];
      for (const [i, d] of DOWNLOADS.entries()) {
        const src = path.join(dir, d.file);
        if (!fs.existsSync(src)) continue;
        const name = `${Date.now()}-${w.key}-${d.file}`;
        if (sbEnabled()) await sbUpload(PUBLIC_BUCKET(), name, src, 'application/pdf');
        else fs.copyFileSync(src, path.join(STORAGE, 'uploads', name));
        rows.push({ workspaceId: w.id, title: d.title, category: d.category, summary: d.summary, file: `/files/uploads/${name}`, sortOrder: i + 1, active: true });
      }
      await downloads.save(rows.map((r) => downloads.create(r)));
      console.log(`Brochure and catalogue added to the downloads of workspace "${w.key}"`);
    }
    await site.save(site.create({ key: FLAG, value: { at: new Date().toISOString() } as any }));
  }
}


type Sample = {
  profile: Record<string, any>; categories: any[]; services: any[]; capabilities: any[]; industries: any[];
  facilities: any[]; projects: any[]; leaders: any[]; certifications: any[]; milestones: any[]; jobs: any[];
};

/** Photos already published on the engineering website. */
const ENG = 'https://solto-innovation-aviation.vercel.app/bgr/photos';

const SAMPLES: Record<string, Sample> = {
  // ---------- Workspace 1: the engineering website (precision fasteners) ----------
  main: {
    profile: {
      tagline: 'Precision fasteners. Engineered to hold.',
      heroEyebrow: 'Bolts  ·  Nuts  ·  Washers  ·  Screws  ·  Anchors',
      heroTitle: 'Precision Fasteners. Engineered to Hold.',
      heroText: 'Bolts, nuts, washers, screws and anchors manufactured to ISO, DIN and IS standards, with in-house forging, thread rolling, heat treatment and testing.',
      overview: 'Solto Innovations and Aviation Pvt. Ltd. is an engineering company manufacturing high-tensile bolts, nuts, washers, screws and anchors with in-house cold forging, thread rolling, heat treatment and testing. From automotive and machinery to construction, power and solar structures, our fasteners deliver consistent quality, traceable batches and dependable on-time supply.',
      history: 'Solto began as a precision engineering workshop and grew into a fastener manufacturer with its own forging, thread rolling, heat treatment and testing, supplying OEMs, distributors and export customers.',
      vision: 'To be India\'s most dependable fastener manufacturer, known for precision, traceability and on-time supply.',
      mission: 'To manufacture fasteners that hold every time, through disciplined processes, tested materials and service that makes ordering simple.',
      values: [
        'Precision | Rolled threads and controlled processes hold 6g / 6H tolerances lot after lot.',
        'Traceability | Every lot is traceable from wire rod to finished part.',
        'Tested quality | Tensile, hardness, torque and salt-spray testing with test certificates.',
        'On-time supply | High-volume output for OEM, distributor and export orders.',
      ],
      stats: ['M3–M64 | Size range', '4.6–12.9 | Property classes', 'ISO · DIN | IS · ASTM standards', 'In-house | Forge to finish'],
      qualityPolicy: 'Every lot is traceable from wire rod to finished part, tested and shipped with the documents you need.',
      qualityPoints: ['Raw material test certificates for every heat', 'In-process dimensional checks', 'Tensile, proof-load and hardness testing', 'Torque and salt-spray testing', 'Lot traceability and test certificates', 'Calibrated gauges and instruments'],
    },
    categories: [
      { name: 'Bolts', slug: 'bolts', icon: 'Wrench', image: `${ENG}/bolts-8.jpg`, summary: 'Hex bolts, flange bolts, carriage bolts and structural bolts.' },
      { name: 'Nuts', slug: 'nuts', icon: 'Cog', image: `${ENG}/nuts-3.jpg`, summary: 'Hex, nylock, flange, dome and wing nuts.' },
      { name: 'Washers', slug: 'washers', icon: 'Layers', image: `${ENG}/washers-3.jpg`, summary: 'Flat, spring and lock washers in steel and stainless.' },
      { name: 'Screws', slug: 'screws', icon: 'Drill', image: `${ENG}/screws-13.jpg`, summary: 'Socket head cap screws, machine screws and self-tapping screws.' },
      { name: 'Anchors', slug: 'anchors', icon: 'Hammer', image: `${ENG}/anchors-9.jpg`, summary: 'Wedge, sleeve and drop-in anchors for concrete and masonry.' },
      { name: 'Pins & Dowels', slug: 'pins', icon: 'Ruler', image: `${ENG}/pins-3.jpg`, summary: 'Dowel pins, spring pins and studs.' },
    ],
    services: [
      { title: 'Custom Fasteners to Drawing', icon: 'PenTool', summary: 'Special bolts, screws and cold-forged parts made to your drawing and specification.', highlights: ['Drawing review', 'Samples before bulk', 'Repeat orders'] },
      { title: 'OEM & Bulk Supply', icon: 'Truck', summary: 'Volume pricing and scheduled deliveries for OEM, distributor and export orders.', highlights: ['Scheduled dispatch', 'Kitting and packing', 'GST invoicing'] },
      { title: 'Testing & Certification', icon: 'FileCheck', summary: 'Mechanical and corrosion testing with test certificates for each lot.', highlights: ['Tensile and hardness', 'Salt spray', 'Lot certificates'] },
    ],
    capabilities: [
      { title: 'Forging & Cold Heading', slug: 'forging-cold-heading', category: 'Manufacturing', icon: 'Hammer', summary: 'Multi-station cold heading produces strong, grain-aligned bolts, nuts and screws with minimal waste.', highlights: ['Multi-station headers', 'Hot forging for large sizes', 'Grain-aligned strength'] },
      { title: 'Thread Rolling & Machining', slug: 'thread-rolling-machining', category: 'Manufacturing', icon: 'Cog', summary: 'Rolled threads and CNC machining hold 6g / 6H tolerances for smooth, repeatable assembly.', highlights: ['Rolled threads', 'CNC turning', '6g / 6H tolerance'] },
      { title: 'Heat Treatment & Plating', slug: 'heat-treatment-plating', category: 'Manufacturing', icon: 'Zap', summary: 'Controlled hardening, tempering and corrosion protection for every property class.', highlights: ['Hardening and tempering', 'Zinc and zinc-nickel', 'Hot-dip galvanising'] },
      { title: 'Test & Inspection', slug: 'test-inspection', category: 'Quality', icon: 'ScanSearch', summary: 'Tensile, hardness, torque and salt-spray testing with lot traceability and test certificates.', highlights: ['Tensile and proof load', 'Hardness', 'Salt spray'] },
      { title: 'Production Capacity', slug: 'production-capacity', category: 'Supply', icon: 'Factory', summary: 'High-volume output from M3 to M64 supports OEM, distributor and export orders.', highlights: ['M3 to M64', 'OEM schedules', 'Export packing'] },
    ],
    industries: [
      { name: 'Automotive', icon: 'Car', summary: 'Engine, chassis and body fasteners for vehicles and components.' },
      { name: 'Machinery & Equipment', icon: 'Cog', summary: 'Fasteners for industrial machines, pumps, motors and gearboxes.' },
      { name: 'Construction & Structures', icon: 'Building2', summary: 'Structural bolts and anchors for steel and concrete.' },
      { name: 'Power & Energy', icon: 'Zap', summary: 'Fasteners for transmission, substations and power plants.' },
      { name: 'Solar Structures', icon: 'Factory', summary: 'Mounting-structure bolts, nuts and anchors for solar plants.' },
      { name: 'Railways', icon: 'TrainFront', summary: 'Fasteners for rolling stock and track work.' },
    ],
    facilities: [
      { name: 'Cold Forging Shop', summary: 'Multi-station cold headers for bolts, screws and nuts.', specs: ['Sizes | M3 – M24', 'Process | Multi-station cold heading'] },
      { name: 'Thread Rolling & CNC', summary: 'Thread rolling machines and CNC lathes for threads and special parts.', specs: ['Tolerance | 6g / 6H'] },
      { name: 'Heat Treatment', summary: 'Controlled hardening and tempering for property classes up to 12.9.', specs: ['Classes | 8.8, 10.9, 12.9'] },
      { name: 'Testing Laboratory', summary: 'Mechanical, dimensional and corrosion testing for every lot.', specs: ['Tests | Tensile, hardness, torque, salt spray'] },
    ],
    projects: [
      { title: 'OEM fastener kit for a machinery maker (sample)', slug: 'sample-oem-fastener-kit', client: 'Client name', industry: 'Machinery & Equipment', tags: ['Bolts', 'Nuts'],
        summary: 'Sample reference: replace with a real customer project, then switch on Published.', challenge: 'Describe the customer\'s requirement.', solution: 'Describe what was supplied.', outcome: 'Describe the result.' },
      { title: 'Solar structure fasteners (sample)', slug: 'sample-solar-fasteners', client: 'Client name', industry: 'Solar Structures', tags: ['HDG bolts'],
        summary: 'Sample reference: replace with a real customer project, then switch on Published.', challenge: 'Describe the customer\'s requirement.', solution: 'Describe what was supplied.', outcome: 'Describe the result.' },
    ],
    leaders: [
      { name: 'Name', designation: 'Managing Director', bio: 'Sample entry: add the name, photo and a short bio, then switch on.' },
      { name: 'Name', designation: 'Head of Manufacturing', bio: 'Sample entry: add the name, photo and a short bio, then switch on.' },
      { name: 'Name', designation: 'Head of Quality', bio: 'Sample entry: add the name, photo and a short bio, then switch on.' },
    ],
    certifications: [
      { name: 'ISO 9001:2015 (sample)', kind: 'CERTIFICATION', issuer: 'Certification body', scope: 'Sample entry: add the real certificate number, validity and scope, then publish.' },
      { name: 'ISO 898-1 test reports (sample)', kind: 'COMPLIANCE', issuer: 'In-house laboratory', scope: 'Mechanical properties tested to ISO 898-1 for each lot.' },
    ],
    milestones: [
      { year: 'Year', title: 'Company founded (sample)', description: 'Sample entry: add the year and what happened, then switch on.' },
      { year: 'Year', title: 'Cold forging line commissioned (sample)', description: 'Sample entry: add the year and what happened, then switch on.' },
      { year: 'Year', title: 'Testing laboratory set up (sample)', description: 'Sample entry: add the year and what happened, then switch on.' },
    ],
    jobs: [],
  },

  // ---------- Construction products & equipment website ----------
  construction: {
    profile: {
      heroEyebrow: 'Construction products  ·  Equipment  ·  Project supply',
      history: 'We started by supplying equipment and tools to local builders and contractors. Listening to what sites needed, we grew into a complete construction products and equipment brand, with a dealer network, demonstrations and after-sales service.',
      stats: ['7+ | Product categories', '6 | Application sectors', 'Bulk | Project supply', 'After-sales | Service & spares'],
      qualityPolicy: 'We supply products we would use on our own sites: checked before dispatch, backed by clear technical information and supported after the sale.',
      qualityPoints: ['Products checked before dispatch', 'Clear specifications for every product', 'Genuine spares', 'Demonstrations before purchase', 'Service and maintenance support', 'Transparent pricing and invoicing'],
    },
    categories: [],
    services: [],
    capabilities: [],
    industries: [],
    facilities: [
      { name: 'Showroom & Demonstration Area', summary: 'See the equipment working before you buy.', specs: ['Live demonstrations', 'Product experts on hand'] },
      { name: 'Warehouse & Dispatch', summary: 'Stock of fast-moving products for quick dispatch to sites and dealers.', specs: ['Scheduled deliveries', 'Project kitting'] },
      { name: 'Service Workshop', summary: 'Repairs, servicing and genuine spares for the equipment we supply.', specs: ['Trained technicians', 'Genuine spares'] },
    ],
    projects: [],
    leaders: [
      { name: 'Name', designation: 'Managing Director', bio: 'Sample entry: add the name, photo and a short bio, then switch on.' },
      { name: 'Name', designation: 'Head of Sales', bio: 'Sample entry: add the name, photo and a short bio, then switch on.' },
      { name: 'Name', designation: 'Head of Service', bio: 'Sample entry: add the name, photo and a short bio, then switch on.' },
    ],
    certifications: [
      { name: 'ISO 9001:2015 (sample)', kind: 'CERTIFICATION', issuer: 'Certification body', scope: 'Sample entry: add the real certificate number, validity and scope, then publish.' },
      { name: 'Authorised dealer certificate (sample)', kind: 'APPROVAL', issuer: 'Manufacturer', scope: 'Sample entry: add the brand and scope, then publish.' },
    ],
    milestones: [
      { year: 'Year', title: 'Company founded (sample)', description: 'Sample entry: add the year and what happened, then switch on.' },
      { year: 'Year', title: 'Dealer network launched (sample)', description: 'Sample entry: add the year and what happened, then switch on.' },
      { year: 'Year', title: 'Service workshop opened (sample)', description: 'Sample entry: add the year and what happened, then switch on.' },
    ],
    jobs: [
      { title: 'Sales Engineer – Construction Equipment', department: 'Sales & Marketing', location: 'Coimbatore, Tamil Nadu', jobType: 'Full-time', experience: '1 - 3 years', openings: 2,
        skills: ['Construction equipment', 'Customer visits', 'Quotations'], description: 'Sample opening: edit the details, then publish.' },
      { title: 'Service Technician', department: 'Engineering', location: 'Coimbatore, Tamil Nadu', jobType: 'Full-time', experience: '1 - 4 years', openings: 2,
        skills: ['Engines', 'Hydraulics', 'Troubleshooting'], description: 'Sample opening: edit the details, then publish.' },
    ],
  },
};
