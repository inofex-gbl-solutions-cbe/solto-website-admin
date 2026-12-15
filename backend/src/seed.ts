import { INestApplication } from '@nestjs/common';
import { getRepositoryToken } from '@nestjs/typeorm';
import * as bcrypt from 'bcryptjs';
import { SiteSetting, Workspace, Capability, Certification, Facility, Industry, Offering, Project, ProductCategory, Leader, Milestone, Department, ExperienceLevel, JobOpening, JobType, Location, SalaryRange, NotificationSetting, Role, User } from './entities';
import { ACTIONS, MODULES } from './common';
import { SettingsService } from './services';

const all = (mods: readonly string[], acts: readonly string[] = ACTIONS) => Object.fromEntries(mods.map((m) => [m, [...acts]]));

/** First start on an empty schema: roles, a super admin, a department, a sample job and notification settings. */
export async function seedIfEmpty(app: INestApplication) {
  const repo = <T>(e: any) => app.get(getRepositoryToken(e)) as import('typeorm').Repository<T>;
  const roles = repo<Role>(Role);
  if (await roles.count()) return;
  console.log('Seeding initial data...');

  const superRole = await roles.save(roles.create({ name: 'Super Admin', description: 'Everything: users, roles, settings', isSuper: true, permissions: all(MODULES) }));
  await roles.save(roles.create({
    name: 'Content Manager', description: 'Website banners, hero video and branding',
    permissions: { dashboard: ['view'], ...all(['banners', 'content']), settings: ['view', 'edit'] },
  }));
  await roles.save(roles.create({
    name: 'HR / Sales', description: 'Jobs, applications and enquiries',
    permissions: { dashboard: ['view'], ...all(['careers', 'enquiries']), masters: ['view'], notifications: ['view'] },
  }));

  const users = repo<User>(User);
  await users.save(users.create({ name: 'Super Admin', email: 'admin@solto.com', role: superRole, passwordHash: await bcrypt.hash('Admin@123', 10) }));

  const deps = repo<Department>(Department);
  await deps.save([deps.create({ name: 'Engineering', sortOrder: 1 }), deps.create({ name: 'Sales & Marketing', sortOrder: 2 })]);

  const jobs = repo<JobOpening>(JobOpening);
  await jobs.save(jobs.create({
    title: 'Senior Sales Executive', department: 'Sales & Marketing', location: 'Chennai, Tamil Nadu', jobType: 'Full-time', experience: '2 - 4 years',
    salaryRange: 'As per industry', openings: 3, skills: ['Negotiation', 'CRM', 'Communication', 'MS Office'], status: 'PUBLISHED', hrEmail: 'hr@company.com',
    description: 'Describe the role, daily work and who should apply.',
  }));

  const ns = repo<NotificationSetting>(NotificationSetting);
  for (const event of ['enquiry_new', 'application_new']) await ns.save(ns.create({ event, inApp: true, email: true, whatsapp: false }));

  await app.get(SettingsService).get('website');
  console.log('Seed complete. Admin: admin@solto.com / Admin@123');
}

/** Every start: fill the location and job-type masters when they are empty (also on databases seeded before they existed). */
export async function ensureMasters(app: INestApplication) {
  const repo = <T>(e: any) => app.get(getRepositoryToken(e)) as import('typeorm').Repository<T>;
  const locs = repo<Location>(Location);
  if (!(await locs.count())) {
    await locs.save(['Coimbatore, Tamil Nadu', 'Chennai, Tamil Nadu', 'Bengaluru, Karnataka', 'Remote'].map((name, i) => locs.create({ name, sortOrder: i + 1 })));
  }
  const types = repo<JobType>(JobType);
  if (!(await types.count())) {
    await types.save(['Full-time', 'Part-time', 'Contract', 'Internship'].map((name, i) => types.create({ name, sortOrder: i + 1 })));
  }
  const exp = repo<ExperienceLevel>(ExperienceLevel);
  if (!(await exp.count())) {
    await exp.save(['Fresher', '0 - 1 years', '1 - 3 years', '1 - 4 years', '2 - 5 years', '3 - 6 years', '5+ years'].map((name, i) => exp.create({ name, sortOrder: i + 1 })));
  }
  const sal = repo<SalaryRange>(SalaryRange);
  if (!(await sal.count())) {
    await sal.save(['As per industry standards', '₹1.5 - 2.5 LPA', '₹2.5 - 4 LPA', '₹3 - 5 LPA', '₹4 - 6 LPA', '₹6 - 9 LPA', '₹8 - 12 LPA'].map((name, i) => sal.create({ name, sortOrder: i + 1 })));
  }
}

/** Every start: make sure both websites exist as workspaces. Workspace 1 is the original website (all data saved before
 *  workspaces existed belongs to it); workspace 2 is the defence corporate website, which starts with website 1's branding. */
export async function ensureWorkspaces(app: INestApplication) {
  const repo = <T>(e: any) => app.get(getRepositoryToken(e)) as import('typeorm').Repository<T>;
  const ws = repo<Workspace>(Workspace);
  if (!(await ws.count())) {
    await ws.save(ws.create({ key: 'main', name: 'Engineering Website', websiteUrl: 'https://solto-innovation-aviation.vercel.app', sortOrder: 1 }));
    await ws.save(ws.create({ key: 'construction', name: 'Construction Website', websiteUrl: '', sortOrder: 2 }));
  }
  // The second website was first set up as a defence site; it is the construction products & equipment brand.
  const old = await ws.findOne({ where: { key: 'defence' } });
  if (old && !(await ws.findOne({ where: { key: 'construction' } }))) { old.key = 'construction'; old.name = 'Construction Website'; await ws.save(old); }
  const second = await ws.findOne({ where: { key: 'construction' } });
  const settings = app.get(SettingsService);
  const site = repo<SiteSetting>(SiteSetting);
  if (second && !(await site.findOne({ where: { key: `website@${second.id}` } }))) {
    const w: any = await settings.get('website');
    await settings.set('website', { ...w }, second.id);
  }
}

/** Every start: Content Manager rights on the content module, and (once) starter content for the construction website.
 *  Products and projects start hidden because they are details only the company can confirm. */
export async function ensureContent(app: INestApplication) {
  const repo = <T>(e: any) => app.get(getRepositoryToken(e)) as import('typeorm').Repository<T>;
  const roles = repo<Role>(Role);
  const cm = await roles.findOne({ where: { name: 'Content Manager' } });
  if (cm && !cm.permissions?.content) { cm.permissions = { ...(cm.permissions || {}), content: ['view', 'create', 'edit', 'delete', 'publish', 'export'] }; await roles.save(cm); }

  const ws = (await repo<Workspace>(Workspace).findOne({ where: { key: 'construction' } }))?.id;
  if (!ws) return;
  const site = repo<SiteSetting>(SiteSetting);
  const FLAG = `seed_construction@${ws}`;
  if (await site.findOne({ where: { key: FLAG } })) return;

  // Clear the earlier defence starter content of this workspace, then fill construction content.
  for (const e of [Capability, Offering, Industry, Facility, Project, Certification, Leader, Milestone, ProductCategory]) await repo<any>(e).delete({ workspaceId: ws });
  const settings = app.get(SettingsService);
  const w: any = await settings.get('website', ws);
  await settings.set('website', { ...w, companyName: 'Your Brand', legalName: '', logo: '', favicon: '' }, ws);
  await settings.set('website_profile', {
    tagline: 'Construction products & equipment',
    heroEyebrow: 'Construction products  ·  Equipment  ·  Project supply',
    heroTitle: 'Products and equipment that keep every site moving',
    heroText: 'A complete range of construction products and equipment for builders, contractors and dealers, with technical guidance, bulk supply and dependable after-sales support.',
    heroImage: '',
    overview: 'We supply construction products and equipment to builders, contractors, infrastructure projects and dealers. Our range covers concrete and compaction equipment, formwork, material handling, tools and site safety, backed by product guidance, demonstrations and after-sales service.',
    history: '',
    vision: 'To be the most dependable construction products and equipment brand for builders, contractors and channel partners.',
    mission: 'To supply the right products for every application, with clear technical information, fair pricing, on-time delivery and support that continues after the sale.',
    values: [
      'Right product for the job | Guidance to choose the right product and specification for each application.',
      'Bulk & project supply | Volume pricing and scheduled deliveries for contractors and projects.',
      'Dealer & distributor support | Product training, marketing material and technical backing for partners.',
      'After-sales service | Spares, service and support long after delivery.',
    ],
    stats: [],
    qualityPolicy: '', qualityPoints: [], mapQuery: '', linkedin: '',
  }, ws);

  const fill = async (e: any, rows: any[]) => { const r = repo<any>(e); await r.save(rows.map((x, i) => r.create({ sortOrder: i + 1, ...x, workspaceId: ws }))); };
  await fill(ProductCategory, [
    { name: 'Concrete Equipment', slug: 'concrete-equipment', icon: 'Truck', summary: 'Concrete mixers, vibrators, power trowels and concrete handling equipment.' },
    { name: 'Formwork & Scaffolding', slug: 'formwork-scaffolding', icon: 'Layers', summary: 'Formwork systems, props, scaffolding and accessories for safe, fast cycles.' },
    { name: 'Compaction & Road Equipment', slug: 'compaction-road-equipment', icon: 'TrafficCone', summary: 'Plate compactors, rammers, rollers and road-work equipment.' },
    { name: 'Material Handling & Lifting', slug: 'material-handling', icon: 'Forklift', summary: 'Hoists, winches, trolleys and lifting equipment for the site.' },
    { name: 'Power Tools & Accessories', slug: 'power-tools', icon: 'Drill', summary: 'Breakers, drills, cutters, grinders and accessories.' },
    { name: 'Construction Materials & Chemicals', slug: 'materials-chemicals', icon: 'BrickWall', summary: 'Admixtures, waterproofing, grouts and repair materials.' },
    { name: 'Site Safety Products', slug: 'site-safety', icon: 'HardHat', summary: 'Helmets, harnesses, barricades and site safety essentials.' },
  ]);
  const sample = (title: string, category: string, icon: string, specs: string[]) => ({
    kind: 'PRODUCT', title, slug: title.toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, ''), category, icon, active: false,
    summary: 'Sample product: replace the description, photos and specifications, then switch on "Show on website".',
    specs, applications: ['Residential construction', 'Commercial buildings'], benefits: ['Describe a key benefit', 'Describe another benefit'], highlights: [],
  });
  await fill(Offering, [
    sample('Concrete Mixer (sample)', 'Concrete Equipment', 'Truck', ['Drum capacity | e.g. 500 L', 'Output per batch | e.g. 0.3 m³', 'Power | e.g. 7.5 HP diesel', 'Weight | e.g. 850 kg']),
    sample('Plate Compactor (sample)', 'Compaction & Road Equipment', 'TrafficCone', ['Plate size | e.g. 500 × 600 mm', 'Centrifugal force | e.g. 15 kN', 'Engine | e.g. 5.5 HP petrol', 'Weight | e.g. 90 kg']),
    sample('Adjustable Steel Prop (sample)', 'Formwork & Scaffolding', 'Layers', ['Height range | e.g. 2.0 - 3.5 m', 'Safe working load | e.g. 20 kN', 'Finish | e.g. Galvanised']),
    { kind: 'SERVICE', title: 'Product Demonstrations', icon: 'PlayCircle', summary: 'On-site or showroom demonstrations so your team sees the equipment working before you buy.' },
    { kind: 'SERVICE', title: 'Bulk & Project Supply', icon: 'Boxes', summary: 'Volume pricing and scheduled deliveries for contractors and large projects.' },
    { kind: 'SERVICE', title: 'Service, Spares & AMC', icon: 'Wrench', summary: 'Genuine spares, repairs and maintenance contracts to keep equipment working.' },
  ]);
  await fill(Capability, [
    { title: 'Complete Product Range', slug: 'product-range', category: 'Supply', icon: 'Boxes', summary: 'Construction products and equipment across every stage of the build, from one supplier.', highlights: ['Equipment, tools and materials', 'Multiple capacities and models', 'Genuine spares'] },
    { title: 'Technical Guidance', slug: 'technical-guidance', category: 'Support', icon: 'ClipboardCheck', summary: 'Help choosing the right product and specification for each application.', highlights: ['Application advice', 'Specification sheets', 'Product demonstrations'] },
    { title: 'Bulk & Project Supply', slug: 'bulk-supply', category: 'Supply', icon: 'Truck', summary: 'Volume pricing, scheduled dispatch and site deliveries for contractors and projects.', highlights: ['Project pricing', 'Scheduled deliveries', 'Single point of contact'] },
    { title: 'Dealer & Distributor Network', slug: 'dealer-network', category: 'Partners', icon: 'Handshake', summary: 'A growing channel of dealers and distributors, backed with training and marketing support.', highlights: ['Partner pricing', 'Training and demos', 'Marketing material'] },
    { title: 'After-Sales Service', slug: 'after-sales', category: 'Support', icon: 'LifeBuoy', summary: 'Installation support, servicing, spares and maintenance contracts.', highlights: ['Installation support', 'Service and repairs', 'Maintenance contracts'] },
  ]);
  await fill(Industry, [
    { name: 'Residential Construction', icon: 'Home', summary: 'Houses, apartments and gated communities.' },
    { name: 'Commercial Buildings', icon: 'Building2', summary: 'Offices, retail, hospitals and institutions.' },
    { name: 'Roads & Highways', icon: 'TrafficCone', summary: 'Road building, resurfacing and maintenance.' },
    { name: 'Bridges & Infrastructure', icon: 'Landmark', summary: 'Bridges, metro, water and public infrastructure.' },
    { name: 'Industrial & Warehousing', icon: 'Factory', summary: 'Factories, warehouses and industrial floors.' },
    { name: 'Government & Public Works', icon: 'Shield', summary: 'Public works departments and government projects.' },
  ]);
  await fill(Project, [
    { title: 'Residential project supply (sample)', slug: 'sample-residential-supply', client: 'Client name', industry: 'Residential Construction', year: '', tags: ['Concrete Equipment'],
      summary: 'Sample reference: replace with a real customer project, then switch on Published.', caseStudy: false },
    { title: 'Road project equipment (sample)', slug: 'sample-road-equipment', client: 'Client name', industry: 'Roads & Highways', year: '', tags: ['Compaction'],
      summary: 'Sample reference: replace with a real customer project, then switch on Published.', caseStudy: false },
  ]);
  await site.save(site.create({ key: FLAG, value: { at: new Date().toISOString() } as any }));
}
