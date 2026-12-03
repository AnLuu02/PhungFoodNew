import { Prisma, PrismaClient } from '@prisma/client';
import { TRPCError } from '@trpc/server';
import { toNumber } from '~/lib/utils/number';
import { FavouriteFoodDetail, FavouriteFoodOption, FavouriteFoodSafe, ListPaginationResult } from '~/shared';
import { FavouriteFoodSearchParam } from './favourite-food.schema';
import {
  FAVOURITE_FOOD_DETAIL_SELECT,
  FAVOURITE_FOOD_OPTION_SELECT,
  FAVOURITE_FOOD_SAFE_SELECT
} from './favourite-food.select';

export const toggleFavouriteFoodService = async (db: PrismaClient, input: { productId: string; userId: string }) => {
  const { userId, productId } = input;
  const favourite_food = await db.$transaction(async tx => {
    const existed = await tx.favouriteFood.findUnique({
      where: {
        userId_productId: {
          userId,
          productId
        }
      }
    });
    return existed
      ? await tx.favouriteFood.delete({
          where: {
            userId_productId: {
              userId,
              productId
            }
          }
        })
      : await tx.favouriteFood.create({
          data: {
            productId,
            userId
          }
        });
  });
  return {
    metaData: {
      before: {},
      after: favourite_food
    }
  };
};
export const syncFavouriteFoodService = async (db: PrismaClient, input: { productIds: string[]; userId: string }) => {
  const favourite_foods = await db.favouriteFood.createMany({
    data: input.productIds.map(productId => ({
      productId: productId,
      userId: input.userId
    })),
    skipDuplicates: true
  });
  return {
    metaData: {
      before: {},
      after: favourite_foods
    }
  };
};
export const createFavouriteFoodService = async (db: PrismaClient, input: { productId: string; userId: string }) => {
  const favourite_food = await db.favouriteFood.create({
    data: {
      productId: input.productId,
      userId: input.userId
    }
  });
  return {
    metaData: {
      before: {},
      after: favourite_food
    }
  };
};
export const deleteFavouriteFoodService = async (db: PrismaClient, input: { productId: string; userId: string }) => {
  const { userId, productId } = input;
  const favourite_food = await db.favouriteFood.delete({
    where: {
      userId_productId: {
        userId,
        productId
      }
    }
  });

  return {
    metaData: {
      before: favourite_food ?? {},
      after: {}
    }
  };
};

export const getFilterFavouriteFoodService = async (db: PrismaClient, input: { s?: string; keys: string[] }) => {
  const searchQuery = input.s?.trim();
  const keys = input?.keys;
  const favourite_foods = await db.favouriteFood.findMany({
    where: {
      OR: [
        {
          productId: {
            in: keys
          }
        },
        {
          userId: {
            in: keys
          }
        }
      ],
      ...(searchQuery
        ? {
            OR: [
              { id: searchQuery },
              {
                product: {
                  OR: [
                    {
                      tag: searchQuery
                    },
                    {
                      name: searchQuery
                    }
                  ]
                }
              },
              {
                user: {
                  OR: [
                    {
                      email: searchQuery
                    },
                    {
                      name: searchQuery
                    }
                  ]
                }
              }
            ]
          }
        : {})
    },
    include: {
      product: {
        include: {
          favouriteFoods: true,
          review: true,
          imageForEntities: { include: { image: true } },
          subCategory: true
        }
      },
      user: {
        select: {
          id: true,
          name: true,
          email: true,
          avatarImage: true
        }
      }
    }
  });

  return favourite_foods.map(ff => ({
    ...ff,
    product: {
      ...ff.product,
      price: toNumber(ff.product.price),
      discount: toNumber(ff.product.discount)
    }
  }));
};

export const listFavouriteFoodService = async (
  db: PrismaClient,
  input: FavouriteFoodSearchParam & { keys: string[] }
): Promise<ListPaginationResult<FavouriteFoodDetail | FavouriteFoodSafe | FavouriteFoodOption>> => {
  const { limit, page, sortBy, sortOrder, view, isAll, search, keys } = input;

  const where: Prisma.FavouriteFoodWhereInput = {
    OR: [
      {
        productId: {
          in: keys
        }
      },
      {
        userId: {
          in: keys
        }
      }
    ],
    ...(search
      ? {
          OR: [
            { id: search },
            {
              product: {
                OR: [
                  {
                    tag: search
                  },
                  {
                    name: search
                  }
                ]
              }
            },
            {
              user: {
                OR: [
                  {
                    email: search
                  },
                  {
                    name: search
                  }
                ]
              }
            }
          ]
        }
      : {})
  };
  const [total, totalQuery, favourite_foods] = await db.$transaction([
    db.favouriteFood.count(),
    db.favouriteFood.count({ where }),
    db.favouriteFood.findMany({
      ...(isAll ? {} : { skip: (page - 1) * limit, take: limit }),
      where,
      orderBy: {
        createdAt: 'desc'
      },
      select:
        view === 'detail'
          ? FAVOURITE_FOOD_DETAIL_SELECT
          : view === 'option'
            ? FAVOURITE_FOOD_OPTION_SELECT
            : FAVOURITE_FOOD_SAFE_SELECT
    })
  ]);

  const totalPages = Math.ceil((search ? totalQuery : total) / limit);

  return {
    items: favourite_foods,
    pagination: {
      hasNext: Boolean(totalPages > page),
      total,
      totalPages,
      totalFilter: totalQuery
    }
  };
};

export const getProductOwnerService = async (db: PrismaClient, input: { userId: string; productId: string }) => {
  const { userId, productId } = input;
  const favouriteFood = await db.favouriteFood.findUnique({
    where: {
      userId_productId: {
        userId,
        productId
      }
    },
    include: {
      product: {
        include: {
          imageForEntities: { include: { image: true } },
          subCategory: {
            include: { category: true }
          }
        }
      },
      user: {
        select: {
          id: true,
          name: true,
          email: true,
          avatarImage: true
        }
      }
    }
  });

  if (!favouriteFood)
    throw new TRPCError({
      code: 'NOT_FOUND',
      message: 'Opps! Có vẻ như bạn chưa thêm sản phẩm này vào mục yêu thích./'
    });

  return {
    ...favouriteFood,
    product: {
      ...favouriteFood.product,
      price: toNumber(favouriteFood.product.price),
      discount: toNumber(favouriteFood.product.discount)
    }
  };
};

export const getFilterFavouriteFoodIdsService = async (db: PrismaClient, input: { s?: string; keys?: string[] }) => {
  const searchQuery = input.s?.trim();
  const keys = input?.keys;
  const favourite_foods = await db.favouriteFood.findMany({
    where: {
      ...(keys && keys.length > 0
        ? {
            OR: [
              {
                productId: {
                  in: keys
                }
              },
              {
                userId: {
                  in: keys
                }
              }
            ]
          }
        : {}),
      ...(searchQuery
        ? {
            OR: [
              { id: searchQuery },
              {
                product: {
                  OR: [
                    {
                      tag: searchQuery
                    },
                    {
                      name: searchQuery
                    }
                  ]
                }
              },
              {
                user: {
                  OR: [
                    {
                      email: searchQuery
                    },
                    {
                      name: searchQuery
                    }
                  ]
                }
              }
            ]
          }
        : {})
    },
    select: {
      productId: true,
      userId: true
    }
  });

  return favourite_foods;
};
