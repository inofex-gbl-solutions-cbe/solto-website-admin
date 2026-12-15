import { INestApplication } from '@nestjs/common';
import { getRepositoryToken } from '@nestjs/typeorm';
import * as bcrypt from 'bcryptjs';
import { Department, ExperienceLevel, JobOpening, JobType, Location, SalaryRange, NotificationSetting, Role, User } from './entities';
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
    permissions: { dashboard: ['view'], ...all(['banners']), settings: ['view', 'edit'] },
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
