import { Prisma } from '@prisma/client';

export const ORDER_OPTION_SELECT = {
  id: true,
  status: true,
  originalAmount: true,
  finalAmount: true,
  createdAt: true
} satisfies Prisma.OrderSelect;

export const ORDER_SAFE_SELECT = {
  ...ORDER_OPTION_SELECT,
  discountAmount: true,
  shippingAmount: true,
  taxAmount: true,
  transactionId: true,
  transDate: true,
  user: {
    select: {
      id: true,
      name: true,
      email: true,
      phone: true
    }
  },
  payment: {
    select: {
      id: true,
      provider: true,
      name: true
    }
  },
  delivery: {
    select: {
      id: true,
      name: true,
      phone: true,
      address: true
    }
  },
  orderItems: {
    select: {
      id: true,
      productId: true,
      productName: true,
      productImage: true,
      unitPrice: true,
      discount: true,
      totalPrice: true,
      quantity: true,
      note: true
    }
  },
  updatedAt: true,
  _count: {
    select: {
      orderItems: true,
      voucherUsages: true
    }
  }
} satisfies Prisma.OrderSelect;

export const ORDER_DETAIL_SELECT = {
  ...ORDER_SAFE_SELECT,
  delivery: {
    select: {
      id: true,
      name: true,
      email: true,
      phone: true,
      note: true,
      address: {
        select: {
          id: true,
          type: true,
          province: true,
          district: true,
          ward: true,
          detail: true,
          fullAddress: true,
          postalCode: true
        }
      }
    }
  },
  invoice: {
    select: {
      id: true,
      invoiceNumber: true,
      status: true,
      pdfUrl: true
    }
  },
  voucherUsages: {
    select: {
      id: true,
      code: true,
      discount: true,
      status: true,
      usedAt: true,
      voucher: {
        select: {
          id: true,
          name: true,
          type: true,
          maxDiscount: true,
          minOrderPrice: true,
          discountValue: true
        }
      }
    }
  },
  _count: false
} satisfies Prisma.OrderSelect;
