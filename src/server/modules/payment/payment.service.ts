import { Prisma, PrismaClient } from '@prisma/client';
import { TRPCError } from '@trpc/server';
import { Session } from 'next-auth';
import { ListPaginationResult, PaymentDetail, PaymentOption, PaymentSafe, UserRole } from '~/shared';
import { PaymentInput } from '~/shared/schema/payment.schema';
import { ListPaymentInput } from './payment.schema';
import { PAYMENT_DETAIL_SELECT, PAYMENT_OPTION_SELECT, PAYMENT_SAFE_SELECT } from './payment.select';

export const listPaymentService = async (
  db: PrismaClient,
  input: ListPaymentInput,
  session: Session | null
): Promise<ListPaginationResult<PaymentOption | PaymentSafe | PaymentDetail>> => {
  const { page, limit, isAll, sort, search, view } = input;

  const isManager = session ? [UserRole.ADMIN, UserRole.STAFF].includes(session.user.role) : false;

  const where: Prisma.PaymentWhereInput = search
    ? {
        ...(!isManager ? { isActive: true } : {}),
        OR: [
          {
            name: { contains: search, mode: 'insensitive' }
          },
          {
            provider: { contains: search, mode: 'insensitive' }
          }
        ]
      }
    : {};

  const [totalPayments, totalPaymentsQuery, payments] = await db.$transaction([
    db.payment.count(),
    db.payment.count({ where }),
    db.payment.findMany({
      ...(isAll ? {} : { skip: (page - 1) * limit, take: limit }),
      where,
      select:
        view === 'option' ? PAYMENT_OPTION_SELECT : view === 'detail' ? PAYMENT_DETAIL_SELECT : PAYMENT_SAFE_SELECT,
      orderBy: sort.map(s => ({
        [s.by]: s.order
      }))
    })
  ]);
  const totalPages = Math.ceil(
    search ? (totalPaymentsQuery == 0 ? 1 : totalPaymentsQuery / limit) : totalPayments / limit
  );
  return {
    items: payments,
    pagination: {
      hasNext: Boolean(totalPages > page),
      total: totalPayments,
      totalFilter: totalPaymentsQuery,
      totalPages
    }
  };
};
export const deletePaymentService = async (db: PrismaClient, id: string) => {
  const deleted = await db.payment.delete({
    where: { id }
  });

  return {
    metaData: {
      before: deleted ?? {},
      after: {}
    }
  };
};

export const getPaymentByIdService = async (db: PrismaClient, id: string) => {
  const payment = await db.payment.findUnique({
    where: {
      id
    },
    select: PAYMENT_DETAIL_SELECT
  });
  if (!payment) {
    throw new TRPCError({
      code: 'NOT_FOUND',
      message: 'Không có phương thức thanh toán phù hợp.'
    });
  }
  return payment;
};

export const upsertPaymentService = async (db: PrismaClient, input: PaymentInput) => {
  const { id, ...data } = input;
  try {
    const result = await db.$transaction(async tx => {
      const oldData = id ? await tx.payment.findUnique({ where: { id } }) : null;
      const newData = await tx.payment.upsert({
        where: { id: String(id) },
        create: data,
        update: data
      });
      return { oldData, newData };
    });
    return {
      metaData: {
        before: result.oldData ?? {},
        after: result.newData
      }
    };
  } catch {
    throw new TRPCError({
      code: 'CONFLICT',
      message: 'Nhà cũng cấp đã tồn tại.'
    });
  }
};
