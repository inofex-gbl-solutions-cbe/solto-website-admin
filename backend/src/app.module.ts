import { Module } from '@nestjs/common';
import { ConfigModule } from '@nestjs/config';
import { JwtModule } from '@nestjs/jwt';
import { TypeOrmModule } from '@nestjs/typeorm';
import { ThrottlerGuard, ThrottlerModule } from '@nestjs/throttler';
import { APP_GUARD } from '@nestjs/core';
import { ALL_ENTITIES, Capability, Certification, Facility, Industry, Leader, Milestone, Offering, ProductCategory, Download, Project, Department, ExperienceLevel, JobOpening, JobType, Location, SalaryRange, SiteBanner } from './entities';
import { AdminGuard } from './common';
import { crud } from './admin.crud';
import { ActivityService, NotifyService, SettingsService } from './services';
import { AdminAuthController, AuthCore } from './auth.controller';
import {
  DashboardController, LeadsController, RolesController, SiteBannerOrderController, SystemController, UsersController, WorkspacesController,
} from './admin.controller';
import { PublicController } from './public.controller';
import { HealthController } from './health.controller';

// Company-website modules managed with the generic list/add/edit/toggle/delete controller.
const cruds = [
  crud('site-banners', SiteBanner, 'banners', { scoped: true, order: { sortOrder: 'ASC', id: 'ASC' }, search: ['heading'] }),
  // Masters (own permission module; careers users may read them to fill the job form)
  crud('departments', Department, 'masters', { order: { sortOrder: 'ASC', name: 'ASC' }, search: ['name'], readers: ['careers'] }),
  crud('locations', Location, 'masters', { order: { sortOrder: 'ASC', name: 'ASC' }, search: ['name'], readers: ['careers'] }),
  crud('job-types', JobType, 'masters', { order: { sortOrder: 'ASC', name: 'ASC' }, search: ['name'], readers: ['careers'] }),
  crud('experience-levels', ExperienceLevel, 'masters', { order: { sortOrder: 'ASC', name: 'ASC' }, search: ['name'], readers: ['careers'] }),
  crud('salary-ranges', SalaryRange, 'masters', { order: { sortOrder: 'ASC', name: 'ASC' }, search: ['name'], readers: ['careers'] }),
  // Corporate website content
  crud('capabilities', Capability, 'content', { scoped: true, order: { sortOrder: 'ASC', id: 'ASC' }, search: ['title'], slugFrom: 'title', filters: ['category'] }),
  crud('offerings', Offering, 'content', { scoped: true, order: { sortOrder: 'ASC', id: 'ASC' }, search: ['title', 'model'], slugFrom: 'title', filters: ['kind', 'category'] }),
  crud('product-categories', ProductCategory, 'content', { scoped: true, order: { sortOrder: 'ASC', id: 'ASC' }, search: ['name'], slugFrom: 'name' }),
  crud('downloads', Download, 'content', { scoped: true, order: { sortOrder: 'ASC', id: 'ASC' }, search: ['title'] }),
  crud('industries', Industry, 'content', { scoped: true, order: { sortOrder: 'ASC', id: 'ASC' }, search: ['name'] }),
  crud('projects', Project, 'content', { scoped: true, order: { sortOrder: 'ASC', id: 'DESC' }, search: ['title', 'client'], slugFrom: 'title' }),
  crud('leaders', Leader, 'content', { scoped: true, order: { sortOrder: 'ASC', id: 'ASC' }, search: ['name'] }),
  crud('certifications', Certification, 'content', { scoped: true, order: { sortOrder: 'ASC', id: 'ASC' }, search: ['name'], filters: ['kind'] }),
  crud('facilities', Facility, 'content', { scoped: true, order: { sortOrder: 'ASC', id: 'ASC' }, search: ['name'] }),
  crud('milestones', Milestone, 'content', { scoped: true, order: { sortOrder: 'ASC', id: 'ASC' }, search: ['title'] }),
  crud('careers', JobOpening, 'careers', { scoped: true, search: ['title'], filters: ['status'] }),
];

@Module({
  imports: [
    ConfigModule.forRoot({ isGlobal: true }),
    JwtModule.register({ global: true, secret: process.env.JWT_SECRET || 'dev-secret' }),
    ThrottlerModule.forRoot([{ ttl: 60000, limit: 300 }]),
    TypeOrmModule.forRoot({
      type: 'postgres',
      ...(process.env.DATABASE_URL
        ? { url: process.env.DATABASE_URL, ssl: { rejectUnauthorized: false } }
        : { host: process.env.DB_HOST, port: +(process.env.DB_PORT || 5432), username: process.env.DB_USER, password: process.env.DB_PASSWORD, database: process.env.DB_NAME }),
      schema: process.env.DB_SCHEMA || 'solto',
      entities: ALL_ENTITIES, synchronize: true, // dev convenience; switch to migrations for production
    }),
    TypeOrmModule.forFeature(ALL_ENTITIES),
  ],
  controllers: [
    AdminAuthController, DashboardController, UsersController, WorkspacesController, RolesController, LeadsController, SystemController,
    SiteBannerOrderController, PublicController, HealthController, ...cruds,
  ],
  providers: [
    { provide: APP_GUARD, useClass: ThrottlerGuard },
    AdminGuard, AuthCore, SettingsService, ActivityService, NotifyService,
  ],
})
export class AppModule {}
