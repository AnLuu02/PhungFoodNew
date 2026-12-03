import { ManageTagVi } from '~/lib/utils/create-tag-vi';

import { EntityType, ImageType, Prisma, PrismaClient } from '@prisma/client';
import { TRPCError } from '@trpc/server';
import { Session } from 'next-auth';
import { toNumber } from '~/lib/utils/number';
import { ListPaginationResult, ProductDetail, ProductOption, ProductSafe, ViewPreset1 } from '~/shared';
import { UserRole } from '~/shared/constants/user.constants';
import { StatusImage } from '~/shared/schema/image.info.schema';
import { ProductFromDb } from '~/shared/schema/product.schema';
import { DirectProductSortField, ProductSearchParam } from './product.schema';
import { PRODUCT_DETAIL_SELECT, PRODUCT_OPTION_SELECT, PRODUCT_SAFE_SELECT } from './product.select';

const BASE_SELECT = {
  id: true,
  rating: true,
  totalRating: true,
  name: true,
  price: true,
  description: true,
  soldQuantity: true,
  tag: true,
  availableQuantity: true,
  discount: true,
  descriptionDetailHtml: true,
  thumbnailUrl: true,
  thumbnailAlt: true,
  subCategory: {
    select: {
      id: true,
      name: true,
      categoryId: true,
      tag: true
    }
  },
  imageForEntities: {
    select: {
      type: true,
      image: {
        select: { url: true }
      }
    }
  }
};

const buildWhereProduct = (input: ProductSearchParam, isManager?: boolean): Prisma.ProductWhereInput => {
  const { loai, rating, 'nguyen-lieu': nguyenLieu, price, status, search, excludes } = input;

  const where: Prisma.ProductWhereInput = {
    ...(isManager ? { isActive: ['active', 'inactive'].includes(status) } : { isActive: true }),
    ...(excludes && excludes.length > 0 ? { id: { notIn: excludes } } : {}),
    ...(search
      ? {
          OR: [
            {
              materials: {
                some: {
                  category: { equals: search }
                }
              }
            },
            {
              tags: {
                has: search
              }
            },
            { name: { contains: search, mode: 'insensitive' } },
            {
              subCategory: {
                OR: [
                  { tag: { equals: search } },
                  {
                    category: {
                      OR: [
                        { tag: { contains: search, mode: 'insensitive' } },
                        { name: { contains: search, mode: 'insensitive' } }
                      ]
                    }
                  }
                ]
              }
            },
            {
              region: { contains: search, mode: 'insensitive' }
            }
          ]
        }
      : {}),
    ...(input?.['loai-san-pham'] || input?.['danh-muc']
      ? {
          subCategory: {
            tag: {
              equals: input?.['loai-san-pham']
            },
            category: {
              tag: {
                equals: input?.['danh-muc']
              }
            }
          }
        }
      : {}),
    ...(loai == 'san-pham-giam-gia' ? { discount: { gt: 0 } } : {}),
    ...(loai == 'san-pham-ban-chay' ? { soldQuantity: { gt: 20 } } : {}),
    ...(loai == 'san-pham-moi' ? { updatedAt: { gte: new Date(new Date().setDate(new Date().getDate() - 7)) } } : {}),
    ...(loai == 'san-pham-hot' ? { rating: { gte: 4 } } : {}),
    ...(rating ? { rating: { gte: rating } } : {}),
    ...(nguyenLieu && nguyenLieu?.length > 0
      ? {
          materials: {
            some: {
              OR: [
                {
                  tag: {
                    in: nguyenLieu
                  }
                },
                {
                  category: {
                    in: nguyenLieu
                  }
                }
              ]
            }
          }
        }
      : {}),
    ...(price?.min || price?.max
      ? {
          price: {
            gte: price?.min ?? 0,
            lte: price?.max
          }
        }
      : undefined)
  };

  return where;
};

const buildSortProduct = (
  sortObjs?: { by: DirectProductSortField; order: 'asc' | 'desc' }[]
): Prisma.ProductOrderByWithRelationInput[] | undefined => {
  if (!sortObjs) return undefined;
  return sortObjs.map(s => ({ [s.by]: s.order })) satisfies Prisma.ProductOrderByWithRelationInput[];
};

export const listProductService = async (
  db: PrismaClient,
  input: ProductSearchParam,
  session?: Session | null
): Promise<ListPaginationResult<ProductDetail | ProductSafe | ProductOption>> => {
  const { page, limit, sort, isAll, view } = input;

  const isManager =
    [UserRole.ADMIN, UserRole.STAFF].includes(session?.user?.id) ||
    session?.user?.permissions?.includes('view:product:all');

  const where = buildWhereProduct(input, isManager);
  const orderBy = buildSortProduct(sort);

  const [totalProducts, totalProductsQuery, products] = await db.$transaction([
    db.product.count({ ...(isManager ? {} : { where: { isActive: true } }) }),
    db.product.count({
      where
    }),
    db.product.findMany({
      ...(isAll ? {} : { skip: (page - 1) * limit, take: limit }),
      where,
      select:
        view === 'detail' ? PRODUCT_DETAIL_SELECT : view === 'option' ? PRODUCT_OPTION_SELECT : PRODUCT_SAFE_SELECT,
      orderBy
    })
  ]);
  const totalPages = Math.ceil(
    Object.entries(input).length > 2
      ? totalProductsQuery == 0
        ? 1
        : totalProductsQuery / limit
      : totalProducts / limit
  );

  return {
    items: products,
    pagination: {
      total: totalProducts,
      totalFilter: totalProductsQuery,
      totalPages,
      hasNext: Boolean(totalPages > page)
    }
  };
};
export const getGroupedByCategoriesService = async (
  db: PrismaClient,
  input: { categoryIds: string[]; limit: number }
) => {
  const { categoryIds, limit } = input;

  return await Promise.all(
    categoryIds.map(async id => {
      const products = await db.product.findMany({
        where: {
          subCategory: {
            categoryId: id
          }
        },
        take: limit,
        select: BASE_SELECT
      });
      return {
        categoryId: id,
        products: products.map(p => ({ ...p, discount: toNumber(p.discount), price: toNumber(p.price) }))
      };
    })
  );
};

export const softDeleteProductService = async (db: PrismaClient, input: { id: string }) => {
  const productDeleted = await db.product.update({
    where: { id: input.id },
    data: {
      deletedAt: new Date()
    }
  });
  return {
    metaData: {
      before: productDeleted
        ? {
            ...productDeleted,
            discount: toNumber(productDeleted.discount),
            price: toNumber(productDeleted.price)
          }
        : {},
      after: {}
    }
  };
};
export const getFilterProductService = async (
  db: PrismaClient,
  input: {
    s?: string;
    keys: string[];
    excludes?: string[];
    view: ViewPreset1;
  },
  session?: Session | null
): Promise<ProductSafe[] | ProductOption[] | ProductDetail[]> => {
  const { s, excludes, view, keys } = input;
  const isManager =
    [UserRole.ADMIN, UserRole.STAFF].includes(session?.user?.id) ||
    session?.user?.permissions?.includes('view:product:all');

  const search = s?.trim();
  const products = await db.product.findMany({
    where: {
      OR: [
        {
          id: {
            in: keys
          }
        },
        {
          tag: {
            in: keys
          }
        },
        {
          subCategoryId: {
            in: keys
          }
        },
        {
          subCategory: {
            OR: [
              {
                tag: {
                  in: keys
                }
              },
              {
                categoryId: {
                  in: keys
                }
              },
              {
                category: {
                  tag: {
                    in: keys
                  }
                }
              }
            ]
          }
        }
      ],
      ...(isManager
        ? {}
        : {
            isActive: true
          }),
      ...(search
        ? {
            OR: [
              { id: search },
              { tag: search },
              {
                materials: {
                  some: {
                    category: search
                  }
                }
              },
              {
                subCategory: {
                  OR: [
                    {
                      id: search
                    },
                    {
                      tag: search
                    },

                    {
                      category: {
                        OR: [
                          {
                            tag: search
                          },
                          {
                            id: search
                          }
                        ]
                      }
                    }
                  ]
                }
              }
            ]
          }
        : {}),
      ...(excludes && excludes.length > 0
        ? {
            NOT: {
              OR: [{ id: { in: excludes } }, { tag: { in: excludes } }]
            }
          }
        : {})
    },
    select: view === 'option' ? PRODUCT_OPTION_SELECT : view === 'detail' ? PRODUCT_DETAIL_SELECT : PRODUCT_SAFE_SELECT
  });

  return products;
};

export const getProductByIdOrTagService = async (
  db: PrismaClient,
  input: {
    key: string;
    view: ViewPreset1;
  },
  session?: Session | null
): Promise<ProductDetail | ProductOption | ProductSafe> => {
  const { key, view } = input;

  const product = await db.product.findFirst({
    where: {
      OR: [{ id: key }, { tag: key }]
    },
    select: view === 'detail' ? PRODUCT_DETAIL_SELECT : view === 'option' ? PRODUCT_OPTION_SELECT : PRODUCT_SAFE_SELECT
  });

  if (!product) throw new TRPCError({ code: 'NOT_FOUND', message: 'Opps! Có vẻ như sản phẩm không tồn tại.' });

  return product;
};

export const upsertProductService = async (db: PrismaClient, input1: ProductFromDb) => {
  const { id, subCategoryId, imageForEntities, ...data } = input1;
  const existed = id
    ? await db.product.findUnique({
        where: { id },
        include: { imageForEntities: { include: { image: true } } }
      })
    : null;

  if (!id || (existed && existed.tag !== data.tag)) {
    const duplicateProduct = await db.product.findUnique({
      where: { tag_subCategoryId: { tag: data.tag, subCategoryId } }
    });

    if (duplicateProduct) {
      throw new TRPCError({ code: 'CONFLICT', message: 'Sản phẩm đã tồn tại.' });
    }
  }

  const inputImageForEntities = [...(imageForEntities || [])];
  const newImages = inputImageForEntities.filter(i => i?.status === StatusImage.NEW) || [];
  const deleteImages = inputImageForEntities.filter(i => i?.status === StatusImage.DELETED) || [];
  const upserted = await db.product.upsert({
    where: {
      id: id || ''
    },
    create: {
      ...data,
      tag: data.tag || 'san-pham',
      thumbnailUrl: '',
      subCategory: {
        connect: {
          id: subCategoryId
        }
      },
      materials: data.materials ? { connect: data.materials.map((item: any) => ({ id: item })) } : undefined,
      imageForEntities: newImages?.length
        ? {
            create: newImages.map(({ status, ...item }: any) => ({
              id: undefined,
              entityType: EntityType.PRODUCT,
              altText: `Ảnh  ${data.name}`,
              type: item?.image?.type || ImageType.THUMBNAIL,
              image: {
                connectOrCreate: {
                  where: {
                    publicId: item?.image?.publicId
                  },
                  create: {
                    ...(item?.image ?? {}),
                    url: item?.image?.url || '',
                    altText: item?.image?.altText || 'Ảnh của sản phẩm ' + (data?.name || ''),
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
      subCategory: {
        connect: {
          id: subCategoryId
        }
      },
      materials: data.materials ? { connect: data.materials.map((item: any) => ({ id: item })) } : undefined,
      imageForEntities: {
        ...(newImages?.length
          ? {
              upsert: newImages.map(({ status, ...item }: any) => ({
                where: {
                  id: item?.id || 'default_id'
                },
                create: {
                  entityType: EntityType.PRODUCT,
                  altText: `Ảnh  ${data.name}`,
                  type: item?.image?.type || ImageType.THUMBNAIL,
                  image: {
                    connectOrCreate: {
                      where: {
                        publicId: item?.image?.publicId
                      },
                      create: {
                        ...(item?.image ?? {}),
                        url: item?.image?.url || '',
                        altText: item?.image?.altText || 'Ảnh của sản phẩm ' + (data?.name || ''),
                        type: item?.image?.type || ImageType.THUMBNAIL
                      }
                    }
                  }
                },
                update: {
                  entityType: EntityType.PRODUCT,
                  altText: `Ảnh  ${data.name}`,
                  type: item?.image?.type || ImageType.THUMBNAIL,
                  image: {
                    connectOrCreate: {
                      where: {
                        publicId: item?.image?.publicId
                      },
                      create: {
                        ...(item?.image ?? {}),
                        url: item?.image?.url || '',
                        altText: item?.image?.altText || 'Ảnh của sản phẩm ' + (data?.name || ''),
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
    include: { imageForEntities: { include: { image: true } } }
  });

  if (upserted?.tag) {
    ManageTagVi('upsert', {
      oldTag: existed?.tag,
      newTag: upserted.tag,
      newName: upserted.name
    });
  }
  return {
    metaData: {
      before: existed
        ? {
            ...existed,
            price: toNumber(existed.price),
            discount: toNumber(existed.discount)
          }
        : {},
      after: {
        ...upserted,
        discount: toNumber(upserted.discount),
        price: toNumber(upserted.price)
      }
    }
  };
};

export const createProductService = async (db: PrismaClient, input1: ProductFromDb) => {
  const { id, subCategoryId, imageForEntities, ...data } = input1;
  const existed = id
    ? await db.product.findUnique({
        where: { id },
        include: { imageForEntities: { include: { image: true } } }
      })
    : null;

  if (!id || (existed && existed.tag !== data.tag)) {
    const duplicateProduct = await db.product.findUnique({
      where: { tag_subCategoryId: { tag: data.tag, subCategoryId } }
    });

    if (duplicateProduct) {
      throw new TRPCError({ code: 'CONFLICT', message: 'Sản phẩm đã tồn tại.' });
    }
  }

  const inputImageForEntities = [...(imageForEntities || [])];
  const newImages = inputImageForEntities.filter(i => i?.status === StatusImage.NEW) || [];
  const deleteImages = inputImageForEntities.filter(i => i?.status === StatusImage.DELETED) || [];
  const upserted = await db.product.upsert({
    where: {
      id: id || ''
    },
    create: {
      ...data,
      tag: data.tag || 'san-pham',
      thumbnailUrl: '',
      subCategory: {
        connect: {
          id: subCategoryId
        }
      },
      materials: data.materials ? { connect: data.materials.map((item: any) => ({ id: item })) } : undefined,
      imageForEntities: newImages?.length
        ? {
            create: newImages.map(({ status, ...item }: any) => ({
              id: undefined,
              entityType: EntityType.PRODUCT,
              altText: `Ảnh  ${data.name}`,
              type: item?.image?.type || ImageType.THUMBNAIL,
              image: {
                connectOrCreate: {
                  where: {
                    publicId: item?.image?.publicId
                  },
                  create: {
                    ...(item?.image ?? {}),
                    url: item?.image?.url || '',
                    altText: item?.image?.altText || 'Ảnh của sản phẩm ' + (data?.name || ''),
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
      subCategory: {
        connect: {
          id: subCategoryId
        }
      },
      materials: data.materials ? { connect: data.materials.map((item: any) => ({ id: item })) } : undefined,
      imageForEntities: {
        ...(newImages?.length
          ? {
              upsert: newImages.map(({ status, ...item }: any) => ({
                where: {
                  id: item?.id || 'default_id'
                },
                create: {
                  entityType: EntityType.PRODUCT,
                  altText: `Ảnh  ${data.name}`,
                  type: item?.image?.type || ImageType.THUMBNAIL,
                  image: {
                    connectOrCreate: {
                      where: {
                        publicId: item?.image?.publicId
                      },
                      create: {
                        ...(item?.image ?? {}),
                        url: item?.image?.url || '',
                        altText: item?.image?.altText || 'Ảnh của sản phẩm ' + (data?.name || ''),
                        type: item?.image?.type || ImageType.THUMBNAIL
                      }
                    }
                  }
                },
                update: {
                  entityType: EntityType.PRODUCT,
                  altText: `Ảnh  ${data.name}`,
                  type: item?.image?.type || ImageType.THUMBNAIL,
                  image: {
                    connectOrCreate: {
                      where: {
                        publicId: item?.image?.publicId
                      },
                      create: {
                        ...(item?.image ?? {}),
                        url: item?.image?.url || '',
                        altText: item?.image?.altText || 'Ảnh của sản phẩm ' + (data?.name || ''),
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
    include: { imageForEntities: { include: { image: true } } }
  });

  if (upserted?.tag) {
    ManageTagVi('upsert', {
      oldTag: existed?.tag,
      newTag: upserted.tag,
      newName: upserted.name
    });
  }
  return {
    metaData: {
      before: existed
        ? {
            ...existed,
            price: toNumber(existed.price),
            discount: toNumber(existed.discount)
          }
        : {},
      after: {
        ...upserted,
        discount: toNumber(upserted.discount),
        price: toNumber(upserted.price)
      }
    }
  };
};

export const listInfiniteProductService = async (
  db: PrismaClient,
  input: ProductSearchParam & { cursor?: string },
  session?: Session | null
): Promise<{ items: ProductSafe[] | ProductDetail[] | ProductOption[]; nextCursor: string | number | undefined }> => {
  const { limit, sort, view } = input;

  const isManager =
    [UserRole.ADMIN, UserRole.STAFF].includes(session?.user?.id) ||
    session?.user?.permissions?.includes('view:product:all');

  const where = buildWhereProduct(input, isManager);
  const orderBy = buildSortProduct(sort);
  const { cursor } = input;
  const items = await db.product.findMany({
    take: limit + 1,
    where,
    cursor: cursor ? { id: cursor } : undefined,
    select: view === 'detail' ? PRODUCT_DETAIL_SELECT : view === 'option' ? PRODUCT_OPTION_SELECT : PRODUCT_SAFE_SELECT,
    orderBy
  });
  let nextCursor: typeof cursor | undefined = undefined;
  if (items.length > limit) {
    const nextItem = items.pop();
    nextCursor = nextItem!.id;
  }

  return {
    items,
    nextCursor
  };
};
