import {
  CanActivate, ExecutionContext, ForbiddenException, Injectable, SetMetadata, UnauthorizedException, createParamDecorator,
} from '@nestjs/common';
import { Reflector } from '@nestjs/core';
import { JwtService } from '@nestjs/jwt';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import slugify from 'slugify';
import { User } from './entities';

/** Company-website admin modules. masters = departments, locations, job types. Each role gets view/create/edit/delete/publish/export per module. */
export const MODULES = [
  'dashboard', 'banners', 'careers', 'enquiries', 'masters', 'notifications', 'users', 'roles', 'settings',
] as const;
export const ACTIONS = ['view', 'create', 'edit', 'delete', 'publish', 'export'] as const;

export const slug = (s: string) => slugify(s, { lower: true, strict: true });

export const PERM_KEY = 'perm';
/** @Perm('careers','edit') -> requires admin login with that module permission */
export const Perm = (module: string, action: string = 'view', also: string[] = []) => SetMetadata(PERM_KEY, { module, action, also });
export const IS_PUBLIC = 'public';

export const CurrentUser = createParamDecorator((_d, ctx: ExecutionContext) => ctx.switchToHttp().getRequest().user);

function bearer(req: any): string | null {
  const h: string = req.headers?.authorization || '';
  return h.startsWith('Bearer ') ? h.slice(7) : null;
}

/** Admin JWT + dynamic RBAC. Enforced on the API, not just hidden in the menu. */
@Injectable()
export class AdminGuard implements CanActivate {
  constructor(private jwt: JwtService, private reflector: Reflector, @InjectRepository(User) private users: Repository<User>) {}
  async canActivate(ctx: ExecutionContext) {
    const req = ctx.switchToHttp().getRequest();
    const token = bearer(req) || req.query?.token;
    if (!token) throw new UnauthorizedException();
    let payload: any;
    try { payload = await this.jwt.verifyAsync(token); } catch { throw new UnauthorizedException('Session expired'); }
    if (payload.typ !== 'admin') throw new UnauthorizedException();
    const user = await this.users.findOne({ where: { id: payload.sub } });
    if (!user || !user.active || user.tokenVersion !== payload.tv) throw new UnauthorizedException('Session expired');
    req.user = user;
    type Need = { module: string; action: string; also?: string[] };
    const need = this.reflector.get<Need>(PERM_KEY, ctx.getHandler()) || this.reflector.get<Need>(PERM_KEY, ctx.getClass());
    // `also`: other modules whose VIEW right is enough for this read (e.g. careers users can read the masters to fill a job form)
    if (need && !can(user, need.module, need.action) && !(need.also || []).some((m) => can(user, m, 'view'))) {
      throw new ForbiddenException(`No permission: ${need.module}.${need.action}`);
    }
    return true;
  }
}

export function can(user: User, module: string, action: string) {
  if (!user.role) return false;
  if (user.role.isSuper) return true;
  return !!user.role.permissions?.[module]?.includes(action);
}

export function pageArgs(q: any, defSize = 20) {
  const page = Math.max(1, parseInt(q.page) || 1);
  const size = Math.min(100, Math.max(1, parseInt(q.size) || defSize));
  return { page, size, skip: (page - 1) * size, take: size };
}

