import { Prisma } from '@prisma/client';
import { PERMISSION_DETAIL_SELECT, PERMISSION_OPTION_SELECT, PERMISSION_SAFE_SELECT } from './permission.select';

export type PermissionSafe = Prisma.PermissionGetPayload<{ select: typeof PERMISSION_SAFE_SELECT }>;
export type PermissionOption = Prisma.PermissionGetPayload<{ select: typeof PERMISSION_OPTION_SELECT }>;
export type PermissionDetail = Prisma.PermissionGetPayload<{ select: typeof PERMISSION_DETAIL_SELECT }>;
