import { Prisma, PrismaClient, VoucherType } from '@prisma/client';
import { TRPCError } from '@trpc/server';
import { toNumber } from '~/lib/utils/number';
import { ListPaginationResult, ViewPreset1, VoucherDetail, VoucherOption, VoucherSafe } from '~/shared';
import { VoucherInput } from '~/shared/schema/voucher.schema';
import { ListVoucherInput } from './voucher.schema';
import { VOUCHER_DETAIL_SELECT, VOUCHER_OPTION_SELECT, VOUCHER_SAFE_SELECT } from './voucher.select';

export const listVoucherService = async (
  db: PrismaClient,
  input: ListVoucherInput
): Promise<ListPaginationResult<VoucherOption | VoucherDetail | VoucherSafe>> => {
  const { page, limit, status, type, sort, view, isAll, search, applyAll } = input;
  const where: Prisma.VoucherWhereInput = {
    ...(applyAll ? { applyAll } : {}),
    type: (type?.toUpperCase() ?? undefined) as VoucherType | undefined,
    ...(status.includes('active')
      ? {
          isActive: true
        }
      : status.includes('inactive')
        ? {
            isActive: false
          }
        : status.includes('expired')
          ? {
              endDate: {
                lt: new Date()
              }
            }
          : status.includes('schedule')
            ? {
                startDate: {
                  gt: new Date()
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
              description: { contains: search, mode: 'insensitive' }
            },
            { code: { contains: search, mode: 'insensitive' } }
          ]
        }
      : {})
  };
  const [totalVouchers, totalVouchersQuery, vouchers] = await db.$transaction([
    db.voucher.count(),
    db.voucher.count({ where }),
    db.voucher.findMany({
      ...(isAll ? {} : { skip: (page - 1) * limit, take: limit }),
      where,
      select:
        view === 'detail' ? VOUCHER_DETAIL_SELECT : view === 'option' ? VOUCHER_OPTION_SELECT : VOUCHER_SAFE_SELECT,
      orderBy: sort.map(s => ({ [s.by]: s.order }))
    })
  ]);
  const totalPages = Math.ceil((totalVouchers !== totalVouchersQuery ? totalVouchersQuery : totalVouchers) / limit);

  return {
    items: vouchers,
    pagination: {
      hasNext: Boolean(totalPages > page),
      total: totalVouchers,
      totalFilter: totalVouchersQuery,
      totalPages
    }
  };
};
export const deleteVoucherService = async (db: PrismaClient, input: { id: string }) => {
  const deleted = await db.voucher.delete({
    where: { id: input.id }
  });

  return {
    metaData: {
      before: deleted
        ? {
            ...deleted,
            discountValue: toNumber(deleted.discountValue),
            maxDiscount: toNumber(deleted.maxDiscount),
            minOrderPrice: toNumber(deleted.minOrderPrice)
          }
        : {},
      after: {}
    }
  };
};

export const getVoucherById = async (db: PrismaClient, input: { id: string; view: ViewPreset1 }) => {
  const { id, view } = input;
  const voucher = await db.voucher.findUnique({
    where: {
      id
    },
    select: view === 'detail' ? VOUCHER_DETAIL_SELECT : view === 'option' ? VOUCHER_OPTION_SELECT : VOUCHER_SAFE_SELECT
  });
  if (!voucher) throw new TRPCError({ code: 'NOT_FOUND', message: 'Oops! Có vẻ như voucher không tồn tại.' });
  return voucher;
};
export const getVoucherForUserService = async (db: PrismaClient, input: { userId?: string; view: ViewPreset1 }) => {
  const { userId, view } = input;
  let users_db = null;
  if (input.userId && userId !== '') {
    users_db = await db.user.findUnique({
      where: {
        id: userId
      },
      select: { pointUser: true }
    });
  }
  const vouchers = await db.voucher.findMany({
    where: {
      isActive: true,
      startDate: {
        lte: new Date()
      },
      endDate: {
        gte: new Date()
      },
      OR: [
        { applyAll: true },
        {
          voucherForUser: {
            some: {
              userId
            }
          }
        },
        {
          pointUser: users_db?.pointUser
            ? {
                lte: users_db.pointUser
              }
            : undefined
        }
      ]
    },
    select: view === 'detail' ? VOUCHER_DETAIL_SELECT : view === 'option' ? VOUCHER_OPTION_SELECT : VOUCHER_SAFE_SELECT
  });
  return vouchers;
};
export const getVoucherForUserByUniqueService = async (
  db: PrismaClient,
  input: { key: string; totalOrderPrice: number; userId?: string }
): Promise<VoucherSafe> => {
  const { key, userId, totalOrderPrice } = input;
  const voucher = await db.voucher.findFirst({
    where: {
      isActive: true,
      startDate: {
        lte: new Date()
      },
      endDate: {
        gte: new Date()
      },
      minOrderPrice: {
        gte: totalOrderPrice
      },
      OR: [{ id: key }, { code: key }]
    },
    select: VOUCHER_SAFE_SELECT
  });
  if (!voucher) throw new TRPCError({ code: 'NOT_FOUND', message: 'Oops! Voucher không khả dụng hoặc đã hết hạn.' });

  let validValue = undefined;
  if (userId && voucher.voucherForUser.some(vfe => vfe.userId === userId && vfe.quantityForUser > 0)) {
    validValue = voucher;
  } else if (voucher.applyAll) {
    validValue = voucher;
  } else {
    throw new TRPCError({ code: 'BAD_REQUEST', message: 'Oops! Voucher đã được sử dụng hết.' });
  }

  return validValue;
};
export const upsertVoucherService = async (
  db: PrismaClient,
  input: { where: Prisma.VoucherWhereUniqueInput; data: Prisma.VoucherUpdateInput }
) => {
  try {
    const existed = await db.voucher.findFirst({
      where: input.where
    });

    if (!existed || (existed && existed?.id == input?.where?.id)) {
      const updateVoucher = await db.voucher.update({
        where: input.where,
        data: input.data
      });
      return {
        metaData: {
          before: existed
            ? {
                ...existed,
                maxDiscount: toNumber(existed.maxDiscount),
                minOrderPrice: toNumber(existed.minOrderPrice),
                discountValue: toNumber(existed.discountValue)
              }
            : {},
          after: {
            ...updateVoucher,
            maxDiscount: toNumber(updateVoucher.maxDiscount),
            minOrderPrice: toNumber(updateVoucher.minOrderPrice),
            discountValue: toNumber(updateVoucher.discountValue)
          }
        }
      };
    }

    throw new TRPCError({
      code: 'CONFLICT',
      message: 'Khuyến mãi đã tồn tại. Hãy thử lại.'
    });
  } catch (error) {
    throw new TRPCError({
      code: 'BAD_REQUEST',
      message: 'Opps! Chờ mốt chút, có gì đó đã xảy ra.'
    });
  }
};
export const updateVoucherService = async (
  db: PrismaClient,
  input: { where: Prisma.VoucherWhereUniqueInput; data: Prisma.VoucherUpdateInput }
) => {
  try {
    const existed = await db.voucher.findFirst({
      where: input.where
    });

    if (!existed || (existed && existed?.id == input?.where?.id)) {
      const updateVoucher = await db.voucher.update({
        where: input.where,
        data: input.data
      });
      return {
        metaData: {
          before: existed
            ? {
                ...existed,
                maxDiscount: toNumber(existed.maxDiscount),
                minOrderPrice: toNumber(existed.minOrderPrice),
                discountValue: toNumber(existed.discountValue)
              }
            : {},
          after: {
            ...updateVoucher,
            maxDiscount: toNumber(updateVoucher.maxDiscount),
            minOrderPrice: toNumber(updateVoucher.minOrderPrice),
            discountValue: toNumber(updateVoucher.discountValue)
          }
        }
      };
    }

    throw new TRPCError({
      code: 'CONFLICT',
      message: 'Khuyến mãi đã tồn tại. Hãy thử lại.'
    });
  } catch (error) {
    throw new TRPCError({
      code: 'BAD_REQUEST',
      message: 'Opps! Chờ mốt chút, có gì đó đã xảy ra.'
    });
  }
};

export const createVoucherService = async (db: PrismaClient, input: VoucherInput) => {
  const result = await db.voucher.create({
    data: input
  });
  return {
    metaData: {
      before: {},
      after: {
        ...result,
        maxDiscount: toNumber(result.maxDiscount),
        minOrderPrice: toNumber(result.minOrderPrice),
        discountValue: toNumber(result.discountValue)
      }
    }
  };
};

export const adminGetVoucherSummaryService = async (db: PrismaClient) => {
  const [total, active, usaged, expired] = await db.$transaction([
    db.voucher.count(),
    db.voucher.count({ where: { isActive: true } }),
    db.voucher.aggregate({
      _sum: { usedQuantity: true }
    }),
    db.voucher.count({
      where: {
        endDate: {
          lt: new Date()
        }
      }
    })
  ]);
  return {
    total,
    active,
    inactive: total - active,
    usaged: usaged._sum.usedQuantity,
    expired
  };
};
