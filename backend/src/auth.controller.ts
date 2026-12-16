import { BadRequestException, Body, Controller, Get, Injectable, Post, Put, Req, UnauthorizedException, UploadedFile, UseGuards, UseInterceptors } from '@nestjs/common';
import { FileInterceptor } from '@nestjs/platform-express';
import { diskStorage } from 'multer';
import * as path from 'path';
import * as fs from 'fs';
import { InjectRepository } from '@nestjs/typeorm';
import { JwtService } from '@nestjs/jwt';
import { Repository } from 'typeorm';
import * as bcrypt from 'bcryptjs';
import * as crypto from 'crypto';
import { IsEmail, IsString, MinLength } from 'class-validator';
import { Role, User } from './entities';
import { ActivityService, NotifyService, SettingsService, STORAGE } from './services';
import { AdminGuard, CurrentUser } from './common';
import { otpMail, resetMail } from './mail';
import { PUBLIC_BUCKET, sbEnabled, sbUpload } from './supabase';

/**
 * Profile photos go to Supabase Storage (like every other upload) because the server disk is wiped on each
 * restart / redeploy; /files/uploads/<name> redirects there. Falls back to local disk when Supabase is off.
 */
async function persistUpload(f: Express.Multer.File) {
  if (!sbEnabled()) return;
  try { await sbUpload(PUBLIC_BUCKET(), f.filename, f.path, f.mimetype); fs.unlink(f.path, () => {}); }
  catch (e: any) { throw new BadRequestException(`Could not store the photo: ${e.message}`); }
}

class LoginDto { @IsEmail() email: string; @IsString() password: string; }
class EmailDto { @IsEmail() email: string; }
class OtpDto { @IsEmail() email: string; @IsString() code: string; }
class ResetDto { @IsEmail() email: string; @IsString() token: string; @IsString() @MinLength(8) password: string; }
class GoogleDto { @IsString() idToken: string; }

const sha = (s: string) => crypto.createHash('sha256').update(s).digest('hex');
const MAX_FAILS = 5, LOCK_MIN = 15;

/** Credential logic for admin staff (User). */
@Injectable()
export class AuthCore {
  constructor(private jwt: JwtService, private notify: NotifyService, private settings: SettingsService) {}

  sign(typ: 'admin', e: any, ttl: any) {
    return this.jwt.sign({ sub: e.id, typ, tv: e.tokenVersion ?? 0 }, { expiresIn: ttl });
  }

  async passwordLogin(repo: Repository<any>, email: string, password: string) {
    const e = await repo.createQueryBuilder('e').addSelect('e.passwordHash').where('LOWER(e.email)=LOWER(:email)', { email }).getOne();
    if (e?.lockedUntil && e.lockedUntil > new Date()) throw new UnauthorizedException('Too many attempts. Try again later.');
    if (!e || !e.active || !e.passwordHash || !(await bcrypt.compare(password, e.passwordHash))) {
      if (e) {
        e.failedAttempts = (e.failedAttempts || 0) + 1;
        if (e.failedAttempts >= MAX_FAILS) { e.lockedUntil = new Date(Date.now() + LOCK_MIN * 60000); e.failedAttempts = 0; }
        await repo.update(e.id, { failedAttempts: e.failedAttempts, lockedUntil: e.lockedUntil });
      }
      throw new UnauthorizedException('Invalid email or password');
    }
    await repo.update(e.id, { failedAttempts: 0, lockedUntil: null });
    return repo.findOne({ where: { id: e.id } });
  }

  async requestOtp(repo: Repository<any>, email: string, allowCreate = false, reset = false) {
    let e = await repo.findOne({ where: { email: email.toLowerCase() } });
    if (!e && allowCreate) e = await repo.save(repo.create({ email: email.toLowerCase(), name: email.split('@')[0] }));
    const code = String(crypto.randomInt(1000, 10000)); // 4-digit
    const dev = !this.notify.emailConfigured && process.env.NODE_ENV !== 'production';
    if (e && e.active !== false) {
      await repo.update(e.id, { otpHash: sha(code + e.id), otpExpires: new Date(Date.now() + 10 * 60000) });
      this.notify.template(e.email, (s) => otpMail(s, code, reset));
    }
    // Always respond the same way so emails cannot be enumerated.
    return { ok: true, ...(dev && e ? { devOtp: code } : {}) };
  }

  /** Sign in with an email code. Same guard as the reset code: 5 wrong tries locks the account for 15 minutes and voids the code. */
  async verifyOtp(repo: Repository<any>, email: string, code: string) {
    const e = await repo.findOne({ where: { email: email.toLowerCase() } });
    const bad = new UnauthorizedException('Invalid or expired code');
    if (!e || !e.active) throw bad;
    if (e.lockedUntil && e.lockedUntil > new Date()) throw new UnauthorizedException('Too many attempts. Try again later.');
    if (!e.otpHash || e.otpExpires < new Date() || e.otpHash !== sha(code + e.id)) {
      const fails = (e.failedAttempts || 0) + 1;
      if (fails >= MAX_FAILS) await repo.update(e.id, { failedAttempts: 0, lockedUntil: new Date(Date.now() + LOCK_MIN * 60000), otpHash: null, otpExpires: null });
      else await repo.update(e.id, { failedAttempts: fails });
      throw bad;
    }
    await repo.update(e.id, { otpHash: null, otpExpires: null, failedAttempts: 0, lockedUntil: null });
    return e;
  }

  /**
   * Forgot password by email code: checks the 4-digit code (5 wrong tries locks the account for 15 minutes
   * and voids the code), then hands back a one-time reset token for the new-password step.
   */
  async verifyResetCode(repo: Repository<any>, email: string, code: string) {
    const e = await repo.findOne({ where: { email: email.toLowerCase() } });
    const bad = new UnauthorizedException('Invalid or expired code');
    if (!e || e.active === false) throw bad;
    if (e.lockedUntil && e.lockedUntil > new Date()) throw new UnauthorizedException('Too many attempts. Try again later.');
    if (!e.otpHash || e.otpExpires < new Date() || e.otpHash !== sha(code + e.id)) {
      const fails = (e.failedAttempts || 0) + 1;
      if (fails >= MAX_FAILS) await repo.update(e.id, { failedAttempts: 0, lockedUntil: new Date(Date.now() + LOCK_MIN * 60000), otpHash: null, otpExpires: null });
      else await repo.update(e.id, { failedAttempts: fails });
      throw bad;
    }
    const token = crypto.randomBytes(24).toString('hex');
    await repo.update(e.id, { otpHash: null, otpExpires: null, failedAttempts: 0, resetToken: sha(token) });
    return { resetToken: token };
  }

  async googleEmail(idToken: string) {
    const r = await fetch(`https://oauth2.googleapis.com/tokeninfo?id_token=${encodeURIComponent(idToken)}`);
    const j: any = await r.json();
    if (!r.ok || j.email_verified === 'false') throw new UnauthorizedException('Google sign-in failed');
    if (process.env.GOOGLE_CLIENT_ID && j.aud !== process.env.GOOGLE_CLIENT_ID) throw new UnauthorizedException('Google sign-in failed');
    return { email: String(j.email).toLowerCase(), name: j.name as string, sub: j.sub as string };
  }

  async forgot(repo: Repository<any>, email: string, base: string) {
    const e = await repo.findOne({ where: { email: email.toLowerCase() } });
    if (e) {
      const token = crypto.randomBytes(24).toString('hex');
      await repo.update(e.id, { resetToken: sha(token) });
      const link = `${base}/reset-password?token=${token}&email=${encodeURIComponent(e.email)}`;
      this.notify.template(e.email, (s) => resetMail(s, link));
      if (!this.notify.emailConfigured && process.env.NODE_ENV !== 'production') return { ok: true, devLink: link };
    }
    return { ok: true };
  }

  async reset(repo: Repository<any>, email: string, token: string, password: string) {
    const e = await repo.findOne({ where: { email: email.toLowerCase() } });
    if (!e || !e.resetToken || e.resetToken !== sha(token)) throw new BadRequestException('Reset link is invalid or has been used');
    await repo.update(e.id, { passwordHash: await bcrypt.hash(password, 10), resetToken: null, tokenVersion: (e.tokenVersion ?? 0) + 1 });
    return { ok: true };
  }
}

const publicUser = (u: User) => ({
  id: u.id, name: u.name, email: u.email, mobile: u.mobile, photo: u.photo ?? null, role: u.role ? { id: u.role.id, name: u.role.name, isSuper: u.role.isSuper, permissions: u.role.permissions } : null,
});

// ======================= Admin auth =======================
@Controller('admin/auth')
export class AdminAuthController {
  constructor(
    private core: AuthCore, private activity: ActivityService, private siteSettings: SettingsService,
    @InjectRepository(User) private users: Repository<User>, @InjectRepository(Role) private roles: Repository<Role>,
  ) {}

  private async done(u: User, req: any, how: string) {
    await this.users.update(u.id, { lastLoginAt: new Date() });
    this.activity.log(u, `login:${how}`, 'user', u.id, null, req.ip);
    return { token: this.core.sign('admin', u, '8h'), user: publicUser(u) };
  }

  @Post('login') async login(@Body() d: LoginDto, @Req() req: any) { return this.done(await this.core.passwordLogin(this.users, d.email, d.password), req, 'password'); }
  @Post('otp/request') otpRequest(@Body() d: EmailDto) { return this.core.requestOtp(this.users, d.email); }
  @Post('otp/verify') async otpVerify(@Body() d: OtpDto, @Req() req: any) { return this.done(await this.core.verifyOtp(this.users, d.email, d.code), req, 'otp'); }

  /** Lets the login page know whether to show the Google button. */
  @Get('google-config') async googleConfig() { return { enabled: !!(await this.siteSettings.get('admin_google')).enabled }; }

  /**
   * Google sign-in follows the switches in Users: off = refused; "existing users only" = only emails already in Users;
   * otherwise anyone with a Google account is signed in and a user is created with the chosen default role.
   */
  @Post('google') async google(@Body() d: GoogleDto, @Req() req: any) {
    const cfg: any = await this.siteSettings.get('admin_google');
    if (!cfg.enabled) throw new UnauthorizedException('Google sign-in is turned off');
    const g = await this.core.googleEmail(d.idToken);
    let u = await this.users.findOne({ where: { email: g.email } });
    if (u && !u.active) throw new UnauthorizedException('This account is disabled');
    if (!u) {
      if (cfg.existingOnly !== false) throw new UnauthorizedException('This Google account is not approved');
      const role = cfg.defaultRoleId ? await this.roles.findOne({ where: { id: +cfg.defaultRoleId } }) : null;
      if (!role || role.isSuper) throw new UnauthorizedException('Google sign-in is open, but no default role is set. Ask an administrator.');
      u = await this.users.save(this.users.create({ name: g.name || g.email.split('@')[0], email: g.email, role, active: true }));
      this.activity.log(u, 'create:google', 'user', u.id, null, req.ip);
    }
    return this.done(u, req, 'google');
  }
  @Post('forgot') forgot(@Body() d: EmailDto) { return this.core.forgot(this.users, d.email, process.env.FRONTEND_URL + '/admin'); }
  @Post('reset') reset(@Body() d: ResetDto) { return this.core.reset(this.users, d.email, d.token, d.password); }
  /** Forgot password on the login card: email -> 4-digit code -> new password, then signed straight in. */
  @Post('forgot-otp') forgotOtp(@Body() d: EmailDto) { return this.core.requestOtp(this.users, d.email, false, true); }
  @Post('forgot-otp/verify') forgotOtpVerify(@Body() d: OtpDto) { return this.core.verifyResetCode(this.users, d.email, d.code); }
  @Post('forgot-otp/reset') async forgotOtpReset(@Body() d: ResetDto, @Req() req: any) {
    await this.core.reset(this.users, d.email, d.token, d.password);
    const u = await this.users.findOneOrFail({ where: { email: d.email.toLowerCase() } });
    this.activity.log(u, 'password:reset', 'user', u.id, null, req.ip);
    return this.done(u, req, 'reset');
  }

  @UseGuards(AdminGuard) @Get('me') me(@CurrentUser() u: User) { return publicUser(u); }
  @UseGuards(AdminGuard) @Post('logout-all') async logoutAll(@CurrentUser() u: User) { await this.users.update(u.id, { tokenVersion: u.tokenVersion + 1 }); return { ok: true }; }
  @UseGuards(AdminGuard) @Put('profile') async profile(@CurrentUser() u: User, @Body() d: { name?: string; mobile?: string }) {
    const name = (d.name ?? u.name).trim();
    if (name.length < 2) throw new BadRequestException('Name must be at least 2 characters');
    await this.users.update(u.id, { name, mobile: (d.mobile ?? u.mobile ?? '').trim() || null });
    this.activity.log(u, 'update-profile', 'users', u.id);
    return publicUser(await this.users.findOneOrFail({ where: { id: u.id } }));
  }
  /** Own profile photo: one PNG/JPG/WebP image up to 3 MB. Needs no module permission — every staff member can set their own. */
  @UseGuards(AdminGuard) @Post('photo')
  @UseInterceptors(FileInterceptor('photo', {
    limits: { fileSize: 3 * 1024 * 1024 },
    storage: diskStorage({
      destination: path.join(STORAGE, 'uploads'),
      filename: (_r, f, cb) => cb(null, `staff-${Date.now()}-${crypto.randomBytes(5).toString('hex')}${path.extname(f.originalname).toLowerCase()}`),
    }),
    fileFilter: (_r, f, cb) => cb(null, /^image\/(png|jpe?g|webp)$/.test(f.mimetype)),
  }))
  async photo(@CurrentUser() u: User, @UploadedFile() f?: Express.Multer.File) {
    if (!f) throw new BadRequestException('Choose a PNG, JPG or WebP image up to 3 MB');
    await persistUpload(f);
    await this.users.update(u.id, { photo: `/files/uploads/${f.filename}` });
    this.activity.log(u, 'update-photo', 'users', u.id);
    return publicUser(await this.users.findOneOrFail({ where: { id: u.id } }));
  }
  @UseGuards(AdminGuard) @Post('photo/remove') async removePhoto(@CurrentUser() u: User) {
    await this.users.update(u.id, { photo: null as any });
    return publicUser(await this.users.findOneOrFail({ where: { id: u.id } }));
  }
  @UseGuards(AdminGuard) @Put('password') async password(@CurrentUser() u: User, @Body() d: { current: string; password: string }) {
    // 400, not 401: a wrong current password must not look like an expired session (the app/panel sign out on 401).
    try { await this.core.passwordLogin(this.users, u.email, d.current || ''); }
    catch (e: any) { throw new BadRequestException(/too many/i.test(e?.message) ? e.message : 'Current password is incorrect'); }
    if (!d.password || d.password.length < 8) throw new BadRequestException('Password must be at least 8 characters');
    await this.users.update(u.id, { passwordHash: await bcrypt.hash(d.password, 10), tokenVersion: u.tokenVersion + 1 });
    const fresh = await this.users.findOneOrFail({ where: { id: u.id } });
    return { ok: true, token: this.core.sign('admin', fresh, '8h') }; // other sessions are signed out, this one continues
  }
}
