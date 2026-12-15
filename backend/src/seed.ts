import { INestApplication } from '@nestjs/common';
import { getRepositoryToken } from '@nestjs/typeorm';
import * as bcrypt from 'bcryptjs';
import { SiteSetting, Workspace, Capability, Certification, Facility, Industry, Offering, Project, Department, ExperienceLevel, JobOpening, JobType, Location, SalaryRange, NotificationSetting, Role, User } from './entities';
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
    await ws.save(ws.create({ key: 'defence', name: 'Defence Website', websiteUrl: '', sortOrder: 2 }));
  }
  const defence = await ws.findOne({ where: { key: 'defence' } });
  const settings = app.get(SettingsService);
  const site = repo<SiteSetting>(SiteSetting);
  if (defence && !(await site.findOne({ where: { key: `website@${defence.id}` } }))) {
    const w: any = await settings.get('website');
    await settings.set('website', { ...w }, defence.id);
  }
}

/** Every start: fill the corporate-website content with starter entries when a list is empty.
 *  Capabilities, products & services, industries and facilities go live; projects and certifications start as drafts
 *  (not published) because they are claims only the company can confirm. */
export async function ensureContent(app: INestApplication) {
  const ws = (await (app.get(getRepositoryToken(Workspace)) as import('typeorm').Repository<Workspace>).findOne({ where: { key: 'defence' } }))?.id;
  if (!ws) return;
  const repo = <T>(e: any) => app.get(getRepositoryToken(e)) as import('typeorm').Repository<T>;
  // Roles made before the content module existed: the Content Manager gets full rights on it once.
  const roles = repo<Role>(Role);
  const cm = await roles.findOne({ where: { name: 'Content Manager' } });
  if (cm && !cm.permissions?.content) { cm.permissions = { ...(cm.permissions || {}), content: ['view', 'create', 'edit', 'delete', 'publish', 'export'] }; await roles.save(cm); }
  const fill = async <T>(e: any, rows: Partial<T>[]) => { const r = repo<any>(e); if (!(await r.count({ where: { workspaceId: ws } }))) await r.save(rows.map((x, i) => r.create({ sortOrder: i + 1, ...x, workspaceId: ws }))); };

  await fill<Capability>(Capability, [
    { title: 'Defence Systems & Components', slug: 'defence-systems', category: 'Defence & Aerospace', icon: 'Shield',
      summary: 'Build-to-print and build-to-specification hardware for defence platforms, made under controlled processes with full documentation.',
      body: '<p>We manufacture and assemble mechanical components, sub-assemblies and ground-support hardware for defence programmes. Every job runs under controlled processes with material traceability, first article inspection and a complete documentation pack.</p>',
      highlights: ['Build-to-print and build-to-spec', 'Sub-assemblies and integration', 'Ground support equipment', 'Complete documentation packs'] },
    { title: 'Aerospace Engineering', slug: 'aerospace-engineering', category: 'Defence & Aerospace', icon: 'Plane',
      summary: 'Precision parts, tooling and assembly support for aerospace and aviation programmes, from prototype to production.',
      body: '<p>Our aerospace practice supports airframe, engine and ground-equipment programmes with precision machined parts, assembly tooling and inspection fixtures, built to tight tolerances and controlled configurations.</p>',
      highlights: ['Tight-tolerance machined parts', 'Assembly and handling tooling', 'Prototype to production', 'Configuration control'] },
    { title: 'Engineering & Design Services', slug: 'engineering-services', category: 'Engineering', icon: 'PenTool',
      summary: 'Concept, 3D design, analysis, detailing and documentation by an experienced in-house engineering team.',
      body: '<p>From concept to manufacturing drawings, our engineers handle mechanical design, design for manufacture, tolerance analysis, reverse engineering and technical documentation, so the design is right before metal is cut.</p>',
      highlights: ['3D CAD design and detailing', 'Design for manufacture (DFM)', 'Reverse engineering', 'Technical documentation'] },
    { title: 'Precision Manufacturing', slug: 'precision-manufacturing', category: 'Manufacturing', icon: 'Cog',
      summary: 'CNC machining, fabrication and assembly of precision components and assemblies under one roof.',
      body: '<p>Multi-axis CNC machining, fabrication, finishing and assembly let us deliver complete, inspected parts and assemblies with short lead times and consistent quality.</p>',
      highlights: ['CNC turning and milling', 'Fabrication and welding', 'Assembly and integration', 'In-process inspection'] },
    { title: 'Industrial Automation', slug: 'industrial-automation', category: 'Automation', icon: 'Bot',
      summary: 'PLC-controlled automation, robotic cells and vision inspection that raise throughput and consistency.',
      body: '<p>We design and integrate automation for assembly, testing and inspection: PLC and HMI controls, pneumatics and servo motion, robotic handling and machine vision, delivered with documentation and training.</p>',
      highlights: ['PLC, HMI and motion control', 'Robotic handling cells', 'Machine vision inspection', 'Retrofit of existing lines'] },
    { title: 'Jigs & Fixtures', slug: 'jigs-and-fixtures', category: 'Manufacturing', icon: 'Wrench',
      summary: 'Machining, welding, assembly and inspection fixtures and gauges, designed and built for repeatability.',
      body: '<p>Well-designed fixtures make quality repeatable. We design and build machining, welding, assembly and inspection fixtures, check gauges and handling tooling, validated against your parts before delivery.</p>',
      highlights: ['Machining and welding fixtures', 'Assembly and inspection fixtures', 'Check gauges', 'Handling and lifting tooling'] },
    { title: 'Special Purpose Machines', slug: 'special-purpose-machines', category: 'Automation', icon: 'Factory',
      summary: 'Custom machines built for one job and built to do it reliably: assembly, testing, marking and processing.',
      body: '<p>When a standard machine will not do, we design and build special purpose machines for assembly, pressing, testing, marking and processing, from concept and design reviews through build, trials and installation.</p>',
      highlights: ['Concept and design reviews', 'Assembly and test machines', 'Trials and acceptance', 'Installation and support'] },
    { title: 'Testing & Inspection', slug: 'testing-and-inspection', category: 'Engineering', icon: 'ScanSearch',
      summary: 'Dimensional inspection, functional testing and test rigs that prove every part before it ships.',
      body: '<p>Inspection and test are planned with the job, not after it. We carry out dimensional inspection with calibrated instruments, functional testing, and build test rigs for customer qualification needs.</p>',
      highlights: ['Dimensional inspection', 'Functional and load testing', 'Custom test rigs', 'Inspection reports'] },
  ]);

  await fill<Offering>(Offering, [
    { kind: 'PRODUCT', title: 'Special Purpose Machines', icon: 'Factory', summary: 'Custom-built machines for assembly, testing, marking and processing.' },
    { kind: 'PRODUCT', title: 'Jigs, Fixtures & Gauges', icon: 'Wrench', summary: 'Machining, welding, assembly and inspection fixtures and check gauges.' },
    { kind: 'PRODUCT', title: 'Precision Components', icon: 'Cog', summary: 'Tight-tolerance machined parts and sub-assemblies to your drawing.' },
    { kind: 'PRODUCT', title: 'Test Rigs & Ground Equipment', icon: 'Gauge', summary: 'Test benches, handling equipment and ground support hardware.' },
    { kind: 'PRODUCT', title: 'Automation Cells', icon: 'Bot', summary: 'Robotic and PLC-controlled cells for assembly and inspection.' },
    { kind: 'SERVICE', title: 'Design & Engineering', icon: 'PenTool', summary: 'Concept, 3D design, analysis, detailing and documentation.' },
    { kind: 'SERVICE', title: 'Build-to-Print Manufacturing', icon: 'FileCheck', summary: 'Manufacture and assembly to your drawings and specifications.' },
    { kind: 'SERVICE', title: 'Reverse Engineering', icon: 'ScanSearch', summary: 'Measure, model and re-document legacy or obsolete parts.' },
    { kind: 'SERVICE', title: 'Prototyping & Low-Volume Production', icon: 'Layers', summary: 'Fast prototypes and qualification batches before series production.' },
    { kind: 'SERVICE', title: 'Automation Retrofit', icon: 'RefreshCw', summary: 'Upgrade existing machines and lines with modern controls.' },
    { kind: 'SERVICE', title: 'Installation & Support', icon: 'LifeBuoy', summary: 'Installation, training, maintenance and spares support.' },
  ]);

  await fill<Industry>(Industry, [
    { name: 'Defence', icon: 'Shield', summary: 'Components, sub-assemblies, tooling and ground equipment for defence programmes.' },
    { name: 'Aerospace & Aviation', icon: 'Plane', summary: 'Precision parts, assembly tooling and inspection fixtures for aerospace.' },
    { name: 'Automotive', icon: 'Car', summary: 'Fixtures, gauges, SPMs and automation for high-volume production.' },
    { name: 'Industrial Manufacturing', icon: 'Factory', summary: 'Custom machines and automation that raise throughput and quality.' },
    { name: 'Energy & Power', icon: 'Zap', summary: 'Precision components and handling equipment for power systems.' },
    { name: 'Railways & Transportation', icon: 'TrainFront', summary: 'Assemblies, test rigs and tooling for rolling stock and transport.' },
  ]);

  await fill<Facility>(Facility, [
    { name: 'Design & Engineering Centre', summary: 'Engineering workstations for 3D design, detailing, analysis and documentation, with secure data handling.', specs: ['3D CAD / CAM', 'Design reviews', 'Controlled data access'] },
    { name: 'CNC Machining Bay', summary: 'CNC turning and milling for precision components, fixtures and machine parts.', specs: ['CNC turning', 'CNC milling', 'Precision finishing'] },
    { name: 'Assembly & Integration Area', summary: 'Clean, organised space for building machines, fixtures and sub-assemblies, with trial and acceptance runs.', specs: ['Mechanical assembly', 'Electrical & controls', 'Trials and acceptance'] },
    { name: 'Quality & Metrology Lab', summary: 'Calibrated instruments for dimensional inspection, first article inspection and final release.', specs: ['Calibrated instruments', 'First article inspection', 'Inspection reports'] },
  ]);

  await fill<Project>(Project, [
    { title: 'Assembly special purpose machine (sample)', slug: 'sample-assembly-spm', client: 'Client name', industry: 'Industrial Manufacturing', year: '', tags: ['SPM', 'Automation'],
      summary: 'Sample entry: replace with a real project, then switch on Published.', challenge: 'Describe the customer problem.', solution: 'Describe what Solto designed and built.', outcome: 'Describe the measurable result.', caseStudy: true },
    { title: 'Inspection fixture set (sample)', slug: 'sample-inspection-fixtures', client: 'Client name', industry: 'Aerospace & Aviation', year: '', tags: ['Jigs & Fixtures'],
      summary: 'Sample entry: replace with a real project, then switch on Published.', challenge: 'Describe the customer problem.', solution: 'Describe what Solto designed and built.', outcome: 'Describe the measurable result.', caseStudy: true },
  ]);

  await fill<Certification>(Certification, [
    { name: 'ISO 9001:2015 Quality Management System', kind: 'CERTIFICATION', issuer: 'Certification body', scope: 'Add the certificate scope and number, then switch on Published.' },
    { name: 'AS9100D Aerospace Quality Management System', kind: 'CERTIFICATION', issuer: 'Certification body', scope: 'Publish only if held.' },
    { name: 'Defence vendor registration', kind: 'APPROVAL', issuer: 'Issuing authority', scope: 'Publish only when approved for publication.' },
  ]);
}
