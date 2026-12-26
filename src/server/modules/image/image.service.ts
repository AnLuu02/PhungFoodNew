import { Prisma, PrismaClient } from '@prisma/client';
import { TRPCError } from '@trpc/server';
import cloudinary from '~/lib/config/cloudinary/server';
import { getServerAuthSession } from '~/server/auth';
import { getRestaurantInfoService } from '~/server/modules/restaurant/restaurant.service';
import { getUserByIdOrEmail } from '~/server/modules/user/user.service';
import {
  EntityType,
  ImageAssociation,
  ImageDetail,
  ImageDetailWithAssociation,
  ImageInput,
  ImageOption,
  ImageSafe,
  ImageType,
  ListPaginationResult,
  RestaurantOption,
  StatusImageAction,
  UploadImageInput,
  UserOption
} from '~/shared';
import { ImageListInput } from './image.schema';
import { IMAGE_DETAIL_SELECT, IMAGE_OPTION_SELECT, IMAGE_SAFE_SELECT } from './image.select';

const ENTITY_RELATION_MAP: Partial<
  Record<EntityType, { type: 'N_TO_N'; fkField: string; selectField: string } | { type: 'DIRECT'; fieldName: string }>
> = {
  [EntityType.PRODUCT]: { type: 'N_TO_N', fkField: 'productId', selectField: 'product' },
  [EntityType.BANNER]: { type: 'N_TO_N', fkField: 'bannerId', selectField: 'banner' },
  [EntityType.CATEGORY]: { type: 'DIRECT', fieldName: 'subCategories' },
  [EntityType.USER]: { type: 'DIRECT', fieldName: 'users' },
  [EntityType.RESTAURANT]: { type: 'DIRECT', fieldName: 'restaurants' }
};

export const uploadThumbnailImageService = async (db: PrismaClient, input: UploadImageInput) => {
  try {
    const { status, entityType, entityId, ...rest } = input;
    if (!rest.altText || (status !== StatusImageAction.DELETED && !rest.image.publicId && !rest.image.url))
      throw new TRPCError({
        code: 'BAD_REQUEST',
        message: 'Missing some fields important. Include: altText, publicId, imageUrl,...'
      });

    switch (entityType) {
      case 'PRODUCT': {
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
      }
      case 'BANNER': {
        // if (status === StatusImageAction.NEW) {
        //   await db.bannerItem.upsert({
        //     where: {
        //       id: String(rest?.id)
        //     },
        //     create: {
        //       type: ImageType.THUMBNAIL,
        //       altText: rest.altText,
        //       thumbnailAltText: rest.altText,
        //       thumbnailUrl: rest?.image?.url,
        //       bannerSection: {
        //         connect: {
        //           id: entityId
        //         }
        //       },
        //       thumbnail: {
        //         connectOrCreate: {
        //           where: { publicId: rest.image.publicId },
        //           create: { ...rest.image, altText: rest?.altText, type: rest.type }
        //         }
        //       }
        //     },
        //     update: {
        //       type: ImageType.THUMBNAIL,
        //       altText: rest.altText,
        //       thumbnail: {
        //         connectOrCreate: {
        //           where: { publicId: rest.image.publicId },
        //           create: { ...rest.image, altText: rest?.altText, type: rest.type }
        //         }
        //       }
        //     }
        //   });

        //   return { success: true };
        // } else if (status === StatusImageAction.DELETED) {
        //   await db.bannerItem.delete({
        //     where: {
        //       id: String(rest?.id)
        //     }
        //   });

        //   return { success: true };
        // }
        throw new TRPCError({ code: 'BAD_REQUEST', message: 'Hiện tại chưa hỗ trợ cho thực thể này.' });
      }
      case 'CATEGORY': {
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
      }
      case 'RESTAURANT': {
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
      }

      case 'USER': {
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
      case 'UNASSIGNED': {
        return null;
      }
    }
  } catch (error) {
    console.error('Lỗi Prisma:', error);
    throw new TRPCError({
      code: 'BAD_REQUEST',
      message: 'Thiếu các trường quan trọng.',
      cause: error
    });
  }
};

export const checkExistingImageService = async (db: PrismaClient, input: { publicId: string }) => {
  const { publicId } = input;
  const existingImage = await db.image.findUnique({
    where: { publicId }
  });

  return {
    exists: !!existingImage,
    image: existingImage ? { ...existingImage, publicId } : null
  };
};

export const deleteImageService = async (db: PrismaClient, input: { publicId: string }) => {
  const { publicId } = input;
  if (!publicId) throw new TRPCError({ code: 'NOT_FOUND', message: 'Không có ảnh phù hợp.' });
  const deleted = await db.image.delete({
    where: {
      publicId: input.publicId
    }
  });
  if (deleted?.publicId) {
    cloudinary.uploader
      .destroy(deleted?.publicId)
      .catch(() => console.error('Xóa ảnh khỏi cloudinary không thành công. Hãy kiểm tra lại.'));
  }
  return {
    metaData: {
      before: deleted ?? {},
      after: {}
    }
  };
};

export const upsertImageService = async (db: PrismaClient, input: ImageInput) => {
  const { id, status, ...data } = input;
  const result = await db.$transaction(async tx => {
    const oldData = id ? await tx.image.findUnique({ where: { id } }) : null;
    const newData = await tx.image.upsert({
      where: {
        id: String(id)
      },
      create: {
        ...data,
        url: data?.url || '',
        type: ImageType.OTHER
      },
      update: data
    });
    return { oldData, newData };
  });

  return {
    metaData: {
      before: result.oldData ?? {},
      after: result.newData
    }
  };
};

const FILTER_ENTITY_MAP: Record<EntityType, Prisma.ImageWhereInput> = {
  [EntityType.PRODUCT]: {
    imageForEntities: {
      some: {
        entityType: EntityType.PRODUCT
      }
    }
  },
  [EntityType.BANNER]: {
    imageForEntities: {
      some: {
        entityType: EntityType.BANNER
      }
    }
  },

  [EntityType.USER]: {
    users: {
      some: {
        avatarImageId: { not: null }
      }
    }
  },

  [EntityType.CATEGORY]: {
    subCategories: {
      some: {
        imageId: { not: null }
      }
    }
  },

  [EntityType.RESTAURANT]: {
    restaurants: {
      some: {
        logoImageId: { not: null }
      }
    }
  },
  [EntityType.UNASSIGNED]: {
    imageForEntities: {
      none: {}
    },
    users: {
      none: {}
    },
    restaurants: { none: {} },
    subCategories: { none: {} }
  }
};

export const listImageService = async (
  db: PrismaClient,
  input: ImageListInput
): Promise<ListPaginationResult<ImageOption | ImageSafe | ImageDetail | ImageDetailWithAssociation>> => {
  const { imageType, entityType, showOrphanedOnly, limit, page, sort, view, isAll, search, withAssociation } = input;

  const where: Prisma.ImageWhereInput = {
    AND: [
      {
        url: {
          contains: 'res.cloudinary.com'
        }
      },
      entityType ? FILTER_ENTITY_MAP[entityType] : {},
      imageType
        ? {
            OR: [
              {
                type: imageType
              },
              {
                imageForEntities: {
                  some: {
                    type: imageType
                  }
                }
              }
            ]
          }
        : {},
      search
        ? {
            OR: [
              { altText: { contains: search, mode: 'insensitive' } },
              { url: { contains: search, mode: 'insensitive' } }
            ]
          }
        : {},
      showOrphanedOnly
        ? {
            imageForEntities: {
              none: {}
            }
          }
        : {}
    ]
  };

  const [images, totalImages, totalImageQuery] = await db.$transaction([
    db.image.findMany({
      ...(isAll ? {} : { skip: (page - 1) * limit, take: limit }),
      where,
      select: view === 'option' ? IMAGE_OPTION_SELECT : view === 'safe' ? IMAGE_SAFE_SELECT : IMAGE_DETAIL_SELECT,
      orderBy: sort ? sort.map(s => ({ [s.by]: s.order })) : [{ createdAt: 'desc' }]
    }),
    db.image.count(),
    db.image.count({ where })
  ]);

  const totalPages = Math.ceil(
    Object.entries(input)?.length > 2 ? (totalImageQuery == 0 ? 1 : totalImageQuery / limit) : totalImages / limit
  );

  return {
    items:
      view === 'detail' && withAssociation
        ? (images as ImageDetail[]).map(img => enrichImageWithAssociations(img))
        : images,
    pagination: {
      hasNext: Boolean(totalPages > page),
      total: totalImages,
      totalFilter: totalImageQuery,
      totalPages
    }
  };
};

export const getImageByIdService = async (
  db: PrismaClient,
  input: {
    id: string;
  }
) => {
  const image = await db.image.findUnique({
    where: { id: input.id },
    select: IMAGE_DETAIL_SELECT
  });

  if (!image) {
    throw new TRPCError({
      code: 'NOT_FOUND',
      message: 'Image not found'
    });
  }

  return enrichImageWithAssociations(image);
};

export const updateImageMetadataService = async (
  db: PrismaClient,
  input: { id: string; altText?: string; type?: ImageType }
) => {
  const { id, altText, type } = input;

  const updated = await db.image.update({
    where: { id },
    data: {
      ...(altText !== undefined && { altText }),
      ...(type !== undefined && { type }),
      updatedAt: new Date()
    },
    select: IMAGE_DETAIL_SELECT
  });

  return enrichImageWithAssociations(updated);
};

function isOneToManyOnImage(fieldName: string): boolean {
  const imageModel = Prisma.dmmf.datamodel.models.find(m => m.name === 'Image');
  const field = imageModel?.fields.find(f => f.name === fieldName);
  return Boolean(field?.isList);
}

export const detachImageFromEntityService = async (
  db: PrismaClient,
  input: {
    imageId: string;
    imageForEntityId: string;
    entityId: string;
    entityType: EntityType;
  }
) => {
  const { imageId, imageForEntityId, entityId, entityType } = input;

  if (entityType === EntityType.UNASSIGNED) {
    const currentImage = await db.image.findUnique({ where: { id: imageId }, select: IMAGE_DETAIL_SELECT });
    if (!currentImage) throw new TRPCError({ code: 'NOT_FOUND', message: 'Image not found' });
    return enrichImageWithAssociations(currentImage);
  }

  const config = ENTITY_RELATION_MAP[entityType];
  if (!config) {
    throw new TRPCError({ code: 'BAD_REQUEST', message: 'Loại thực thể không được hỗ trợ' });
  }

  const include: Prisma.ImageInclude =
    config.type === 'N_TO_N'
      ? { imageForEntities: { select: { [config.selectField]: true } } }
      : { [config.fieldName]: true };

  const image = await db.image.findUnique({
    where: { id: imageId },
    include
  });

  if (!image) {
    throw new TRPCError({ code: 'NOT_FOUND', message: 'Image not found' });
  }

  let detached;

  if (config.type === 'N_TO_N') {
    detached = await db.$transaction(async tx => {
      await tx.imageForEntity.delete({
        where: {
          id: imageForEntityId,
          [config.fkField]: entityId,
          imageId
        }
      });
      return tx.image.findUnique({
        where: { id: imageId },
        include
      });
    });
  } else {
    const isList = isOneToManyOnImage(config.fieldName);

    detached = await db.image.update({
      where: { id: imageId },
      data: {
        [config.fieldName]: {
          disconnect: isList ? { id: entityId } : true
        }
      },
      include
    });
  }

  if (!detached) {
    throw new TRPCError({ code: 'BAD_REQUEST', message: 'Không thể gỡ liên kết. Thử lại sau.' });
  }

  return enrichImageWithAssociations(detached as any);
};

export const detachAllAssociationsService = async (
  db: PrismaClient,
  input: { imageId: string }
): Promise<ImageDetailWithAssociation> => {
  const { imageId } = input;
  const image = await db.image.findUnique({
    where: { id: imageId }
  });

  if (!image) {
    throw new TRPCError({
      code: 'NOT_FOUND',
      message: 'Đã có lỗi xảy ra khi tìm kiếm ảnh với ID: ' + imageId
    });
  }

  const detached = await db.$transaction(async tx => {
    await Promise.all([
      tx.imageForEntity.deleteMany({
        where: {
          imageId
        }
      }),
      tx.image.update({
        where: {
          id: imageId
        },
        data: {
          users: { set: [] },
          restaurants: { set: [] },
          subCategories: { set: [] }
        }
      })
    ]);
    return await db.image.findUnique({
      where: { id: input.imageId },
      select: IMAGE_DETAIL_SELECT
    });
  });

  if (!detached) throw new TRPCError({ code: 'BAD_REQUEST', message: 'Không thể gỡ liên kết. Thử lại sau.' });
  return enrichImageWithAssociations(detached);
};

export const bulkDeleteImagesService = async (
  db: PrismaClient,
  input: {
    imageIds: string[];
    deleteOrphaned?: boolean;
  }
) => {
  const { imageIds, deleteOrphaned } = input;

  if (!deleteOrphaned) {
    const associatedImages = await db.image.findMany({
      where: {
        id: { in: imageIds },
        OR: [
          {
            imageForEntities: {
              some: {}
            }
          },
          {
            users: {
              some: {}
            }
          },
          {
            restaurants: {
              some: {}
            }
          },
          {
            subCategories: {
              some: {}
            }
          }
        ]
      }
    });

    if (associatedImages.length > 0) {
      throw new TRPCError({
        code: 'CONFLICT',
        message: `${associatedImages.length} image(s) are still associated with entities. Detach them first or use deleteOrphaned flag.`
      });
    }
  }

  await deleteFromCloudinary(db, imageIds);

  const deleted = await db.image.deleteMany({
    where: { id: { in: imageIds } }
  });

  return {
    success: true,
    deletedCount: deleted.count
  };
};

export const bulkUpdateImageTypeService = async (
  db: PrismaClient,
  input: {
    imageIds: string[];
    newType: ImageType;
  }
) => {
  const { imageIds, newType } = input;

  const updated = await db.image.updateMany({
    where: { id: { in: imageIds } },
    data: {
      type: newType,
      updatedAt: new Date()
    }
  });

  return {
    success: true,
    updatedCount: updated.count
  };
};

export const connectedEntityService = async (
  db: PrismaClient,
  input: {
    entityId: string;
    entityType: EntityType;
    images: {
      id: string;
      imageForEntityId?: string;
      altText: string;
      type: ImageType;
      mode: 'connect' | 'disconnect';
    }[];
  }
) => {
  const { entityId, entityType, images } = input;
  const session = await getServerAuthSession();

  if (!entityId || !images)
    throw new TRPCError({
      code: 'BAD_REQUEST',
      message: 'Dữ liệu đầu vào không hợp lệ. Hãy kiểm tra entityId và images truyền vào'
    });

  switch (entityType) {
    case EntityType.PRODUCT:
      const product = await db.product.findUnique({
        where: { id: entityId },
        include: { imageForEntities: { include: { image: true } } }
      });

      if (product) {
        const existingThumbnail = images?.some(i => i.type === ImageType.THUMBNAIL)
          ? product?.imageForEntities?.find(item => item?.type === ImageType.THUMBNAIL)
          : null;
        return await db.$transaction([
          ...(existingThumbnail
            ? [
                db.imageForEntity.deleteMany({
                  where: {
                    id: existingThumbnail?.id
                  }
                })
              ]
            : []),
          ...images
            .map(img => {
              if (img.mode === 'connect') {
                return db.imageForEntity.upsert({
                  where: {
                    id: String(img?.imageForEntityId)
                  },
                  create: {
                    altText: img.altText || 'Ảnh ' + img.type + ' của sản phẩm ' + product.name,
                    type: img.type,
                    entityType,
                    product: {
                      connect: {
                        id: product?.id
                      }
                    },
                    image: {
                      connect: {
                        id: img.id
                      }
                    }
                  },
                  update: {
                    altText: img.altText || 'Ảnh ' + img.type + ' của sản phẩm ' + product.name,
                    type: img.type,
                    entityType,
                    product: {
                      connect: {
                        id: product?.id
                      }
                    },
                    image: {
                      connect: {
                        id: img.id
                      }
                    }
                  }
                });
              } else {
                return db.imageForEntity.deleteMany({
                  where: {
                    id: String(img?.imageForEntityId)
                  }
                });
              }
            })
            .filter(Boolean)
        ]);
      }
      return;
    // case EntityType.BANNER:
    //   const banner = (await getActiveBannerService(db, session, { view: 'option' })) as BannerSectionOption;
    //   if (banner) {
    //     return await db.$transaction(
    //       images
    //         .map(img => {
    //           if (img.mode === 'connect') {
    //             return db.imageForEntity.upsert({
    //               where: {
    //                 id: String(img?.imageForEntityId)
    //               },
    //               create: {
    //                 altText: img.altText || 'Ảnh ' + img.type + ' của nhà hàng ',
    //                 type: img.type,
    //                 entityType,
    //                 banner: {
    //                   connect: {
    //                     id: banner?.id
    //                   }
    //                 },
    //                 image: {
    //                   connect: {
    //                     id: img.id
    //                   }
    //                 }
    //               },
    //               update: {
    //                 altText: img.altText || 'Ảnh ' + img.type + ' của nhà hàng',
    //                 type: img.type,
    //                 entityType,
    //                 banner: {
    //                   connect: {
    //                     id: banner?.id
    //                   }
    //                 },
    //                 image: {
    //                   connect: {
    //                     id: img.id
    //                   }
    //                 }
    //               }
    //             });
    //           } else {
    //             return db.imageForEntity.delete({
    //               where: {
    //                 id: String(img?.imageForEntityId)
    //               }
    //             });
    //           }
    //         })
    //         .filter(Boolean)
    //     );
    //   }
    //   return;

    case EntityType.CATEGORY:
      const subCategory = await db.subCategory.findUnique({ where: { id: entityId } });
      if (subCategory) {
        return await db.$transaction(
          images.map(img => {
            return db.image.update({
              where: {
                id: String(img.id)
              },
              data: {
                subCategories: {
                  ...(img.mode === 'connect' ? { connect: { id: entityId } } : { disconnect: { id: entityId } }),
                  update: {
                    where: { id: entityId },
                    data: {
                      ...(img.mode === 'connect'
                        ? {
                            imageAltText: 'Ảnh mô tả danh mục ' + subCategory.name
                          }
                        : { imageAltText: null })
                    }
                  }
                }
              }
            });
          })
        );
      }
      return;

    case EntityType.USER:
      const user = (await getUserByIdOrEmail(db, { key: entityId, view: 'option' })) as UserOption;
      if (user) {
        return await db.$transaction(
          images.map(img => {
            return db.image.update({
              where: {
                id: String(img.id)
              },
              data: {
                users: {
                  ...(img.mode === 'connect' ? { connect: { id: user?.id } } : { disconnect: { id: user?.id } })
                }
              }
            });
          })
        );
      }
      return;

    case EntityType.RESTAURANT:
      const restaurant = (await getRestaurantInfoService(
        db,
        {
          view: 'option'
        },
        session
      )) as RestaurantOption;
      if (restaurant) {
        return await db.$transaction(
          images.map(img => {
            return db.image.update({
              where: {
                id: String(img.id)
              },
              data: {
                restaurants: {
                  ...(img.mode === 'connect' ? { connect: { id: entityId } } : { disconnect: { id: entityId } })
                }
              }
            });
          })
        );
      }
      return;
    default:
      return;
  }
};

export const deleteFromCloudinary = async (db: PrismaClient, imageIds: string[]) => {
  const publicIds = await db.image.findMany({
    where: { id: { in: imageIds } },
    select: { publicId: true }
  });
  for (const { publicId } of publicIds) {
    if (publicId) await cloudinary.api.delete_resources([publicId]);
  }
};

export function enrichImageWithAssociations(image: ImageDetail): ImageDetailWithAssociation {
  const associations: ImageAssociation[] = [];

  (image?.imageForEntities ?? []).map(imgForEntity => {
    if (imgForEntity?.product?.id) {
      associations.push({
        id: imgForEntity.product?.id,
        imageForEntityId: imgForEntity.id,
        type: EntityType.PRODUCT,
        name: imgForEntity.product.name,
        label: `Product: ${imgForEntity.product.name}`
      });
    }

    // if (imgForEntity?.banner) {
    //   associations.push({
    //     id: imgForEntity.banner.id,
    //     imageForEntityId: imgForEntity.id,
    //     type: EntityType.BANNER,
    //     name: imgForEntity.altText || 'Untitled Banner',
    //     label: `Banner: ${imgForEntity.altText || 'Untitled'}`
    //   });
    // }
  });

  if (image?.users && Array.isArray(image?.users)) {
    image?.users.map(user =>
      associations.push({
        id: user.id,
        imageForEntityId: '',
        type: EntityType.USER,
        name: user.name || user.email,
        label: `User: ${user.name || user.email}`
      })
    );
  }

  if (image?.restaurants && Array.isArray(image?.restaurants)) {
    image?.restaurants.map(restaurant =>
      associations.push({
        id: restaurant.id,
        imageForEntityId: '',
        type: EntityType.RESTAURANT,
        name: restaurant.name,
        label: `Restaurant: ${restaurant.name}`
      })
    );
  }

  if (image?.subCategories && Array.isArray(image?.subCategories)) {
    image?.subCategories.map(subCategory =>
      associations.push({
        id: subCategory.id,
        imageForEntityId: '',
        type: EntityType.CATEGORY,
        name: subCategory.name,
        label: `Category: ${subCategory.name}`
      })
    );
  }

  return {
    ...image,
    associations,
    isOrphaned: associations.length === 0,
    usageCount: associations.length
  };
}
