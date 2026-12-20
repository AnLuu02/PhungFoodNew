import type { Prisma } from '@prisma/client';

export const REVIEW_OPTION_SELECT = {
  id: true,
  comment: true,
  rating: true,
  user: {
    select: {
      id: true,
      name: true,
      email: true,
      avatarAltText: true,
      avatarImage: { select: { id: true, url: true, altText: true, publicId: true } }
    }
  }
} satisfies Prisma.ReviewSelect;

export const REVIEW_SAFE_SELECT = {
  ...REVIEW_OPTION_SELECT,
  product: {
    select: {
      id: true,
      name: true,
      tag: true,
      price: true,
      availableQuantity: true,
      soldQuantity: true,
      thumbnailAltText: true,
      thumbnailUrl: true
    }
  },
  createdAt: true
} satisfies Prisma.ReviewSelect;

export const REVIEW_DETAIL_SELECT = {
  ...REVIEW_SAFE_SELECT
} satisfies Prisma.ReviewSelect;
