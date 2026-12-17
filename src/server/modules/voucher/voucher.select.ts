import type { Prisma } from '@prisma/client';

export const VOUCHER_OPTION_SELECT = {
  id: true,
  name: true,
  code: true,
  maxDiscount: true,
  minOrderPrice: true,
  discountValue: true,
  isActive: true
} satisfies Prisma.VoucherSelect;

export const VOUCHER_SAFE_SELECT = {
  ...VOUCHER_OPTION_SELECT,
  availableQuantity: true,
  quantity: true,
  quantityForUser: true,
  usedQuantity: true,
  description: true,
  endDate: true,
  startDate: true,
  type: true,
  applyAll: true,
  pointUser: true,
  voucherForUser: {
    select: {
      id: true,
      quantityForUser: true,
      userId: true
    }
  },
  _count: {
    select: {
      voucherForUser: true,
      voucherUsages: true
    }
  },
  createdAt: true
} satisfies Prisma.VoucherSelect;

export const VOUCHER_DETAIL_SELECT = {
  ...VOUCHER_SAFE_SELECT,
  voucherForUser: {
    select: {
      id: true,
      quantityForUser: true,
      user: {
        select: {
          id: true,
          name: true,
          email: true,
          avatarImage: { select: { id: true, url: true, altText: true, publicId: true } }
        }
      }
    }
  },
  voucherUsages: {
    select: {
      id: true,
      user: {
        select: {
          id: true,
          name: true,
          email: true,
          avatarImage: { select: { id: true, url: true, altText: true, publicId: true } }
        }
      },
      order: {
        select: {
          id: true,
          originalAmount: true,
          discountAmount: true,
          finalAmount: true,
          _count: { select: { orderItems: true, voucherUsages: true } }
        }
      }
    }
  },
  updatedAt: true
} satisfies Prisma.VoucherSelect;
