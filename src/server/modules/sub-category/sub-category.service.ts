import { ImageType, Prisma, PrismaClient } from '@prisma/client';
import { TRPCError } from '@trpc/server';
import { ManageTagVi } from '~/lib/utils/create-tag-vi';
import { ListPaginationResult, SubCategoryDetail, SubCategorySafe } from '~/shared';
import { StatusImage } from '~/shared/schema/image.info.schema';
import { ImageClientInput } from '~/shared/schema/image.schema';
import { SubCategoryInput } from '~/shared/schema/subCategory.schema';
import { ListSubCategoryInput } from './sub-category.schema';
import { SUB_CATEGORY_DETAIL_SELECT, SUB_CATEGORY_SAFE_SELECT } from './sub-category.select';

export const listSafeSubCategoryService = async (
  db: PrismaClient,
  input: ListSubCategoryInput
): Promise<ListPaginationResult<SubCategorySafe>> => {
  const { page, limit, sortBy, sortOrder, isAll, search, filters } = input;
  const where: Prisma.SubCategoryWhereInput = {
    ...(filters
      ? {
          ...(filters?.status
            ? {
                isActive: filters?.status === 'active' ? true : false
              }
            : {}),
          ...(filters?.categoryKey
            ? {
                category: {
                  OR: [
                    { tag: filters?.categoryKey },
                    {
                      name: filters?.categoryKey
                    }
                  ]
                }
              }
            : {}),
          ...(search
            ? {
                OR: [
                  {
                    name: { contains: search, mode: 'insensitive' }
                  },
                  {
                    tag: { contains: search, mode: 'insensitive' }
                  },
                  {
                    description: { contains: search, mode: 'insensitive' }
                  },
                  {
                    category: {
                      OR: [
                        { tag: { contains: search, mode: 'insensitive' } },
                        {
                          name: { contains: search, mode: 'insensitive' }
                        }
                      ]
                    }
                  }
                ]
              }
            : {})
        }
      : {})
  };

  const [totalSubCategory, totalSubCategoryQuery, subCategories] = await db.$transaction([
    db.subCategory.count(),
    db.subCategory.count({
      where
    }),
    db.subCategory.findMany({
      ...(isAll ? {} : { skip: (page - 1) * limit, take: limit }),
      where,
      select: SUB_CATEGORY_SAFE_SELECT,
      orderBy: {
        [sortBy]: sortOrder
      }
    })
  ]);
  const totalPages = Math.ceil(
    filters ? (totalSubCategoryQuery == 0 ? 1 : totalSubCategoryQuery / limit) : totalSubCategory / limit
  );

  return {
    items: subCategories,
    pagination: {
      hasNext: Boolean(totalPages > page),
      total: totalSubCategory,
      totalPages
    }
  };
};

export const listDetailSubCategoryService = async (
  db: PrismaClient,
  input: ListSubCategoryInput
): Promise<ListPaginationResult<SubCategoryDetail>> => {
  const { page, limit, sortBy, sortOrder, isAll, search, filters } = input;
  const where: Prisma.SubCategoryWhereInput = {
    ...(filters
      ? {
          ...(filters?.status
            ? {
                isActive: filters?.status === 'active' ? true : false
              }
            : {}),
          ...(filters?.categoryKey
            ? {
                category: {
                  OR: [
                    { tag: filters?.categoryKey },
                    {
                      name: filters?.categoryKey
                    }
                  ]
                }
              }
            : {}),
          ...(search
            ? {
                OR: [
                  {
                    name: { contains: search, mode: 'insensitive' }
                  },
                  {
                    tag: { contains: search, mode: 'insensitive' }
                  },
                  {
                    description: { contains: search, mode: 'insensitive' }
                  },
                  {
                    category: {
                      OR: [
                        { tag: { contains: search, mode: 'insensitive' } },
                        {
                          name: { contains: search, mode: 'insensitive' }
                        }
                      ]
                    }
                  }
                ]
              }
            : {})
        }
      : {})
  };

  const [totalSubCategory, totalSubCategoryQuery, subCategories] = await db.$transaction([
    db.subCategory.count(),
    db.subCategory.count({
      where
    }),
    db.subCategory.findMany({
      ...(isAll ? {} : { skip: (page - 1) * limit, take: limit }),
      where,
      select: SUB_CATEGORY_DETAIL_SELECT,
      orderBy: {
        [sortBy]: sortOrder
      }
    })
  ]);
  const totalPages = Math.ceil(
    filters ? (totalSubCategoryQuery == 0 ? 1 : totalSubCategoryQuery / limit) : totalSubCategory / limit
  );

  return {
    items: subCategories,
    pagination: {
      hasNext: Boolean(totalPages > page),
      total: totalSubCategory,
      totalPages
    }
  };
};
export const deleteSubCategoryService = async (db: PrismaClient, id: string) => {
  const deletedSubCategory = await db.subCategory.delete({ where: { id } });
  await ManageTagVi('delete', { oldTag: deletedSubCategory.tag });
  return {
    metaData: {
      before: deletedSubCategory ?? {},
      after: {}
    }
  };
};

export const getByIdOrTagService = async (db: PrismaClient, key: string): Promise<SubCategorySafe> => {
  const subCategory = await db.subCategory.findFirst({
    where: {
      OR: [
        { id: key },
        {
          tag: key
        }
      ]
    },
    include: SUB_CATEGORY_SAFE_SELECT
  });
  if (!subCategory) throw new TRPCError({ code: 'NOT_FOUND', message: 'Oops! Có vẻ như dữ liệu không tồn tại.' });
  return subCategory;
};

export const upsertSubCategoryService = async (db: PrismaClient, input: SubCategoryInput) => {
  const { id, image, categoryId, ...data } = input;
  let imageDb: ImageClientInput | undefined, statusFromReq;
  if (image?.status) {
    const { status, ...rest } = image;
    imageDb = rest;
    statusFromReq = status;
  }
  const existed = id
    ? await db.subCategory.findUnique({
        where: { id },
        include: {
          image: true
        }
      })
    : null;
  if (!id || (existed && existed.tag !== data.tag)) {
    const duplicateTag = await db.subCategory.findUnique({
      where: { tag_categoryId: { tag: data.tag, categoryId } }
    });
    if (duplicateTag) {
      throw new TRPCError({ code: 'CONFLICT', message: 'Rất tiếc danh mục đã tồn tại.' });
    }
  }

  const upserted = await db.subCategory.upsert({
    where: { id: String(id) },
    create: {
      ...data,
      category: {
        connect: {
          id: categoryId
        }
      },
      image:
        statusFromReq === StatusImage.NEW && imageDb
          ? {
              connectOrCreate: {
                where: {
                  publicId: imageDb?.publicId
                },
                create: {
                  ...(imageDb ?? {}),
                  url: imageDb?.url || '',
                  altText: imageDb?.altText || 'Ảnh của danh mục ' + (data?.name || ''),
                  type: imageDb?.type || ImageType.THUMBNAIL
                }
              }
            }
          : undefined
    },
    update: {
      ...data,
      category: {
        connect: {
          id: categoryId
        }
      },
      image:
        statusFromReq === StatusImage.DELETED && imageDb?.id
          ? {
              disconnect: { id: imageDb.id }
            }
          : statusFromReq === StatusImage.NEW && imageDb
            ? {
                connectOrCreate: {
                  where: {
                    publicId: imageDb.publicId
                  },
                  create: {
                    ...imageDb,
                    url: imageDb?.url || '',
                    altText: imageDb?.altText || 'Ảnh của danh mục ' + (data?.name || ''),
                    type: imageDb?.type || ImageType.THUMBNAIL
                  }
                }
              }
            : undefined
    },
    include: { image: true }
  });

  if (upserted.tag) {
    ManageTagVi('upsert', {
      oldTag: existed?.tag,
      newTag: upserted.tag,
      newName: upserted.name
    });
  }
  return {
    metaData: {
      before: existed ?? {},
      after: upserted ?? {}
    }
  };
};
