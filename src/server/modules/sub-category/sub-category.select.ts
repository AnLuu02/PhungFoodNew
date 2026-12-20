import type { Prisma } from '@prisma/client';

export const SUB_CATEGORY_OPTION_SELECT = {
  id: true,
  name: true,
  tag: true,
  image: {
    select: {
      id: true,
      url: true,
      altText: true,
      publicId: true
    }
  },
  category: {
    select: {
      id: true,
      name: true,
      tag: true
    }
  }
} satisfies Prisma.SubCategorySelect;

export const SUB_CATEGORY_SAFE_SELECT = {
  ...SUB_CATEGORY_OPTION_SELECT,
  isActive: true,
  description: true,
  imageAltText: true,
  _count: {
    select: {
      products: {
        where: {
          isActive: true
        }
      }
    }
  },
  createdAt: true
} satisfies Prisma.SubCategorySelect;

export const SUB_CATEGORY_DETAIL_SELECT = {
  ...SUB_CATEGORY_SAFE_SELECT,
  category: {
    select: {
      ...SUB_CATEGORY_SAFE_SELECT.category.select,
      _count: {
        select: {
          subCategory: {
            where: { isActive: true }
          }
        }
      }
    }
  },
  updatedAt: true
} satisfies Prisma.SubCategorySelect;
