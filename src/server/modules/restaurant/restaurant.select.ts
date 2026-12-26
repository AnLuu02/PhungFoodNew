import { Prisma } from '@prisma/client';
import { UserRole, ViewPreset } from '~/shared';

export const RESTAURANT_OPTION_SELECT = {
  id: true,
  name: true,
  isActive: true,
  logoImage: {
    select: {
      id: true,
      url: true,
      publicId: true,
      altText: true
    }
  }
} satisfies Prisma.RestaurantSelect;

export const RESTAURANT_SAFE_SELECT = {
  ...RESTAURANT_OPTION_SELECT,
  address: true,
  phone: true,
  email: true,
  website: true,
  createdAt: true,
  updatedAt: true,
  _count: {
    select: {
      banners: true,
      openingHours: true,
      socials: true
    }
  }
} satisfies Prisma.RestaurantSelect;

export const RESTAURANT_DETAIL_SELECT = {
  ...RESTAURANT_SAFE_SELECT,
  description: true,
  theme: true,
  banners: {
    where: { isActive: true },
    select: {
      id: true,
      isActive: true,
      code: true,
      title: true,
      type: true,
      updatedAt: true,
      _count: {
        select: {
          items: true
        }
      },
      items: {
        select: {
          altText: true,
          createdAt: true,
          id: true,
          startsAt: true,
          endsAt: true,
          role: true,
          isActive: true,
          sortOrder: true,
          updatedAt: true,
          thumbnail: {
            select: {
              id: true,
              url: true,
              publicId: true,
              altText: true
            }
          }
        }
      },
      restaurantId: true
    }
  },
  openingHours: {
    orderBy: { dayOfWeek: 'asc' },
    select: {
      id: true,
      dayOfWeek: true,
      viNameDay: true,
      openTime: true,
      closeTime: true,
      isClosed: true,
      restaurantId: true,
      updatedAt: true,
      createdAt: true
    }
  },
  socials: {
    where: { isActive: true },
    select: {
      id: true,
      platform: true,
      label: true,
      value: true,
      icon: true,
      pattern: true,
      isActive: true,
      createdAt: true,
      restaurantId: true,
      updatedAt: true
    }
  }
} satisfies Prisma.RestaurantSelect;

export const buildSelectRestaurant = (role?: keyof typeof UserRole, type: ViewPreset = 'detail') => {
  if (type === 'option') {
    return RESTAURANT_OPTION_SELECT;
  }

  if (type === 'safe') {
    return RESTAURANT_SAFE_SELECT;
  }

  const isManager = role === 'ADMIN';

  return {
    ...RESTAURANT_DETAIL_SELECT,
    banners: {
      ...RESTAURANT_DETAIL_SELECT.banners,
      where: isManager ? undefined : { isActive: true }
    },
    socials: {
      ...RESTAURANT_DETAIL_SELECT.socials,
      where: isManager ? undefined : { isActive: true }
    }
  } satisfies Prisma.RestaurantSelect;
};
