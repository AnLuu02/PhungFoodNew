import { Prisma, PrismaClient } from '@prisma/client';
import { TRPCError } from '@trpc/server';
import { Session } from 'next-auth';
import { delCache } from '~/lib/config/cache/with-redis-cache';
import { ManageTagVi } from '~/lib/utils/create-tag-vi';
import { CategoryDetail, CategorySafe, ListPaginationResult, UserRole } from '~/shared';
import { CATEGORY_KEY } from '~/shared/constants/redis-keys';
import { CategoryInput } from '~/shared/schema/category.schema';
import { ListCategoryInput } from './category.schema';
import { CATEGORY_DETAIL_SELECT, CATEGORY_SAFE_SELECT } from './category.select';

export const listCategoryService = async (
  db: PrismaClient,
  input: ListCategoryInput,
  session?: Session | null
): Promise<ListPaginationResult<CategorySafe>> => {
  const { page, limit, isAll, sortBy, sortOrder, search } = input;

  const isManager = session ? [UserRole.ADMIN, UserRole.STAFF].includes(session?.user?.role) : false;

  const where: Prisma.CategoryWhereInput | undefined = search
    ? {
        ...(isManager ? {} : { isActive: true }),
        OR: [
          {
            name: { contains: search, mode: 'insensitive' }
          },
          {
            tag: { contains: search, mode: 'insensitive' }
          },
          {
            description: { contains: search, mode: 'insensitive' }
          }
        ]
      }
    : undefined;

  const [totalCategories, totalCategoriesQuery, categories] = await db.$transaction([
    db.category.count(),
    db.category.count({
      where
    }),
    db.category.findMany({
      ...(isAll ? {} : { skip: (page - 1) * limit, take: limit }),
      where,
      select: CATEGORY_SAFE_SELECT,
      orderBy: { [sortBy]: sortOrder }
    })
  ]);
  const totalPages = Math.ceil(
    Object.entries(input)?.length > 2
      ? totalCategoriesQuery == 0
        ? 1
        : totalCategoriesQuery / limit
      : totalCategories / limit
  );

  return {
    items: categories,
    pagination: {
      hasNext: Boolean(totalPages > page),
      total: totalCategories,
      totalPages
    }
  };
};

export const listCategoryDetailService = async (
  db: PrismaClient,
  input: ListCategoryInput,
  session?: Session | null
): Promise<ListPaginationResult<CategoryDetail>> => {
  const { page, limit, isAll, sortBy, sortOrder, search } = input;

  const isManager = session ? [UserRole.ADMIN, UserRole.STAFF].includes(session?.user?.role) : false;

  const where: Prisma.CategoryWhereInput | undefined = search
    ? {
        ...(isManager ? {} : { isActive: true }),
        OR: [
          {
            name: { contains: search, mode: 'insensitive' }
          },
          {
            tag: { contains: search, mode: 'insensitive' }
          },
          {
            description: { contains: search, mode: 'insensitive' }
          }
        ]
      }
    : undefined;

  const [totalCategories, totalCategoriesQuery, categories] = await db.$transaction([
    db.category.count(),
    db.category.count({
      where
    }),
    db.category.findMany({
      ...(isAll ? {} : { skip: (page - 1) * limit, take: limit }),
      where,
      select: CATEGORY_DETAIL_SELECT,
      orderBy: { [sortBy]: sortOrder }
    })
  ]);
  const totalPages = Math.ceil(
    Object.entries(input)?.length > 2
      ? totalCategoriesQuery == 0
        ? 1
        : totalCategoriesQuery / limit
      : totalCategories / limit
  );

  return {
    items: categories,
    pagination: {
      hasNext: Boolean(totalPages > page),
      total: totalCategories,
      totalPages
    }
  };
};

export const deleteCategoryService = async (db: PrismaClient, id: string) => {
  const category = await db.category.delete({
    where: { id }
  });

  if (!category) {
    throw new TRPCError({
      code: 'BAD_REQUEST',
      message: 'Đã có lỗi xảy ra. Hãy thử lại sau.'
    });
  }

  ManageTagVi('delete', { oldTag: category.tag });
  await Promise.all([delCache(CATEGORY_KEY.listDetail)]);
  return {
    metaData: {
      before: category ?? {},
      after: {}
    }
  };
};

export const getByIdOrTag = async (db: PrismaClient, key: string): Promise<CategorySafe> => {
  const category = await db.category.findFirst({
    where: {
      OR: [{ id: key }, { tag: key }]
    },
    select: CATEGORY_SAFE_SELECT
  });
  if (!category) throw new TRPCError({ code: 'NOT_FOUND', message: 'Oops! Có vẻ như danh mục không tồn tại.' });
  return category;
};

export const upsertCategoryService = async (db: PrismaClient, input: CategoryInput) => {
  const { id, ...data } = input;
  const [existed, existedTag] = await db.$transaction([
    db.category.findUnique({ where: { id: input.id || '' } }),
    db.category.findUnique({ where: { tag: input.tag || '' } })
  ]);
  if (existedTag && existedTag.id !== id) {
    throw new TRPCError({
      code: 'CONFLICT',
      message: 'Tên định danh (tag) này đã tồn tại.'
    });
  }
  const upserted = await db.category.upsert({
    where: {
      id: id || 'DEFAULT_ID'
    },
    create: data,
    update: data
  });

  ManageTagVi('upsert', {
    oldTag: existed?.tag,
    newTag: upserted.tag,
    newName: upserted.name
  });
  await Promise.all([delCache(CATEGORY_KEY.listDetail)]);
  return {
    metaData: {
      before: existed ?? {},
      after: upserted
    }
  };
};

export const createManyCategoryService = async (db: PrismaClient, input: { data: CategoryInput[] }) => {
  const existingTags = await db.category.findMany({
    where: {
      tag: { in: input.data.map(item => item.tag) }
    },
    select: { tag: true }
  });

  const existingTagSet = new Set(existingTags.map(item => item.tag));
  const newData = input.data.filter(item => !existingTagSet.has(item.tag));

  if (newData.length === 0) {
    throw new TRPCError({ code: 'CONFLICT', message: 'Tất cả danh mục đều đã tồn tại.' });
  }

  await db.category.createMany({
    data: newData
  });

  if (newData?.length > 0) {
    for (const category of newData) {
      await ManageTagVi('upsert', { oldTag: undefined, newTag: category.tag, newName: category.name });
    }
  }

  return newData;
};

export const adminGetCategorySummaryService = async (db: PrismaClient) => {
  const [total, totalSub, active, activeSub, byCategory] = await db.$transaction([
    db.category.count(),
    db.subCategory.count(),
    db.category.count({ where: { isActive: true } }),
    db.subCategory.count({ where: { isActive: true } }),
    db.category.findMany({
      where: {
        isActive: true
      },
      select: {
        name: true,
        _count: {
          select: {
            subCategory: {
              where: { isActive: true }
            }
          }
        }
      }
    })
  ]);

  return {
    total,
    totalSub,
    active,
    activeSub,
    inactive: total - active,
    inactiveSub: totalSub - activeSub,
    byCategory: byCategory.map(b => ({ [b.name]: b._count.subCategory }))
  };
};
