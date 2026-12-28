import { ImageType, Prisma, PrismaClient } from '@prisma/client';
import { TRPCError } from '@trpc/server';
import {
  BannerSectionInput,
  BannerSectionItemInput,
  ListPaginationResult,
  SectionType,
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
  const imagesInput = items || [];
  const { newImages, deleteImages } = imagesInput.reduce(
    (
      acc: { newImages: BannerSectionItemInput[]; deleteImages: BannerSectionItemInput[] },
      item: BannerSectionItemInput
    ) => {
      item?.thumbnail.status === StatusImageAction.NEW && acc.newImages?.push(item);
      item?.thumbnail.status === StatusImageAction.DELETED && acc.deleteImages?.push(item);
      return acc;
    },
    { newImages: [], deleteImages: [] }
  );
  const banner = await db.bannerSection.upsert({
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
      items: newImages?.length
        ? {
            create: newImages.map(({ thumbnail: { status, ...restImage }, ...item }, index: number) => ({
              ...restImage,
              image: {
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
        ...(newImages?.length
          ? {
              upsert: newImages.map(({ thumbnail: { status, ...restImage }, ...item }, index) => ({
                where: {
                  id: String(item?.id)
                },
                create: {
                  ...restImage,
                  image: {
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
                  ...restImage,
                  image: {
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
        delete: deleteImages ? deleteImages?.map(item => ({ id: item?.id })) : undefined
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

export const setActiveBannerService = async (db: PrismaClient, input: { id: string }) => {
  try {
    return await db.$transaction(async tx => {
      await tx.bannerSection.updateMany({
        where: { isActive: true },
        data: { isActive: false }
      });
      return await tx.bannerSection.update({
        where: { id: input.id, isActive: false, items: { some: {} } },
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
): Promise<ListPaginationResult<BannerSectionOption | BannerSectionSafe | BannerSectionDetail>> => {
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
  input: { id: string; type?: SectionType; view: ViewPreset }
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
