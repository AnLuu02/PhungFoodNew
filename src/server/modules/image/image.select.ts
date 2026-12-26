import { Prisma } from '@prisma/client';

export const IMAGE_OPTION_SELECT = {
  id: true,
  url: true,
  altText: true,
  publicId: true,
  width: true,
  height: true,
  format: true
} satisfies Prisma.ImageSelect;
export const IMAGE_SAFE_SELECT = {
  ...IMAGE_OPTION_SELECT,
  _count: {
    select: {
      imageForEntities: true,
      restaurants: true,
      subCategories: true,
      users: true
    }
  },
  imageForEntities: {
    select: {
      id: true,
      altText: true,
      productId: true
    }
  },
  users: {
    select: { id: true, name: true, email: true }
  },
  subCategories: {
    select: { id: true, name: true }
  },
  restaurants: {
    select: { id: true, name: true }
  },
  createdAt: true,
  fileHash: true,
  type: true
} satisfies Prisma.ImageSelect;
export const IMAGE_DETAIL_SELECT = {
  ...IMAGE_SAFE_SELECT,
  banners: {
    select: {
      id: true,
      altText: true,
      role: true,
      thumbnail: {
        select: {
          id: true,
          url: true,
          publicId: true,
          type: true
        }
      }
    }
  },
  imageForEntities: {
    select: {
      id: true,
      altText: true,
      product: {
        select: {
          id: true,
          name: true
        }
      }
    }
  },
  restaurants: {
    select: { id: true, isActive: true, name: true, description: true }
  },
  subCategories: {
    select: {
      id: true,
      name: true,
      tag: true,
      imageAltText: true,
      image: { select: { id: true, url: true, altText: true, publicId: true } }
    }
  },
  users: {
    select: {
      id: true,
      name: true,
      email: true,
      avatarImage: { select: { id: true, url: true, altText: true, publicId: true } }
    }
  },
  updatedAt: true
} satisfies Prisma.ImageSelect;
