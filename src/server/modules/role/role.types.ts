import { Prisma } from '@prisma/client';
import { ROLE_DETAIL_SELECT, ROLE_OPTION_SELECT, ROLE_SAFE_SELECT } from './role.select';

export type RoleSafe = Prisma.RoleGetPayload<{ select: typeof ROLE_SAFE_SELECT }>;
export type RoleOption = Prisma.RoleGetPayload<{ select: typeof ROLE_OPTION_SELECT }>;
export type RoleDetail = Prisma.RoleGetPayload<{ select: typeof ROLE_DETAIL_SELECT }>;
