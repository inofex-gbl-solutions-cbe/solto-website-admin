import { INestApplication } from '@nestjs/common';
import { getRepositoryToken } from '@nestjs/typeorm';
import type { Repository } from 'typeorm';
import {
  Capability, Certification, Facility, Industry, JobOpening, Leader, Milestone, Offering, Project, ProductCategory, SiteSetting, Workspace,
} from './entities';
import { DEFAULT_SETTINGS, SettingsService } from './services';

/**
 * Every start, once per workspace: sample content for each Website content module, so the admin and the websites
 * are not empty. Only modules that have no rows yet in that workspace are filled; nothing already entered is changed.
 *
 * General catalogue content (categories, products, services, capabilities, industries, facilities) is shown on the website.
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

    // Starter products marked "(sample)" and never edited or shown are replaced by the full sample catalogue.
    const offers = repo<any>(Offering);
    const products = await offers.find({ where: { workspaceId: ws, kind: 'PRODUCT' } });
    if (products.length && products.every((p: Offering) => !p.active && /\(sample\)$/.test(p.title))) await offers.remove(products);
    const left = await offers.find({ where: { workspaceId: ws } });
    if (!left.some((o: Offering) => o.kind === 'PRODUCT')) {
      const start = left.length;
      await offers.save(data.products.map((x, i) => offers.create({ kind: 'PRODUCT', sortOrder: start + i + 1, ...x, workspaceId: ws })));
    }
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

const slug = (s: string) => s.toLowerCase().replace(/&/g, 'and').replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '');
const product = (title: string, category: string, icon: string, summary: string, specs: string[], applications: string[], benefits: string[], featured = false) =>
  ({ title, slug: slug(title), category, icon, summary, specs, applications, benefits, highlights: benefits.slice(0, 3), featured, active: true });

type Sample = {
  profile: Record<string, any>; categories: any[]; products: any[]; services: any[]; capabilities: any[]; industries: any[];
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
    products: [
      product('Hex Bolt', 'Bolts', 'Wrench', 'High-tensile hex head bolts, fully or partly threaded, for machinery and structures.',
        ['Size | M6 – M64', 'Property class | 4.6, 8.8, 10.9, 12.9', 'Standard | ISO 4014 / 4017, DIN 931 / 933, IS 1364', 'Finish | Plain, black, zinc, HDG'],
        ['Machinery', 'Structural steel', 'Automotive'], ['Rolled threads', 'Lot traceability', 'Test certificates'], true),
      product('Flange Bolt', 'Bolts', 'Wrench', 'Hex flange bolts with an integral washer face that spreads the load.',
        ['Size | M6 – M20', 'Property class | 8.8, 10.9', 'Standard | DIN 6921, ISO 4162', 'Finish | Zinc, zinc-nickel'],
        ['Automotive', 'Machinery'], ['No separate washer', 'Even clamp load', 'Fast assembly']),
      product('Hex Nut', 'Nuts', 'Cog', 'Hex nuts matched to bolt property classes.',
        ['Size | M3 – M64', 'Property class | 8, 10, 12', 'Standard | ISO 4032, DIN 934, IS 1363', 'Finish | Plain, zinc, HDG'],
        ['General engineering', 'Structures'], ['Matched to bolt grade', 'Rolled-thread fit', 'Bulk supply'], true),
      product('Nylock Nut', 'Nuts', 'Cog', 'Prevailing-torque nuts with a nylon insert that resists vibration.',
        ['Size | M3 – M24', 'Standard | DIN 985, ISO 10511', 'Material | Steel, stainless A2 / A4'],
        ['Vibrating machinery', 'Automotive'], ['Resists loosening', 'Reusable', 'No extra locking part']),
      product('Flat Washer', 'Washers', 'Layers', 'Plain flat washers to spread load and protect the surface.',
        ['Size | M3 – M64', 'Standard | DIN 125, ISO 7089, IS 2016', 'Material | Steel, stainless'],
        ['General engineering'], ['Load spreading', 'Surface protection', 'All sizes stocked']),
      product('Socket Head Cap Screw', 'Screws', 'Drill', 'Alloy-steel socket head cap screws for high-strength, compact joints.',
        ['Size | M3 – M36', 'Property class | 10.9, 12.9', 'Standard | ISO 4762, DIN 912', 'Finish | Black oxide, zinc'],
        ['Tooling and dies', 'Machinery'], ['High strength', 'Compact head', 'Precise fit'], true),
      product('Wedge Anchor', 'Anchors', 'Hammer', 'Torque-controlled expansion anchors for fixing to concrete.',
        ['Size | M8 – M20', 'Material | Zinc-plated steel, stainless', 'Use | Cracked and non-cracked concrete'],
        ['Construction', 'Solar structures', 'Racking'], ['High holding power', 'Through-fixing', 'Quick install']),
      product('Dowel Pin', 'Pins & Dowels', 'Ruler', 'Hardened and ground dowel pins for accurate location.',
        ['Diameter | 2 – 25 mm', 'Standard | ISO 8734, DIN 6325', 'Tolerance | m6'],
        ['Tooling and fixtures', 'Machinery'], ['Accurate location', 'Hardened and ground', 'Custom lengths']),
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
    products: [
      product('Concrete Mixer', 'Concrete Equipment', 'Truck', 'Diesel and electric drum mixers for site concrete, with or without hopper.',
        ['Drum capacity | 350 – 500 L', 'Output per batch | 0.2 – 0.3 m³', 'Power | 5 – 10 HP diesel / electric', 'Mobility | Towable with pneumatic tyres'],
        ['Residential construction', 'Commercial buildings'], ['Consistent mix', 'Low running cost', 'Spares available'], true),
      product('Needle Vibrator', 'Concrete Equipment', 'Zap', 'Concrete needle vibrators to remove air and compact fresh concrete.',
        ['Needle diameter | 25 – 60 mm', 'Shaft length | 2 – 6 m', 'Drive | Electric / petrol'],
        ['Columns and slabs', 'Foundations'], ['Dense, void-free concrete', 'Light and portable', 'Easy needle change']),
      product('Power Trowel', 'Concrete Equipment', 'Cog', 'Walk-behind power trowels for smooth, level concrete floors.',
        ['Diameter | 600 – 1200 mm', 'Engine | 5.5 – 9 HP petrol', 'Blades | 4 per rotor'],
        ['Industrial floors', 'Warehouses'], ['Smooth finish', 'Faster floors', 'Adjustable pitch']),
      product('Adjustable Steel Prop', 'Formwork & Scaffolding', 'Layers', 'Telescopic steel props for slab and beam formwork.',
        ['Height range | 2.0 – 3.5 m', 'Safe working load | up to 20 kN', 'Finish | Painted / galvanised'],
        ['Slab formwork', 'Beam support'], ['Quick height adjustment', 'Reusable', 'Rental or purchase'], true),
      product('Cuplock Scaffolding', 'Formwork & Scaffolding', 'Layers', 'Cuplock system scaffolding for access and support work.',
        ['Vertical lengths | 1.0 – 3.0 m', 'Ledger lengths | 0.6 – 2.5 m', 'Material | Steel tube'],
        ['High-rise buildings', 'Bridges'], ['Fast erection', 'No loose fittings', 'High load capacity']),
      product('Plate Compactor', 'Compaction & Road Equipment', 'TrafficCone', 'Forward plate compactors for soil, sand and paver compaction.',
        ['Plate size | 500 × 600 mm', 'Centrifugal force | 12 – 20 kN', 'Engine | 5.5 HP petrol'],
        ['Roads and pathways', 'Foundations'], ['Even compaction', 'Easy to move', 'Low vibration handle'], true),
      product('Tamping Rammer', 'Compaction & Road Equipment', 'TrafficCone', 'Rammers for compaction in trenches and confined areas.',
        ['Impact force | 10 – 14 kN', 'Shoe size | 280 × 340 mm', 'Engine | 4-stroke petrol'],
        ['Trenches', 'Pipelines'], ['Deep compaction', 'Narrow spaces', 'Durable shoe']),
      product('Material Hoist', 'Material Handling & Lifting', 'Forklift', 'Builder\'s hoists to lift bricks, cement and materials to upper floors.',
        ['Capacity | 500 – 1000 kg', 'Lift height | up to 30 m', 'Drive | Electric'],
        ['Multi-storey buildings'], ['Saves labour', 'Safety brakes', 'Modular mast']),
      product('Electric Wire Rope Hoist', 'Material Handling & Lifting', 'Forklift', 'Wire rope hoists for lifting on site and in workshops.',
        ['Capacity | 250 kg – 2 t', 'Lift height | 12 – 30 m', 'Power | Single / three phase'],
        ['Sites and workshops'], ['Smooth lifting', 'Overload protection', 'Remote pendant']),
      product('Demolition Breaker', 'Power Tools & Accessories', 'Drill', 'Electric breakers for concrete and masonry demolition.',
        ['Impact energy | 20 – 60 J', 'Power | 1500 – 2000 W', 'Tool holder | Hex 30 mm'],
        ['Renovation', 'Demolition'], ['High impact', 'Anti-vibration', 'Long service life']),
      product('Core Cutting Machine', 'Power Tools & Accessories', 'Drill', 'Diamond core drills for clean holes through concrete and brick.',
        ['Bit range | 25 – 200 mm', 'Power | 2000 – 3000 W', 'Mount | Hand-held / stand'],
        ['MEP openings', 'Plumbing'], ['Clean holes', 'Wet drilling', 'Rig stand available']),
      product('Waterproofing Compound', 'Construction Materials & Chemicals', 'BrickWall', 'Cementitious and polymer waterproofing for roofs, basements and wet areas.',
        ['Type | Cementitious / polymer', 'Coverage | as per data sheet', 'Pack | 20 kg / 20 L'],
        ['Roofs', 'Basements', 'Bathrooms'], ['Leak protection', 'Easy application', 'Technical guidance']),
      product('Safety Helmet', 'Site Safety Products', 'HardHat', 'Industrial safety helmets with adjustable ratchet harness.',
        ['Standard | IS 2925', 'Material | HDPE', 'Harness | Ratchet, 6-point'],
        ['All sites'], ['Impact protection', 'Comfortable fit', 'Bulk pricing']),
      product('Full Body Harness', 'Site Safety Products', 'HardHat', 'Fall-arrest full body harness with lanyard for work at height.',
        ['Standard | IS 3521', 'Attachment | Dorsal D-ring', 'Lanyard | Double, with shock absorber'],
        ['Work at height', 'Scaffolding'], ['Fall protection', 'Adjustable', 'Tested hardware']),
    ],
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
