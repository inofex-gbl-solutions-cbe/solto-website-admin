import {
  CanActivate, ExecutionContext, ForbiddenException, Injectable, SetMetadata, UnauthorizedException, createParamDecorator,
} from '@nestjs/common';
import { Reflector } from '@nestjs/core';
import { JwtService } from '@nestjs/jwt';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import slugify from 'slugify';
import { User, Workspace } from './entities';

/** Company-website admin modules. masters = departments, locations, job types. Each role gets view/create/edit/delete/publish/export per module. */
export const MODULES = [
  'dashboard', 'banners', 'content', 'careers', 'enquiries', 'masters', 'notifications', 'users', 'roles', 'settings', 'workspaces',
] as const;
export const ACTIONS = ['view', 'create', 'edit', 'delete', 'publish', 'export'] as const;

export const slug = (s: string) => slugify(s, { lower: true, strict: true });

export const PERM_KEY = 'perm';
/** @Perm('careers','edit') -> requires admin login with that module permission */
export const Perm = (module: string, action: string = 'view', also: string[] = []) => SetMetadata(PERM_KEY, { module, action, also });
export const IS_PUBLIC = 'public';

export const CurrentUser = createParamDecorator((_d, ctx: ExecutionContext) => ctx.switchToHttp().getRequest().user);
/** The workspace (website) this admin request works on, from the X-Workspace header; checked against the user's access. */
export const Ws = createParamDecorator((_d, ctx: ExecutionContext) => ctx.switchToHttp().getRequest().ws as number);
/** Every workspace id the signed-in user may open. */
export const WsAllowed = createParamDecorator((_d, ctx: ExecutionContext) => ctx.switchToHttp().getRequest().wsAllowed as number[]);

/** Active workspaces, cached briefly (they change rarely). */
let wsCache: { at: number; rows: Workspace[] } | null = null;
export const clearWorkspaceCache = () => { wsCache = null; };
export async function activeWorkspaces(repo: Repository<Workspace>) {
  if (!wsCache || Date.now() - wsCache.at > 30000) wsCache = { at: Date.now(), rows: await repo.find({ where: { active: true }, order: { sortOrder: 'ASC', id: 'ASC' } }) };
  return wsCache.rows;
}
/** Workspaces a user may open: super admins and users with no list get all of them. */
export function allowedWorkspaces(user: User, all: Workspace[]) {
  const ids = all.map((w) => w.id);
  if (user.role?.isSuper || !user.workspaceIds?.length) return ids;
  return ids.filter((id) => user.workspaceIds.includes(id));
}

function bearer(req: any): string | null {
  const h: string = req.headers?.authorization || '';
  return h.startsWith('Bearer ') ? h.slice(7) : null;
}

/** Admin JWT + dynamic RBAC. Enforced on the API, not just hidden in the menu. */
@Injectable()
export class AdminGuard implements CanActivate {
  constructor(private jwt: JwtService, private reflector: Reflector, @InjectRepository(User) private users: Repository<User>, @InjectRepository(Workspace) private workspaces: Repository<Workspace>) {}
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
    const allowed = allowedWorkspaces(user, await activeWorkspaces(this.workspaces));
    if (!allowed.length) throw new ForbiddenException('You have no workspace access. Ask an administrator.');
    const asked = parseInt(req.headers?.['x-workspace'] || req.query?.ws, 10);
    if (asked && !allowed.includes(asked)) throw new ForbiddenException('No access to this workspace');
    req.ws = asked || allowed[0];
    req.wsAllowed = allowed;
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


/** Home page hero modes chosen in Website banners. */
export const HERO_MODES = ['video', 'banners', 'cinematic'];
/** The saved hero mode; settings saved before modes existed only have the default-video switch. */
export const heroModeOf = (h: any): string => (HERO_MODES.includes(h?.mode) ? h.mode : h?.useDefaultVideo ? 'video' : 'banners');
