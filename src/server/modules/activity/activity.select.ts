import type { Prisma } from '@prisma/client';

export const ACTIVITY_LOG_OPTION_SELECT = {
  id: true,
  action: true,
  errorMessage: true,
  status: true
} satisfies Prisma.ActivityLogSelect;

export const ACTIVITY_LOG_SAFE_SELECT = {
  ...ACTIVITY_LOG_OPTION_SELECT,
  entityType: true,
  entityId: true,
  metadata: true,
  user: {
    select: {
      id: true,
      name: true,
      email: true,
      avatarAltText: true,
      avatarImage: {
        select: { id: true, url: true, altText: true, publicId: true }
      }
    }
  },
  status: true,
  createdAt: true
} satisfies Prisma.ActivityLogSelect;

export const ACTIVITY_LOG_DETAIL_SELECT = {
  ...ACTIVITY_LOG_SAFE_SELECT,
  updatedAt: true
} satisfies Prisma.ActivityLogSelect;
