import { Prisma } from '@prisma/client';
export const BANNER_OPTION_SELECT = {
  id: true,
  isActive: true,
  startDate: true,
  endDate: true,
  restaurantId: true
} satisfies Prisma.BannerSelect;

export const BANNER_SAFE_SELECT = {
  ...BANNER_OPTION_SELECT,
  createdAt: true,
  updatedAt: true,
  restaurant: {
    select: {
      id: true,
      name: true
    }
  },
  _count: {
    select: {
      imageForEntities: true
    }
  },
  imageForEntities: {
    take: 1,
    select: {
      altText: true,
      image: { select: { id: true, altText: true, url: true, publicId: true } }
    }
  }
} satisfies Prisma.BannerSelect;

export const BANNER_DETAIL_SELECT = {
  ...BANNER_SAFE_SELECT,
  imageForEntities: {
    select: {
      id: true,
      altText: true,
      createdAt: true,
      type: true,
      entityType: true,
      updatedAt: true,
      image: {
        select: {
          id: true,
          url: true,
          altText: true,
          publicId: true
        }
      }
    }
  }
} satisfies Prisma.BannerSelect;
