import type { Prisma } from '@prisma/client';

export const CATEGORY_OPTION_SELECT = {
  id: true,
  name: true,
  tag: true
} satisfies Prisma.CategorySelect;

export const CATEGORY_SAFE_SELECT = {
  ...CATEGORY_OPTION_SELECT,
  isActive: true,
  description: true,

  _count: {
    select: {
      subCategory: {
        where: {
          isActive: true
        }
      }
    }
  },
  createdAt: true
} satisfies Prisma.CategorySelect;

export const CATEGORY_DETAIL_SELECT = {
  ...CATEGORY_SAFE_SELECT,
  subCategory: {
    select: {
      id: true,
      name: true,
      tag: true,
      image: { select: { id: true, url: true, altText: true, publicId: true } },
      _count: {
        select: {
          products: {
            where: { isActive: true }
          }
        }
      }
    }
  },
  updatedAt: true
} satisfies Prisma.CategorySelect;
