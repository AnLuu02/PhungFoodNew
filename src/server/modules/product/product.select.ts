import { Prisma } from '@prisma/client';

export const PRODUCT_OPTION_SELECT = {
  id: true,
  name: true,
  tag: true,
  thumbnailAltText: true,
  thumbnailUrl: true,
  price: true,
  discount: true,
  availableQuantity: true
} satisfies Prisma.ProductSelect;
export const PRODUCT_SAFE_SELECT = {
  ...PRODUCT_OPTION_SELECT,
  isActive: true,
  description: true,
  region: true,
  soldQuantity: true,
  rating: true,
  totalRating: true,
  subCategory: {
    select: {
      id: true,
      name: true,
      tag: true,
      category: {
        select: {
          id: true,
          name: true,
          tag: true
        }
      }
    }
  },
  _count: {
    select: {
      favouriteFoods: true,
      imageForEntities: true,
      materials: true,
      orderItem: true,
      review: true
    }
  },

  createdAt: true
} satisfies Prisma.ProductSelect;
export const PRODUCT_DETAIL_SELECT = {
  ...PRODUCT_SAFE_SELECT,
  descriptionDetailHtml: true,
  descriptionDetailJson: true,
  tags: true,
  materials: {
    select: { id: true, name: true, category: true }
  },
  imageForEntities: {
    select: {
      id: true,
      type: true,
      altText: true,
      image: {
        select: {
          id: true,
          altText: true,
          url: true,
          publicId: true
        }
      }
    }
  },
  deletedAt: true,
  updatedAt: true
} satisfies Prisma.ProductSelect;
