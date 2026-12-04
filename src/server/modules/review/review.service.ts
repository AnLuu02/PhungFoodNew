import { Prisma, PrismaClient } from '@prisma/client';
import { TRPCError } from '@trpc/server';
import { Session } from 'next-auth';
import { delCache } from '~/lib/config/cache/with-redis-cache';
import { ListPaginationResult, ReviewDetail, ReviewOption, ReviewSafe, ViewPreset1 } from '~/shared';
import { PRODUCT_KEY } from '~/shared/constants/redis-keys';
import { ReviewInput } from '~/shared/schema/review.schema';
import { ListReviewInput } from './review.schema';
import { REVIEW_DETAIL_SELECT, REVIEW_OPTION_SELECT, REVIEW_SAFE_SELECT } from './review.select';

export const listReviewService = async (
  db: PrismaClient,
  input: ListReviewInput
): Promise<ListPaginationResult<ReviewOption | ReviewDetail | ReviewSafe>> => {
  const { page, limit, sort, isAll, search, relationId, options, view } = input;
  const filterStar = search?.includes('-star') ? +search?.split('-')?.[0]! : undefined;
  const where: Prisma.ReviewWhereInput = {
    ...(filterStar
      ? {
          AND: [
            {
              rating: {
                gte: Number(filterStar)
              }
            },
            {
              rating: {
                lt: Number(filterStar) + 1
              }
            }
          ]
        }
      : {}),
    ...(search || relationId
      ? {
          OR: [
            {
              comment: {
                contains: search,
                mode: 'insensitive'
              }
            },
            {
              user: {
                OR: [
                  {
                    name: {
                      contains: search,
                      mode: 'insensitive'
                    }
                  },
                  {
                    id: relationId
                  }
                ]
              }
            },
            {
              product: {
                OR: [
                  {
                    name: {
                      contains: search,
                      mode: 'insensitive'
                    }
                  },
                  {
                    id: relationId
                  }
                ]
              }
            }
          ]
        }
      : {})
  };
  const [totalReviews, totalReviewsQuery, reviews] = await db.$transaction([
    db.review.count(),
    db.review.count({ where }),
    db.review.findMany({
      ...(isAll ? {} : { skip: (page - 1) * limit, take: limit }),
      distinct: options?.distinct ? options.distinct : undefined,
      where,
      orderBy: sort.map(s => ({ [s.by]: s.order })),
      select: view === 'option' ? REVIEW_OPTION_SELECT : view === 'safe' ? REVIEW_SAFE_SELECT : REVIEW_DETAIL_SELECT
    })
  ]);
  const totalPages = Math.ceil(
    Object.entries(input)?.length > 2 ? (totalReviewsQuery == 0 ? 1 : totalReviewsQuery / limit) : totalReviews / limit
  );

  return {
    items: reviews,
    pagination: {
      hasNext: Boolean(totalPages > page),
      total: totalReviews,
      totalFilter: totalReviewsQuery,
      totalPages
    }
  };
};

export const deleteReviewService = async (db: PrismaClient, id: string, session?: Session | null) => {
  if (!session?.user?.id)
    throw new TRPCError({ code: 'FORBIDDEN', message: 'Oops! Bạn cần đăng nhập để thực hiện thao tác này.' });
  try {
    const deleted = await db.$transaction(async tx => {
      const deleted = await tx.review.delete({
        where: { id, userId: session?.user?.id }
      });
      const starReview = await tx.review.findMany({
        where: { productId: deleted.productId }
      });

      const averageRating = starReview.reduce((acc, review) => acc + review.rating, 0) / starReview.length || 0;

      await tx.product.update({
        where: { id: deleted.productId },
        data: {
          totalRating: {
            decrement: 1
          },
          rating: averageRating
        }
      });
      return deleted;
    });
    return {
      metaData: {
        before: deleted ?? {},
        after: {}
      }
    };
  } catch {
    throw new TRPCError({ code: 'FORBIDDEN', message: 'Oops! Đánh giá này không thuộc về bạn.' });
  }
};

export const getReviewById = async (db: PrismaClient, input: { key: string; view: ViewPreset1 }) => {
  const { key, view } = input;
  try {
    return await db.review.findFirst({
      where: {
        OR: [
          {
            id: key
          },
          {
            userId: key
          },
          {
            productId: key
          }
        ]
      },
      select: view === 'option' ? REVIEW_OPTION_SELECT : view === 'safe' ? REVIEW_SAFE_SELECT : REVIEW_DETAIL_SELECT
    });
  } catch {
    throw new TRPCError({
      code: 'BAD_REQUEST',
      message: 'Oops! Đợi chút nhé!. Có vấn đề rồi.'
    });
  }
};

export const upsertReviewService = async (db: PrismaClient, input: ReviewInput) => {
  const { id, ...data } = input;
  const result = await db.$transaction(async tx => {
    const oldData = id ? await tx.review.findUnique({ where: { id } }) : null;
    const newData = await db.review.upsert({
      where: { id: id || '' },
      create: data,
      update: data
    });
    return { oldData, newData };
  });

  const starReview = await db.review.findMany({
    where: { productId: input.productId }
  });

  const averageRating = starReview.reduce((acc, review) => acc + review.rating, 0) / starReview.length;

  await Promise.all([
    db.product.update({
      where: { id: input.productId },
      data: {
        rating: averageRating,
        totalRating: starReview.length
      }
    }),
    delCache(PRODUCT_KEY.detail(data.productId))
  ]);

  return {
    metaData: {
      before: result.oldData ?? {},
      after: result.newData ?? {}
    }
  };
};
