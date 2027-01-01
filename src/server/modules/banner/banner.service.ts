import { ImageType, Prisma, PrismaClient } from '@prisma/client';
import { TRPCError } from '@trpc/server';
import {
  BannerSectionInput,
  BannerSectionItemInput,
  BannerSectionType,
  ListPaginationResult,
  StatusImageAction,
  ViewPreset
} from '~/shared';
import { ListBannerInput } from './banner.schema';
import {
  BANNER_SECTION_DETAIL_SELECT,
  BANNER_SECTION_OPTION_SELECT,
  BANNER_SECTION_SAFE_SELECT
} from './banner.select';
import { BannerSectionDetail, BannerSectionOption, BannerSectionSafe } from './banner.types';

export const upsertBannerService = async (db: PrismaClient, input: BannerSectionInput) => {
  const { id, items, restaurantId, ...data } = input;
  const bannerSectionItems = items || [];
  const { newBannerSectionItems, deleteBannerSectiomItems } = bannerSectionItems.reduce(
    (
      acc: { newBannerSectionItems: BannerSectionItemInput[]; deleteBannerSectiomItems: BannerSectionItemInput[] },
      item: BannerSectionItemInput
    ) => {
      item?.thumbnail.status === StatusImageAction.NEW && acc.newBannerSectionItems?.push(item);
      item?.thumbnail.status === StatusImageAction.DELETED && acc.deleteBannerSectiomItems?.push(item);
      return acc;
    },
    { newBannerSectionItems: [], deleteBannerSectiomItems: [] }
  );
  let banner = await db.bannerSection.upsert({
    where: {
      id: String(id)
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
      items: newBannerSectionItems?.length
        ? {
            create: newBannerSectionItems.map(({ thumbnail: { status, ...restImage }, ...item }, index: number) => ({
              ...item,
              thumbnail: {
                connectOrCreate: {
                  where: {
                    publicId: restImage?.publicId
                  },
                  create: {
                    ...restImage,
                    altText: item?.altText || 'Ảnh banner ' + index,
                    type: restImage?.type || ImageType.THUMBNAIL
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
      items: {
        ...(newBannerSectionItems?.length
          ? {
              upsert: newBannerSectionItems.map(({ thumbnail: { status, ...restImage }, ...item }, index) => ({
                where: {
                  id: String(item?.id)
                },
                create: {
                  ...item,
                  thumbnail: {
                    connectOrCreate: {
                      where: {
                        publicId: restImage?.publicId
                      },
                      create: {
                        ...restImage,
                        altText: item?.altText || 'Ảnh banner ' + index,
                        type: restImage?.type || ImageType.THUMBNAIL
                      }
                    }
                  }
                },
                update: {
                  ...item,
                  thumbnail: {
                    connectOrCreate: {
                      where: {
                        publicId: restImage?.publicId
                      },
                      create: {
                        ...restImage,
                        altText: item?.altText || 'Ảnh banner ' + index,
                        type: restImage?.type || ImageType.THUMBNAIL
                      }
                    }
                  }
                }
              }))
            }
          : {}),
        delete: deleteBannerSectiomItems ? deleteBannerSectiomItems?.map(item => ({ id: item?.id })) : undefined
      }
    },
    include: {
      items: { include: { thumbnail: true } }
    }
  });

  if (banner?.id && !banner?.items?.length) {
    await db.bannerSection.delete({
      where: {
        id: banner?.id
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

export const setStatusBannerService = async (db: PrismaClient, input: { id: string; isActive: boolean }) => {
  const { id, isActive } = input;
  try {
    return await db.bannerSection.update({
      where: { id },
      data: { isActive }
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
    let deleted = await db.bannerSection.delete({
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
): Promise<
  ListPaginationResult<BannerSectionOption | BannerSectionSafe | BannerSectionDetail> & { view: ViewPreset }
> => {
  const { limit, page, sort, view, isAll, search, isActive } = input;

  const where: Prisma.BannerSectionWhereInput = { ...(isActive ? { isActive } : {}), ...(search ? {} : {}) };

  const [totalBanners, totalBannerQuery, banners] = await db.$transaction([
    db.bannerSection.count(),
    db.bannerSection.count({
      where
    }),
    db.bannerSection.findMany({
      ...(isAll ? {} : { skip: (page - 1) * limit, take: limit }),
      where,
      select:
        view === 'detail'
          ? BANNER_SECTION_DETAIL_SELECT
          : view === 'option'
            ? BANNER_SECTION_OPTION_SELECT
            : BANNER_SECTION_SAFE_SELECT,
      orderBy: sort.map(s => ({ [s.by]: s.order }))
    })
  ]);
  const totalPages = Math.ceil(
    Object.entries(input).length > 2 ? (totalBannerQuery == 0 ? 1 : totalBannerQuery / limit) : totalBanners / limit
  );

  return {
    items: banners,
    view,
    pagination: {
      total: totalBanners,
      totalFilter: totalBannerQuery,
      totalPages,
      hasNext: Boolean(totalPages > page)
    }
  };
};

export const getBannerByIdService = async (
  db: PrismaClient,
  input: { id: string; type?: BannerSectionType; view: ViewPreset }
): Promise<BannerSectionOption | BannerSectionSafe | BannerSectionDetail> => {
  const { id, type, view } = input;

  return await db.bannerSection.findFirstOrThrow({
    where: { id, ...(type ? { type } : {}) },
    select:
      view === 'detail'
        ? BANNER_SECTION_DETAIL_SELECT
        : view === 'option'
          ? BANNER_SECTION_OPTION_SELECT
          : BANNER_SECTION_SAFE_SELECT
  });
};
