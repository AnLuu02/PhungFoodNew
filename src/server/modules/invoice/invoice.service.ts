import { Prisma, PrismaClient } from '@prisma/client';
import { TRPCError } from '@trpc/server';
import { toNumber } from '~/lib/utils/number';
import { InvoiceInput } from '~/shared/schema/invoice.schema';

export const findInvoiceService = async (
  db: PrismaClient,
  input: { page: number; limit: number; s?: string; include?: Prisma.InvoiceInclude }
) => {
  const { page, limit, s, include } = input;

  const where: Prisma.InvoiceWhereInput = {
    OR: [
      {
        orderId: { contains: s, mode: 'insensitive' }
      },
      {
        seller: {
          name: {
            contains: s,
            mode: 'insensitive'
          }
        }
      },
      {
        invoiceNumber: { contains: s, mode: 'insensitive' }
      },

      {
        currency: { contains: s, mode: 'insensitive' }
      },
      {
        buyerTaxCode: { contains: s, mode: 'insensitive' }
      }
    ]
  };
  const [totalInvoices, totalInvoicesQuery, invoices] = await db.$transaction([
    db.invoice.count(),
    db.invoice.count({
      where
    }),
    db.invoice.findMany({
      skip: (page - 1) * limit,
      take: limit,
      where,
      orderBy: {
        createdAt: 'desc'
      },
      include: {
        ...(include ?? {}),
        seller: true,
        customer: {
          select: {
            id: true,
            name: true,
            email: true,
            address: {
              select: {
                fullAddress: true
              }
            },
            phone: true
          }
        },
        order: {
          include: {
            user: true,
            orderItems: {
              include: {
                product: {
                  include: {
                    imageForEntities: { include: { image: true } }
                  }
                }
              }
            }
          }
        }
      }
    })
  ]);
  const totalPages = Math.ceil(
    s?.trim() ? (totalInvoicesQuery == 0 ? 1 : totalInvoicesQuery / limit) : totalInvoices / limit
  );

  return {
    invoices: invoices.map(item => ({
      ...item,
      discountAmount: toNumber(item.discountAmount),
      subTotal: toNumber(item.subTotal),
      totalAmount: toNumber(item.totalAmount),
      taxAmount: toNumber(item.taxAmount),
      order: {
        ...item.order,
        discountAmount: toNumber(item.order?.discountAmount),
        finalAmount: toNumber(item.order?.finalAmount),
        originalAmount: toNumber(item.order?.originalAmount),
        taxAmount: toNumber(item.order?.taxAmount),
        shippingAmount: toNumber(item.order?.shippingAmount),
        orderItems: item.order?.orderItems.map(orItem => ({
          ...orItem,
          unitPrice: toNumber(orItem.unitPrice),
          discount: toNumber(orItem.discount),
          totalPrice: toNumber(orItem.totalPrice),
          product: {
            ...orItem.product,
            price: toNumber(orItem.product.price),
            discount: toNumber(orItem.product.discount)
          }
        }))
      }
    })),
    pagination: {
      hasNext: Boolean(totalPages > page),
      totalPages
    }
  };
};
export const deleteInvoiceService = async (db: PrismaClient, input: { id: string }) => {
  const deleted = await db.invoice.delete({
    where: { id: input.id }
  });
  return {
    metaData: {
      before: deleted
        ? {
            ...deleted,
            discountAmount: toNumber(deleted.discountAmount),
            subTotal: toNumber(deleted.subTotal),
            totalAmount: toNumber(deleted.totalAmount),
            taxAmount: toNumber(deleted.taxAmount)
          }
        : {},
      after: {}
    }
  };
};

export const getOneInvoiceService = async (
  db: PrismaClient,
  input: { key: string; include?: Prisma.InvoiceInclude }
) => {
  try {
    const { key, include } = input;

    const invoice = await db.invoice.findUnique({
      where: {
        id: key
      },
      include
    });
    if (!invoice) {
      throw new TRPCError({
        code: 'CONFLICT',
        message: 'Opps! Có vẻ như hóa đơn không tồn tại.'
      });
    }
    return {
      ...invoice,
      discountAmount: toNumber(invoice.discountAmount),
      subTotal: toNumber(invoice.subTotal),
      totalAmount: toNumber(invoice.totalAmount),
      taxAmount: toNumber(invoice.taxAmount)
    };
  } catch {
    throw new TRPCError({
      code: 'NOT_FOUND',
      message: 'Opps! Có vẻ như hóa đơn không tồn tại.'
    });
  }
};
export const getAllInvoiceService = async (db: PrismaClient, input?: { include?: Prisma.InvoiceInclude }) => {
  const invoices = await db.invoice.findMany({
    include: { ...(input?.include ?? {}), seller: true }
  });
  return invoices.map(item => ({
    ...item,
    discountAmount: toNumber(item.discountAmount),
    subTotal: toNumber(item.subTotal),
    totalAmount: toNumber(item.totalAmount),
    taxAmount: toNumber(item.taxAmount)
  }));
};

export const upsertInvoiceService = async (
  db: PrismaClient,
  input: InvoiceInput,
  where?: Prisma.InvoiceWhereUniqueInput
) => {
  const { id, ...data } = input;
  const result = await db.$transaction(async tx => {
    const oldData = id ? await tx.invoice.findUnique({ where: { id } }) : null;
    const newData = await tx.invoice.upsert({
      where: where ?? {
        id: id || ''
      },
      create: data,
      update: data
    });
    return {
      oldData: oldData
        ? {
            ...oldData,
            discountAmount: toNumber(oldData.discountAmount),
            subTotal: toNumber(oldData.subTotal),
            totalAmount: toNumber(oldData.totalAmount),
            taxAmount: toNumber(oldData.taxAmount)
          }
        : {},
      newData: newData
        ? {
            ...newData,
            discountAmount: toNumber(newData.discountAmount),
            subTotal: toNumber(newData.subTotal),
            totalAmount: toNumber(newData.totalAmount),
            taxAmount: toNumber(newData.taxAmount)
          }
        : {}
    };
  });

  return {
    metaData: {
      before: result.oldData ?? {},
      after: result.newData
    }
  };
};
