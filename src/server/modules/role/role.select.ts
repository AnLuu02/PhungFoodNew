import type { Prisma } from '@prisma/client';

export const ROLE_OPTION_SELECT = {
  id: true,
  name: true,
  viName: true
} satisfies Prisma.RoleSelect;

export const ROLE_SAFE_SELECT = {
  ...ROLE_OPTION_SELECT,
  default: true,
  _count: {
    select: {
      users: { where: {} },
      permissions: true
    }
  },
  createdAt: true
} satisfies Prisma.RoleSelect;

export const ROLE_DETAIL_SELECT = {
  ...ROLE_SAFE_SELECT,
  permissions: {
    select: { id: true, name: true, viName: true, description: true }
  },
  updatedAt: true
} satisfies Prisma.RoleSelect;
