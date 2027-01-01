import { db } from '~/server/db';
import { EntityType, ImageType, StatusImageAction, UploadImageInput } from '~/shared';

export const UPLOAD_THUMBNAIL_REGISTRY = {
  [EntityType.CATEGORY]: async (input: UploadImageInput) => {
    const { status, entityType, entityId, ...rest } = input;
    if (status === StatusImageAction.NEW) {
      return await db.$transaction(async tx => {
        await tx.image.upsert({
          where: {
            publicId: String(rest.image.publicId)
          },
          create: {
            ...rest?.image,
            altText: rest?.altText,
            type: rest?.type ?? ImageType.THUMBNAIL,
            subCategories: {
              connect: {
                id: entityId
              }
            }
          },
          update: {
            subCategories: {
              connect: {
                id: entityId
              }
            }
          }
        });
        await tx.subCategory.update({ where: { id: String(entityId) }, data: { imageAltText: rest.altText } });
        return { success: true };
      });
    } else if (status === StatusImageAction.DELETED) {
      return await db.$transaction(async tx => {
        await tx.image.update({
          where: {
            id: String(rest.id ?? rest.image.id)
          },
          data: {
            subCategories: {
              disconnect: {
                id: entityId
              }
            }
          }
        });
        await tx.subCategory.update({ where: { id: String(entityId) }, data: { imageAltText: null } });
        return { success: true };
      });
    }
    await db.subCategory.update({ where: { id: String(entityId) }, data: { imageAltText: rest.altText } });
    return { success: true };
  },
  [EntityType.BANNER]: async (input: UploadImageInput) => {
    const { status, entityType, entityId, ...rest } = input;
    return { success: false };
  },
  [EntityType.PRODUCT]: async (input: UploadImageInput) => {
    const { status, entityType, entityId, ...rest } = input;
    if (status === StatusImageAction.NEW) {
      await db.$transaction(async tx => {
        await tx.imageForEntity.upsert({
          where: { id: String(rest?.id) },
          create: {
            type: ImageType.THUMBNAIL,
            altText: rest.altText,
            entityType,
            product: { connect: { id: entityId } },
            image: {
              connectOrCreate: {
                where: { publicId: rest.image.publicId },
                create: { ...rest.image, altText: rest?.altText, type: rest.type }
              }
            }
          },
          update: {
            type: ImageType.THUMBNAIL,
            altText: rest.altText,
            image: {
              connectOrCreate: {
                where: { publicId: rest.image.publicId },
                create: { ...rest.image, altText: rest?.altText, type: rest.type }
              }
            }
          }
        });
        await tx.product.update({
          where: { id: entityId },
          data: { thumbnailUrl: rest.image.url, thumbnailAltText: rest.altText }
        });
      });
      return { success: true };
    } else if (status === StatusImageAction.DELETED) {
      await db.$transaction(async tx => {
        await tx.imageForEntity.delete({
          where: { id: String(rest?.id) }
        });
        await tx.product.update({
          where: { id: entityId },
          data: { thumbnailUrl: null, thumbnailAltText: null }
        });
      });
      return { success: true };
    }
    await db.$transaction(async tx => {
      await tx.imageForEntity.update({
        where: { id: String(rest?.id) },
        data: {
          altText: rest?.altText,
          type: rest.type
        }
      });
      await tx.product.update({
        where: { id: entityId },
        data: { thumbnailAltText: rest?.altText }
      });
    });
    return { success: true };
  },
  [EntityType.RESTAURANT]: async (input: UploadImageInput) => {
    const { status, entityType, entityId, ...rest } = input;
    if (status === StatusImageAction.NEW) {
      return await db.$transaction(async tx => {
        await tx.image.upsert({
          where: {
            publicId: String(rest.image.publicId)
          },
          create: {
            ...rest?.image,
            altText: rest?.altText,
            type: rest?.type ?? ImageType.THUMBNAIL,
            restaurants: {
              connect: {
                id: entityId
              }
            }
          },
          update: {
            restaurants: {
              connect: {
                id: entityId
              }
            }
          }
        });
        await tx.restaurant.update({ where: { id: String(entityId) }, data: { logoAltText: rest.altText } });
        return { success: true };
      });
    } else if (status === StatusImageAction.DELETED) {
      return await db.$transaction(async tx => {
        await tx.image.update({
          where: {
            id: String(rest.id ?? rest.image.id)
          },
          data: {
            restaurants: {
              disconnect: {
                id: entityId
              }
            }
          }
        });
        await tx.restaurant.update({ where: { id: String(entityId) }, data: { logoAltText: null } });
        return { success: true };
      });
    }
    await db.restaurant.update({ where: { id: String(entityId) }, data: { logoAltText: rest.altText } });
    return { success: true };
  },
  [EntityType.UNASSIGNED]: async (input: UploadImageInput) => {
    const { status, entityType, entityId, ...rest } = input;

    return { success: false };
  },
  [EntityType.USER]: async (input: UploadImageInput) => {
    const { status, entityType, entityId, ...rest } = input;
    if (status === StatusImageAction.NEW) {
      return await db.$transaction(async tx => {
        await tx.image.upsert({
          where: {
            publicId: String(rest.image.publicId)
          },
          create: {
            ...rest?.image,
            altText: rest?.altText,
            type: rest?.type ?? ImageType.THUMBNAIL,
            users: {
              connect: {
                id: entityId
              }
            }
          },
          update: {
            users: {
              connect: {
                id: entityId
              }
            }
          }
        });
        await tx.user.update({ where: { id: String(entityId) }, data: { avatarAltText: rest.altText } });
        return { success: true };
      });
    } else if (status === StatusImageAction.DELETED) {
      return await db.$transaction(async tx => {
        await tx.image.update({
          where: {
            id: String(rest.id ?? rest.image.id)
          },
          data: {
            users: {
              disconnect: {
                id: entityId
              }
            }
          }
        });
        await tx.user.update({ where: { id: String(entityId) }, data: { avatarAltText: null } });
        return { success: true };
      });
    }
    await db.user.update({ where: { id: String(entityId) }, data: { avatarAltText: rest.altText } });
    return { success: true };
  }
} satisfies Record<EntityType, (input: UploadImageInput) => Promise<{ success: boolean }>>;
