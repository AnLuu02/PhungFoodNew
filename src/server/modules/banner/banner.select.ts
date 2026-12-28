import { Prisma } from '@prisma/client';
export const BANNER_SECTION_OPTION_SELECT = {
  id: true,
  isActive: true,
  code: true,
  title: true,
  type: true,
  restaurantId: true
} satisfies Prisma.BannerSectionSelect;

export const BANNER_SECTION_SAFE_SELECT = {
  ...BANNER_SECTION_OPTION_SELECT,
  createdAt: true,
  updatedAt: true,
  settings: true,
  restaurant: {
    select: {
      id: true,
      name: true
    }
  },
  _count: {
    select: {
      items: true
    }
  },
  items: {
    take: 1,
    select: {
      altText: true,
      endsAt: true,
      startsAt: true,
      isActive: true,
      thumbnailAltText: true,
      thumbnailUrl: true,
      role: true,
      content: true,
      sortOrder: true,
      createdAt: true,
      updatedAt: true,

      thumbnail: { select: { id: true, altText: true, url: true, publicId: true } }
    }
  }
} satisfies Prisma.BannerSectionSelect;

export const BANNER_SECTION_DETAIL_SELECT = {
  ...BANNER_SECTION_SAFE_SELECT,
  items: {
    select: {
      id: true,
      altText: true,
      endsAt: true,
      startsAt: true,
      isActive: true,
      role: true,
      content: true,
      sortOrder: true,
      thumbnailAltText: true,
      linkUrl: true,
      thumbnailUrl: true,
      createdAt: true,
      updatedAt: true,
      thumbnail: {
        select: {
          id: true,
          url: true,
          altText: true,
          publicId: true
        }
      }
    }
  }
} satisfies Prisma.BannerSectionSelect;
