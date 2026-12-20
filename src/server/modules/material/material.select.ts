import type { Prisma } from '@prisma/client';

export const MATERIAL_OPTION_SELECT = {
  id: true,
  name: true,
  tag: true,
  category: true
} satisfies Prisma.MaterialSelect;

export const MATERIAL_SAFE_SELECT = {
  ...MATERIAL_OPTION_SELECT,
  description: true,
  _count: {
    select: { products: true }
  },
  createdAt: true
} satisfies Prisma.MaterialSelect;

export const MATERIAL_DETAIL_SELECT = {
  ...MATERIAL_SAFE_SELECT,
  products: {
    select: {
      id: true,
      name: true,
      tag: true,
      price: true,
      discount: true,
      thumbnailAltText: true,
      thumbnailUrl: true,
      availableQuantity: true,
      soldQuantity: true,
      _count: {
        select: {
          imageForEntities: true,
          review: true
        }
      }
    }
  },
  updatedAt: true
} satisfies Prisma.MaterialSelect;
