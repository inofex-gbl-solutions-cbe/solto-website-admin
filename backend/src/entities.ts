import {
  Column, CreateDateColumn, Entity, ManyToOne, PrimaryGeneratedColumn, UpdateDateColumn,
} from 'typeorm';


abstract class Base {
  @PrimaryGeneratedColumn() id: number;
  @CreateDateColumn() createdAt: Date;
  @UpdateDateColumn() updatedAt: Date;
}

// ---------- Workspaces: each one is a separate company website with its own data ----------
/** A website run from this admin (key is what the website sends as VITE_SITE_KEY). */
@Entity('workspaces')
export class Workspace extends Base {
  @Column({ unique: true }) key: string;
  @Column() name: string;
  @Column({ nullable: true }) websiteUrl: string;
  @Column({ default: 1 }) sortOrder: number;
  @Column({ default: true }) active: boolean;
}

// ---------- Access control ----------
@Entity('roles')
export class Role extends Base {
  @Column({ unique: true }) name: string;
  @Column({ default: '' }) description: string;
  @Column({ default: false }) isSuper: boolean;
  /** { products: ['view','create','edit','delete','publish','export'], ... } */
  @Column({ type: 'jsonb', default: {} }) permissions: Record<string, string[]>;
}

@Entity('users')
export class User extends Base {
  @Column() name: string;
  @Column({ unique: true }) email: string;
  @Column({ nullable: true }) mobile: string;
  /** Profile photo path (/files/uploads/...), set from My profile in the admin panel and app. */
  @Column({ nullable: true, type: 'varchar' }) photo: string;
  @Column({ nullable: true, select: false }) passwordHash: string;
  @ManyToOne(() => Role, { eager: true, nullable: true }) role: Role;
  /** Workspaces this user may open; empty = all of them. */
  @Column({ type: 'jsonb', default: [] }) workspaceIds: number[];
  @Column({ default: true }) active: boolean;
  @Column({ nullable: true, type: 'timestamptz' }) lastLoginAt: Date;
  @Column({ default: 0 }) failedAttempts: number;
  @Column({ nullable: true, type: 'timestamptz' }) lockedUntil: Date;
  @Column({ default: 0 }) tokenVersion: number;
  @Column({ nullable: true, type: 'varchar' }) otpHash: string;
  @Column({ nullable: true, type: 'timestamptz' }) otpExpires: Date;
  @Column({ nullable: true, type: 'varchar' }) resetToken: string;
}

@Entity('activity_logs')
export class ActivityLog extends Base {
  @Column({ nullable: true }) userId: number;
  @Column({ nullable: true }) userName: string;
  @Column() action: string;
  @Column({ nullable: true }) entity: string;
  @Column({ nullable: true }) entityId: string;
  @Column({ type: 'jsonb', nullable: true }) meta: any;
  @Column({ nullable: true }) ip: string;
}

/** Hero slides for the engineering website (eng-website): an uploaded image or video, shown in sortOrder. */
@Entity('site_banners')
export class SiteBanner extends Base {
  /** Which website (workspace) this row belongs to. */
  @Column({ default: 1 }) workspaceId: number;
  /** image | video */
  @Column({ default: 'image' }) mediaType: string;
  /** Uploaded file (/files/uploads/...) shown on laptops and desktops, and on phones when mobileMedia is empty. */
  @Column() media: string;
  /** Optional separate image/video for phones. */
  @Column({ nullable: true }) mobileMedia: string;
  /** Still image shown while a video loads. */
  @Column({ nullable: true }) poster: string;
  @Column({ nullable: true }) heading: string;
  @Column({ nullable: true }) subHeading: string;
  @Column({ nullable: true }) buttonText: string;
  @Column({ nullable: true }) buttonLink: string;
  @Column({ default: 1 }) sortOrder: number;
  @Column({ default: true }) active: boolean;
}

/** Department master: the list offered in the job opening form. */
@Entity('departments')
export class Department extends Base {
  @Column({ unique: true }) name: string;
  @Column({ type: 'text', nullable: true }) description: string;
  @Column({ default: 1 }) sortOrder: number;
  @Column({ default: true }) active: boolean;
}

/** Location master: the places offered in the job opening form. */
@Entity('locations')
export class Location extends Base {
  @Column({ unique: true }) name: string;
  @Column({ type: 'text', nullable: true }) description: string;
  @Column({ default: 1 }) sortOrder: number;
  @Column({ default: true }) active: boolean;
}

/** Job type master: Full-time, Part-time, Contract, Internship ... offered in the job opening form. */
@Entity('job_types')
export class JobType extends Base {
  @Column({ unique: true }) name: string;
  @Column({ type: 'text', nullable: true }) description: string;
  @Column({ default: 1 }) sortOrder: number;
  @Column({ default: true }) active: boolean;
}

/** Experience master: Fresher, 1 - 3 years ... offered in the job opening form. */
@Entity('experience_levels')
export class ExperienceLevel extends Base {
  @Column({ unique: true }) name: string;
  @Column({ type: 'text', nullable: true }) description: string;
  @Column({ default: 1 }) sortOrder: number;
  @Column({ default: true }) active: boolean;
}

/** Salary range master: ₹2 - 3 LPA ... offered in the job opening form. */
@Entity('salary_ranges')
export class SalaryRange extends Base {
  @Column({ unique: true }) name: string;
  @Column({ type: 'text', nullable: true }) description: string;
  @Column({ default: 1 }) sortOrder: number;
  @Column({ default: true }) active: boolean;
}

// ---------- Company website content (module "content"), shown on the corporate website ----------
/** Capability: defence & aerospace, engineering services, manufacturing, automation, jigs & fixtures, SPMs ... */
@Entity('capabilities')
export class Capability extends Base {
  /** Which website (workspace) this row belongs to. */
  @Column({ default: 1 }) workspaceId: number;
  @Column() title: string;
  @Column() slug: string;
  @Column({ default: 'Engineering' }) category: string;
  @Column({ type: 'text', nullable: true }) summary: string;
  @Column({ type: 'text', nullable: true }) body: string;
  @Column({ nullable: true }) icon: string;
  @Column({ nullable: true }) image: string;
  @Column({ type: 'jsonb', default: [] }) highlights: string[];
  @Column({ default: 1 }) sortOrder: number;
  @Column({ default: true }) active: boolean;
}

/** Products and services offered (kind PRODUCT or SERVICE). */
@Entity('offerings')
export class Offering extends Base {
  /** Which website (workspace) this row belongs to. */
  @Column({ default: 1 }) workspaceId: number;
  @Column({ default: 'SERVICE' }) kind: string;
  @Column() title: string;
  @Column({ type: 'text', nullable: true }) summary: string;
  @Column({ type: 'text', nullable: true }) body: string;
  @Column({ nullable: true }) icon: string;
  @Column({ nullable: true }) image: string;
  @Column({ type: 'jsonb', default: [] }) highlights: string[];
  /** Catalogue fields (product & equipment websites): category name from the product category list, a URL slug,
   *  extra photos, technical specifications ("Label | value" per row), applications, benefits, a demo video and a brochure PDF. */
  @Column({ nullable: true }) category: string;
  @Column({ nullable: true }) slug: string;
  @Column({ nullable: true }) model: string;
  @Column({ type: 'jsonb', default: [] }) gallery: string[];
  @Column({ type: 'jsonb', default: [] }) specs: string[];
  @Column({ type: 'jsonb', default: [] }) applications: string[];
  @Column({ type: 'jsonb', default: [] }) benefits: string[];
  @Column({ nullable: true }) videoUrl: string;
  @Column({ nullable: true }) brochure: string;
  @Column({ default: false }) featured: boolean;
  @Column({ default: 1 }) sortOrder: number;
  @Column({ default: true }) active: boolean;
}

/** Product / equipment categories of a catalogue website (per workspace). */
@Entity('product_categories')
export class ProductCategory extends Base {
  @Column({ default: 1 }) workspaceId: number;
  @Column() name: string;
  @Column({ nullable: true }) slug: string;
  @Column({ type: 'text', nullable: true }) summary: string;
  @Column({ nullable: true }) icon: string;
  @Column({ nullable: true }) image: string;
  @Column({ default: 1 }) sortOrder: number;
  @Column({ default: true }) active: boolean;
}

/** Brochures and downloadable catalogues (PDF) offered on a website. */
@Entity('downloads')
export class Download extends Base {
  @Column({ default: 1 }) workspaceId: number;
  @Column() title: string;
  @Column({ nullable: true }) category: string;
  @Column({ type: 'text', nullable: true }) summary: string;
  @Column({ nullable: true }) file: string;
  @Column({ nullable: true }) cover: string;
  @Column({ default: 1 }) sortOrder: number;
  @Column({ default: true }) active: boolean;
}

@Entity('industries')
export class Industry extends Base {
  /** Which website (workspace) this row belongs to. */
  @Column({ default: 1 }) workspaceId: number;
  @Column() name: string;
  @Column({ type: 'text', nullable: true }) summary: string;
  @Column({ nullable: true }) icon: string;
  @Column({ nullable: true }) image: string;
  @Column({ default: 1 }) sortOrder: number;
  @Column({ default: true }) active: boolean;
}

/** Project portfolio entry; caseStudy = also tells the challenge / solution / outcome story. Only published ones are public. */
@Entity('projects')
export class Project extends Base {
  /** Which website (workspace) this row belongs to. */
  @Column({ default: 1 }) workspaceId: number;
  @Column() title: string;
  @Column() slug: string;
  @Column({ nullable: true }) client: string;
  @Column({ nullable: true }) industry: string;
  @Column({ nullable: true }) year: string;
  @Column({ type: 'text', nullable: true }) summary: string;
  @Column({ type: 'text', nullable: true }) challenge: string;
  @Column({ type: 'text', nullable: true }) solution: string;
  @Column({ type: 'text', nullable: true }) outcome: string;
  @Column({ nullable: true }) image: string;
  @Column({ type: 'jsonb', default: [] }) gallery: string[];
  @Column({ type: 'jsonb', default: [] }) tags: string[];
  @Column({ default: true }) caseStudy: boolean;
  @Column({ default: false }) featured: boolean;
  @Column({ default: false }) published: boolean;
  @Column({ default: 1 }) sortOrder: number;
}

/** Leadership / team member. */
@Entity('leaders')
export class Leader extends Base {
  /** Which website (workspace) this row belongs to. */
  @Column({ default: 1 }) workspaceId: number;
  @Column() name: string;
  @Column() designation: string;
  @Column({ type: 'text', nullable: true }) bio: string;
  @Column({ nullable: true }) photo: string;
  @Column({ nullable: true }) linkedin: string;
  @Column({ default: 'LEADERSHIP' }) group: string;
  @Column({ default: 1 }) sortOrder: number;
  @Column({ default: true }) active: boolean;
}

/** Certifications, approvals and compliance information. Shown on the website only when published (approved for publication). */
@Entity('certifications')
export class Certification extends Base {
  /** Which website (workspace) this row belongs to. */
  @Column({ default: 1 }) workspaceId: number;
  @Column() name: string;
  @Column({ default: 'CERTIFICATION' }) kind: string;
  @Column({ nullable: true }) issuer: string;
  @Column({ nullable: true }) certNo: string;
  @Column({ type: 'date', nullable: true }) validTill: string;
  @Column({ type: 'text', nullable: true }) scope: string;
  @Column({ nullable: true }) image: string;
  @Column({ default: false }) published: boolean;
  @Column({ default: 1 }) sortOrder: number;
}

/** Facilities and infrastructure. */
@Entity('facilities')
export class Facility extends Base {
  /** Which website (workspace) this row belongs to. */
  @Column({ default: 1 }) workspaceId: number;
  @Column() name: string;
  @Column({ type: 'text', nullable: true }) summary: string;
  @Column({ nullable: true }) image: string;
  @Column({ type: 'jsonb', default: [] }) specs: string[];
  @Column({ default: 1 }) sortOrder: number;
  @Column({ default: true }) active: boolean;
}

/** Company history timeline. */
@Entity('milestones')
export class Milestone extends Base {
  /** Which website (workspace) this row belongs to. */
  @Column({ default: 1 }) workspaceId: number;
  @Column() year: string;
  @Column() title: string;
  @Column({ type: 'text', nullable: true }) description: string;
  @Column({ default: 1 }) sortOrder: number;
  @Column({ default: true }) active: boolean;
}

@Entity('job_openings')
export class JobOpening extends Base {
  /** Which website (workspace) this row belongs to. */
  @Column({ default: 1 }) workspaceId: number;
  @Column() title: string;
  @Column({ nullable: true }) department: string;
  @Column({ nullable: true }) location: string;
  @Column({ default: 'Full-time' }) jobType: string;
  @Column({ nullable: true }) experience: string;
  @Column({ nullable: true }) salaryRange: string;
  @Column({ default: 1 }) openings: number;
  @Column({ type: 'jsonb', default: [] }) skills: string[];
  @Column({ type: 'text', nullable: true }) description: string;
  @Column({ nullable: true, type: 'date' }) lastDate: string;
  @Column({ default: 'DRAFT' }) status: 'DRAFT' | 'PUBLISHED' | 'CLOSED';
  @Column({ default: false }) urgent: boolean;
  @Column({ nullable: true }) hrEmail: string;
  @Column({ nullable: true }) seoTitle: string;
  @Column({ nullable: true }) metaDescription: string;
}

@Entity('job_applications')
export class JobApplication extends Base {
  /** Which website (workspace) this row belongs to. */
  @Column({ default: 1 }) workspaceId: number;
  @ManyToOne(() => JobOpening, { eager: true, onDelete: 'CASCADE' }) job: JobOpening;
  @Column() fullName: string;
  @Column() email: string;
  @Column() phone: string;
  @Column({ nullable: true, type: 'text' }) coverNote: string;
  @Column() resumePath: string;
  @Column({ nullable: true }) totalExperience: string;
  @Column({ nullable: true }) currentCtc: string;
  @Column({ nullable: true }) expectedCtc: string;
  @Column({ nullable: true }) noticePeriod: string;
  @Column({ nullable: true }) portfolioLink: string;
  @Column({ nullable: true }) portfolioPath: string;
  @Column({ default: 'NEW' }) status: string;
  /** When an admin first opened it (null = unread: highlighted in the list and counted in the menu badge). */
  @Column({ type: 'timestamptz', nullable: true }) readAt: Date | null;
}

@Entity('enquiries')
export class Enquiry extends Base {
  /** Which website (workspace) this row belongs to. */
  @Column({ default: 1 }) workspaceId: number;
  @Column() name: string;
  @Column() email: string;
  @Column({ nullable: true }) phone: string;
  @Column({ nullable: true }) subject: string;
  @Column({ type: 'text' }) message: string;
  /** GENERAL | PRODUCT | BULK | DEALER | QUOTE */
  @Column({ default: 'GENERAL' }) type: string;
  @Column({ nullable: true }) company: string;
  @Column({ nullable: true }) city: string;
  @Column({ nullable: true }) product: string;
  @Column({ nullable: true }) quantity: string;
  @Column({ default: 'NEW' }) status: string;
  /** When an admin first opened it (null = unread: highlighted in the list and counted in the menu badge). */
  @Column({ type: 'timestamptz', nullable: true }) readAt: Date | null;
}

// ---------- Notifications ----------
@Entity('notifications')
export class Notification extends Base {
  /** Which website (workspace) this row belongs to. */
  @Column({ default: 1 }) workspaceId: number;
  /** order | enquiry | application | stock | system */
  @Column() type: string;
  @Column() title: string;
  @Column({ nullable: true, type: 'text' }) body: string;
  @Column({ nullable: true }) link: string;
  @Column({ default: false }) read: boolean;
}

@Entity('message_logs')
export class MessageLog extends Base {
  @Column() channel: string; // EMAIL | WHATSAPP
  @Column() recipient: string;
  @Column({ nullable: true }) subject: string;
  @Column({ nullable: true, type: 'text' }) body: string;
  @Column({ default: 'QUEUED' }) status: string; // SENT | FAILED | LOGGED
  @Column({ nullable: true, type: 'text' }) error: string;
}

@Entity('notification_settings')
export class NotificationSetting extends Base {
  @Column({ unique: true }) event: string; // order_new | enquiry_new | application_new | low_stock
  @Column({ default: true }) inApp: boolean;
  @Column({ default: true }) email: boolean;
  @Column({ default: false }) whatsapp: boolean;
  /** Mobile push (FCM) to admin app users who can view notifications. */
  @Column({ default: true }) push: boolean;
  @Column({ type: 'jsonb', default: [] }) emails: string[];
  @Column({ type: 'jsonb', default: [] }) whatsappNumbers: string[];
}

/** FCM target of an admin app install (its Firebase Installation ID); one row per device, re-pointed to whoever logs in on it. */
@Entity('device_tokens')
export class DeviceToken extends Base {
  @Column({ unique: true }) token: string;
  @ManyToOne(() => User, { onDelete: 'CASCADE', eager: true }) user: User;
  @Column({ default: 'android' }) platform: string;
}

@Entity('site_settings')
export class SiteSetting {
  @PrimaryGeneratedColumn() id: number;
  @Column({ unique: true }) key: string;
  @Column({ type: 'jsonb', nullable: true }) value: any;
}

export const ALL_ENTITIES = [
  Workspace, Role, User, ActivityLog, SiteBanner, Department, Location, JobType, ExperienceLevel, SalaryRange, JobOpening,
  Capability, Offering, ProductCategory, Download, Industry, Project, Leader, Certification, Facility, Milestone, JobApplication, Enquiry,
  Notification, MessageLog, NotificationSetting, DeviceToken, SiteSetting,
];
