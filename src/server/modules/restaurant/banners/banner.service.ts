import { EntityType, ImageType, Prisma, PrismaClient } from '@prisma/client';
import { TRPCError } from '@trpc/server';
import { Session } from 'next-auth';
import { ListPaginationResult, ViewPreset } from '~/shared';
import { UserRole } from '~/shared/constants/user.constants';
import { ImageInfoServerInput, StatusImageAction } from '~/shared/schema/image.info.schema';
import { BannerReqCloudinary } from '~/shared/schema/restaurant.banner.schema';
import { ListBannerInput } from './banner.schema';
import { BANNER_DETAIL_SELECT, BANNER_OPTION_SELECT, BANNER_SAFE_SELECT } from './banner.select';
import { BannerDetail, BannerOption, BannerSafe } from './banner.types';

export const upsertBannerService = async (db: PrismaClient, input: BannerReqCloudinary) => {
  const { id, imageForEntities, restaurantId, ...data } = input;
  const imagesInput = imageForEntities || [];
  const { newImages, deleteImages } = imagesInput.reduce(
    (acc: { newImages: ImageInfoServerInput[]; deleteImages: ImageInfoServerInput[] }, item: ImageInfoServerInput) => {
      item?.status === StatusImageAction.NEW && acc.newImages?.push(item);
      item?.status === StatusImageAction.DELETED && acc.deleteImages?.push(item);
      return acc;
    },
    { newImages: [], deleteImages: [] }
  );
  const banner = await db.banner.upsert({
    where: {
      id: id || 'Banner_Default_Upsert_Id'
    },
    create: {
      ...data,
      restaurant: restaurantId
        ? {
            connect: {
              id: restaurantId
            }
          }
        : undefined,
      imageForEntities: newImages?.length
        ? {
            create: newImages.map(({ status, ...item }: any, index: number) => ({
              id: undefined,
              entityType: EntityType.BANNER,
              altText: item?.altText || 'Ảnh banner nhà hàng',
              type: item?.type || ImageType.THUMBNAIL,
              image: {
                connectOrCreate: {
                  where: {
                    publicId: item?.image?.publicId
                  },
                  create: {
                    ...(item?.image ?? {}),
                    url: item?.image?.url || '',
                    altText: item?.image?.altText || 'Ảnh banner ' + index,
                    type: item?.image?.type || ImageType.THUMBNAIL
                  }
                }
              }
            }))
          }
        : undefined
    },
    update: {
      ...data,
      restaurant: restaurantId
        ? {
            connect: {
              id: restaurantId
            }
          }
        : undefined,
      imageForEntities: {
        ...(newImages?.length
          ? {
              upsert: newImages.map(({ status, ...item }: any) => ({
                where: {
                  id: item?.id || 'default_id'
                },
                create: {
                  entityType: EntityType.BANNER,
                  altText: item?.altText || 'Ảnh banner nhà hàng',
                  type: item?.type || ImageType.THUMBNAIL,
                  image: {
                    connectOrCreate: {
                      where: {
                        publicId: item?.image?.publicId
                      },
                      create: {
                        ...(item?.image ?? {}),
                        url: item?.image?.url || '',
                        altText: item?.image?.altText || 'Ảnh banner nhà hàng',
                        type: item?.image?.type || ImageType.THUMBNAIL
                      }
                    }
                  }
                },
                update: {
                  entityType: EntityType.BANNER,
                  altText: item?.altText || 'Ảnh banner nhà hàng',
                  type: item?.type || ImageType.THUMBNAIL,
                  image: {
                    connectOrCreate: {
                      where: {
                        publicId: item?.image?.publicId
                      },
                      create: {
                        ...(item?.image ?? {}),
                        url: item?.image?.url || '',
                        altText: item?.image?.altText || 'Ảnh banner nhà hàng',
                        type: item?.image?.type || ImageType.THUMBNAIL
                      }
                    }
                  }
                }
              }))
            }
          : {}),
        delete: deleteImages ? deleteImages?.map(item => ({ id: item?.id })) : undefined
      }
    },
    include: {
      imageForEntities: { include: { image: true } }
    }
  });

  if (banner?.id && !banner?.imageForEntities?.length) {
    await db.banner.delete({
      where: {
        id: banner?.id || ''
      }
    });
  }

  return {
    metaData: {
      before: {},
      after: banner ?? {}
    }
  };
};

export const getDefaultBannerService = async (
  db: PrismaClient,
  session: Session | null,
  input: { view: ViewPreset }
) => {
  const { view } = input;
  const isManagers =
    session &&
    (session?.user.role !== UserRole.CUSTOMER ||
      ['update:banner', 'create:banner'].includes(session?.user.permissions));

  return await db.banner.findFirst({
    where: {
      ...(!isManagers ? { isActive: true } : {})
    },
    select: view === 'detail' ? BANNER_DETAIL_SELECT : view === 'option' ? BANNER_OPTION_SELECT : BANNER_SAFE_SELECT
  });
};

export const setDefaultBannerService = async (db: PrismaClient, input: { id: string }) => {
  try {
    return await db.$transaction(async tx => {
      await tx.banner.updateMany({
        where: { isActive: true },
        data: { isActive: false }
      });
      return await tx.banner.update({
        where: { id: input.id, isActive: false },
        data: { isActive: true }
      });
    });
  } catch (error) {
    throw new TRPCError({
      code: 'BAD_REQUEST',
      message: 'Đã có lỗi xảy ra.'
    });
  }
};
export const deleteBannerService = async (db: PrismaClient, id: string) => {
  try {
    let deleted = await db.banner.delete({
      where: { id }
    });
    return {
      metaData: {
        before: deleted ?? {},
        after: {}
      }
    };
  } catch (error) {
    throw new TRPCError({
      code: 'BAD_REQUEST',
      message: 'Đã có lỗi xảy ra.'
    });
  }
};

export const listBannerService = async (
  db: PrismaClient,
  input: ListBannerInput
): Promise<ListPaginationResult<BannerOption | BannerSafe | BannerDetail>> => {
  const { limit, page, sort, view, isAll, search } = input;

  const where: Prisma.BannerWhereInput = { ...(search ? {} : {}) };

  const [totalBanners, totalBannerQuery, banners] = await db.$transaction([
    db.banner.count(),
    db.banner.count({
      where
    }),
    db.banner.findMany({
      ...(isAll ? {} : { skip: (page - 1) * limit, take: limit }),
      where,
      select: view === 'detail' ? BANNER_DETAIL_SELECT : view === 'option' ? BANNER_OPTION_SELECT : BANNER_SAFE_SELECT,
      orderBy: sort.map(s => ({ [s.by]: s.order }))
    })
  ]);
  const totalPages = Math.ceil(
    Object.entries(input).length > 2 ? (totalBannerQuery == 0 ? 1 : totalBannerQuery / limit) : totalBanners / limit
  );

  return {
    items: banners,
    pagination: {
      total: totalBanners,
      totalFilter: totalBannerQuery,
      totalPages,
      hasNext: Boolean(totalPages > page)
    }
  };
};
