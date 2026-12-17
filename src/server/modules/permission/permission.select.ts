import type { Prisma } from '@prisma/client';

export const PERMISSION_OPTION_SELECT = {
  id: true,
  name: true,
  viName: true,
  description: true
} satisfies Prisma.PermissionSelect;

export const PERMISSION_SAFE_SELECT = {
  ...PERMISSION_OPTION_SELECT,
  _count: {
    select: {
      roles: true,
      userPermissions: true
    }
  },
  createdAt: true
} satisfies Prisma.PermissionSelect;

export const PERMISSION_DETAIL_SELECT = {
  ...PERMISSION_SAFE_SELECT,
  roles: {
    select: { id: true, name: true, viName: true, default: true }
  },
  userPermissions: {
    select: {
      granted: true,
      permission: {
        select: {
          id: true,
          name: true,
          viName: true
        }
      },
      user: {
        select: {
          id: true,
          name: true,
          email: true,
          avatarImage: { select: { id: true, url: true, altText: true, publicId: true } }
        }
      }
    }
  },
  updatedAt: true
} satisfies Prisma.PermissionSelect;
