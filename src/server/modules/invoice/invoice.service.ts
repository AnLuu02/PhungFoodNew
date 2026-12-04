import { Prisma, PrismaClient } from '@prisma/client';
import { TRPCError } from '@trpc/server';
import { toNumber } from '~/lib/utils/number';
import { InvoiceDetail, InvoiceOption, InvoiceSafe, ListPaginationResult, ViewPreset1 } from '~/shared';
import { InvoiceInput } from '~/shared/schema/invoice.schema';
import { ListInvoiceInput } from './invoice.schema';
import { INVOICE_DETAIL_SELECT, INVOICE_OPTION_SELECT, INVOICE_SAFE_SELECT } from './invoice.select';

export const listInvoiceService = async (
  db: PrismaClient,
  input: ListInvoiceInput
): Promise<ListPaginationResult<InvoiceDetail | InvoiceSafe | InvoiceOption>> => {
  const { page, limit, sort, view, isAll, search } = input;

  const where: Prisma.InvoiceWhereInput = {
    ...(search
      ? {
          OR: [
            {
              orderId: { contains: search, mode: 'insensitive' }
            },
            {
              seller: {
                name: {
                  contains: search,
                  mode: 'insensitive'
                }
              }
            },
            {
              invoiceNumber: { contains: search, mode: 'insensitive' }
            },

            {
              currency: { contains: search, mode: 'insensitive' }
            },
            {
              buyerTaxCode: { contains: search, mode: 'insensitive' }
            }
          ]
        }
      : {})
  };
  const [totalInvoices, totalInvoicesQuery, invoices] = await db.$transaction([
    db.invoice.count(),
    db.invoice.count({ where }),
    db.invoice.findMany({
      ...(isAll ? {} : { skip: (page - 1) * limit, take: limit }),
      where,
      orderBy: sort.map(s => ({ [s.by]: s.order })),
      select:
        view === 'option' ? INVOICE_OPTION_SELECT : view === 'detail' ? INVOICE_DETAIL_SELECT : INVOICE_SAFE_SELECT
    })
  ]);
  const totalPages = Math.ceil(
    search ? (totalInvoicesQuery == 0 ? 1 : totalInvoicesQuery / limit) : totalInvoices / limit
  );

  return {
    items: invoices,
    pagination: {
      hasNext: Boolean(totalPages > page),
      total: totalInvoices,
      totalFilter: totalInvoicesQuery,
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

export const getInvoiceByKey = async (db: PrismaClient, input: { key: string; view: ViewPreset1 }) => {
  try {
    const { key, view } = input;

    const invoice = await db.invoice.findFirst({
      where: {
        OR: [
          {
            id: key
          },
          {
            invoiceNumber: key
          }
        ]
      },
      select:
        view === 'option' ? INVOICE_OPTION_SELECT : view === 'detail' ? INVOICE_DETAIL_SELECT : INVOICE_SAFE_SELECT
    });
    if (!invoice) {
      throw new TRPCError({
        code: 'CONFLICT',
        message: 'Opps! Có vẻ như hóa đơn không tồn tại.'
      });
    }
    return invoice;
  } catch {
    throw new TRPCError({
      code: 'NOT_FOUND',
      message: 'Opps! Có vẻ như hóa đơn không tồn tại.'
    });
  }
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
