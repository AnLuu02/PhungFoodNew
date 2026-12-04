import type { Prisma } from '@prisma/client';

export const INVOICE_OPTION_SELECT = {
  id: true,
  buyerEmail: true,
  buyerName: true,
  buyerPhone: true,
  invoiceNumber: true,
  taxAmount: true,
  totalAmount: true
} satisfies Prisma.InvoiceSelect;
export const INVOICE_SAFE_SELECT = {
  ...INVOICE_OPTION_SELECT,
  currency: true,
  discountAmount: true,
  subTotal: true,
  dueDate: true,
  issuedAt: true,
  paidAt: true,
  paymentMethod: true,
  status: true,
  pdfUrl: true,
  order: {
    select: {
      id: true,
      finalAmount: true,
      originalAmount: true,
      _count: {
        select: {
          orderItems: true,
          voucherUsages: true
        }
      }
    }
  },
  seller: {
    select: {
      id: true,
      name: true
    }
  },
  customer: {
    select: {
      id: true,
      name: true
    }
  },
  createdAt: true
} satisfies Prisma.InvoiceSelect;

// 2. Dùng cho trang chi tiết hóa đơn (Detail)
export const INVOICE_DETAIL_SELECT = {
  ...INVOICE_SAFE_SELECT,
  buyerPhone: true,
  buyerTaxCode: true,
  buyerAddress: true,
  note: true,
  order: {
    select: {
      id: true,
      finalAmount: true,
      originalAmount: true,
      orderItems: {
        select: {
          productId: true,
          productName: true,
          productImage: true,
          quantity: true,
          unitPrice: true,
          discount: true,
          totalPrice: true,
          note: true
        }
      },
      _count: {
        select: {
          voucherUsages: true // Không cần đếm orderItems nữa vì đã lấy mảng ở trên
        }
      }
    }
  },
  seller: {
    select: {
      id: true,
      name: true,
      email: true,
      avatarImage: {
        select: {
          id: true,
          url: true,
          altText: true
        }
      }
    }
  },
  customer: {
    select: {
      id: true,
      name: true,
      email: true,
      avatarImage: {
        select: {
          id: true,
          url: true,
          altText: true
        }
      }
    }
  },
  updatedAt: true
} satisfies Prisma.InvoiceSelect;
