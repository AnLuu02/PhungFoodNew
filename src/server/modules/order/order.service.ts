import { AddressType, OrderStatus, Prisma, PrismaClient } from '@prisma/client';
import { TRPCError } from '@trpc/server';
import dayjs from '~/lib/config/dayjs';
import { generateInvoiceNumber } from '~/lib/helpers/order/generate-invoice-number';
import { buildSortFilter, updatepointUser, updateRevenue, updateSales } from '~/lib/helpers/prisma';
import { toNumber } from '~/lib/utils/number';
import { upsertInvoiceService } from '~/server/modules/invoice/invoice.service';
import { reserveVoucherService } from '~/server/modules/voucher-usage/voucher-usage.service';
import { OrderInput } from '~/shared/schema/order.schema';

export const findOrderService = async (
  db: PrismaClient,
  input: {
    page: number;
    limit: number;
    s?: string;
    filter?: string | null;
    sort?: string[];
    period?: {
      startTime?: number;
      endTime?: number;
    };
    include?: Prisma.OrderInclude;
  }
) => {
  const { page, limit, s, filter, sort, include, period } = input;
  const searchQuery = s?.trim();
  const where: Prisma.OrderWhereInput = {
    ...(period
      ? {
          createdAt: {
            gte: dayjs(period.startTime).utc().toISOString(),
            lte: dayjs(period.endTime).utc().toISOString()
          }
        }
      : {}),
    ...(searchQuery
      ? {
          OR: [
            {
              payment: {
                OR: [
                  {
                    name: {
                      contains: searchQuery,
                      mode: 'insensitive'
                    }
                  }
                ]
              }
            },
            {
              user: {
                name: {
                  contains: searchQuery,
                  mode: 'insensitive'
                }
              }
            },
            {
              originalAmount: {
                equals: Number(searchQuery) || 0
              }
            },
            {
              discountAmount: {
                equals: Number(searchQuery) || 0
              }
            },
            {
              finalAmount: {
                equals: Number(searchQuery) || 0
              }
            },
            {
              shippingAmount: {
                equals: Number(searchQuery) || 0
              }
            }
          ]
        }
      : {}),
    ...(filter
      ? {
          status: filter
            ? {
                equals: filter?.trim() as OrderStatus
              }
            : {
                not: {
                  equals: OrderStatus.CANCELLED
                }
              }
        }
      : {})
  };
  const [totalOrders, totalOrdersQuery, orders] = await db.$transaction([
    db.order.count(),
    db.order.count({
      where,
      orderBy: sort && sort.length > 0 ? buildSortFilter(sort, ['finalAmount']) : undefined
    }),
    db.order.findMany({
      skip: (page - 1) * limit,
      take: limit,
      where,
      orderBy: sort && sort.length > 0 ? buildSortFilter(sort, ['finalAmount']) : { createdAt: 'desc' },
      include: {
        ...(include ?? {}),
        payment: true,
        user: {
          include: {
            avatarImage: true,
            address: true
          }
        },
        delivery: { include: { address: true } },
        orderItems: {
          include: {
            product: {
              include: {
                imageForEntities: { include: { image: true } }
              }
            }
          }
        },
        voucherUsages: true
      }
    })
  ]);
  const totalPages = Math.ceil(
    Object.entries(input)?.length > 2 ? (totalOrdersQuery == 0 ? 1 : totalOrdersQuery / limit) : totalOrders / limit
  );

  return {
    orders: orders.map(item => ({
      ...item,
      discountAmount: toNumber(item?.discountAmount),
      finalAmount: toNumber(item?.finalAmount),
      originalAmount: toNumber(item?.originalAmount),
      taxAmount: toNumber(item?.taxAmount),
      shippingAmount: toNumber(item?.shippingAmount),
      orderItems: item.orderItems.map(orItem => ({
        ...orItem,
        unitPrice: toNumber(orItem.unitPrice),
        discount: toNumber(orItem.discount),
        totalPrice: toNumber(orItem.totalPrice),
        product: {
          ...orItem.product,
          price: toNumber(orItem.product.price),
          discount: toNumber(orItem.product.discount)
        }
      })),
      voucherUsages: item.voucherUsages.map(vs => ({ ...vs, discount: toNumber(vs.discount) }))
    })),
    pagination: {
      hasNext: Boolean(totalPages > page),
      totalPages
    }
  };
};

export const upsertOrderService = async (db: PrismaClient, input: OrderInput) => {
  const { id, userId, paymentId, vouchers, orderItems, delivery, ...data } = input;
  const result = await db.$transaction(async tx => {
    const oldData = id ? await tx.order.findUnique({ where: { id }, include: { orderItems: true } }) : null;
    const newData = await tx.order.upsert({
      where: { id: id || 'new-item-' + Math.random() },
      create: {
        ...data,
        user: {
          connect: {
            id: userId ?? ''
          }
        },
        payment: paymentId ? { connect: { id: paymentId } } : undefined,
        orderItems: {
          createMany: {
            data: orderItems.map(({ id, orderId, ...rest }) => ({ ...rest }))
          }
        },
        delivery: {
          create: {
            ...delivery,
            id: undefined,
            address: {
              create: delivery
                ? {
                    ...delivery.address,
                    id: undefined,
                    type: AddressType.DELIVERY
                  }
                : undefined
            }
          }
        }
      },
      update: {
        ...data,
        payment: paymentId ? { connect: { id: paymentId } } : undefined,
        user: {
          connect: {
            id: userId
          }
        },
        orderItems: {
          deleteMany: {
            id: {
              notIn: orderItems?.flatMap(item => (item?.id ? [item?.id] : [])) || []
            }
          },
          upsert: orderItems?.map(({ id, orderId, ...item }) => ({
            where: {
              id: id || 'new-item-' + Math.random() * 100
            },
            create: item,
            update: item
          }))
        },
        delivery: {
          upsert: {
            where: {
              id: delivery?.id || ''
            },
            create: {
              ...delivery,
              id: undefined,
              address: {
                create: delivery
                  ? {
                      ...delivery.address,
                      id: undefined,
                      type: AddressType.DELIVERY
                    }
                  : undefined
              }
            },
            update: {
              ...delivery,
              address: {
                upsert: {
                  where: {
                    id: delivery?.address?.id || ''
                  },
                  create: {
                    ...delivery?.address,
                    type: AddressType.DELIVERY,
                    id: undefined
                  },
                  update: {
                    ...delivery?.address,
                    type: AddressType.DELIVERY,
                    id: delivery?.address?.id || ''
                  }
                }
              }
            }
          }
        }
      },
      include: {
        orderItems: true
      }
    });

    if (vouchers.length > 0) {
      await reserveVoucherService(tx, {
        userId,
        orderId: newData.id,
        vouchers: vouchers.map(v => ({
          voucherId: v.voucherId,
          discountAmount: v.discountAmount
        }))
      });
    }

    return {
      oldData: oldData && {
        ...oldData,
        discountAmount: toNumber(oldData?.discountAmount),
        finalAmount: toNumber(oldData?.finalAmount),
        originalAmount: toNumber(oldData?.originalAmount),
        taxAmount: toNumber(oldData?.taxAmount),
        shippingAmount: toNumber(oldData?.shippingAmount),
        orderItems: oldData?.orderItems.map(orItem => ({
          ...orItem,
          unitPrice: toNumber(orItem.unitPrice),
          discount: toNumber(orItem.discount),
          totalPrice: toNumber(orItem.totalPrice)
        }))
      },
      newData: {
        ...newData,
        discountAmount: toNumber(newData?.discountAmount),
        finalAmount: toNumber(newData?.finalAmount),
        originalAmount: toNumber(newData?.originalAmount),
        taxAmount: toNumber(newData?.taxAmount),
        shippingAmount: toNumber(newData?.shippingAmount),
        orderItems: newData?.orderItems.map(orItem => ({
          ...orItem,
          unitPrice: toNumber(orItem.unitPrice),
          discount: toNumber(orItem.discount),
          totalPrice: toNumber(orItem.totalPrice)
        }))
      }
    };
  });
  if (result?.oldData && result?.oldData?.id != result.newData?.id) {
    db.order.deleteMany({ where: { id: result.newData?.id } });
    throw new TRPCError({
      code: 'NOT_FOUND',
      message: 'Rất tiêc đơn hàng không hợp lệ.'
    });
  }

  if (result?.newData && result.newData.status === OrderStatus.COMPLETED) {
    updatepointUser(db, input.userId, Number(input.finalAmount) || 0);
    updateRevenue(db, result.newData.status, input.userId, {
      originalAmount: toNumber(result.newData?.originalAmount),
      discountAmount: toNumber(result.newData?.discountAmount),
      finalAmount: toNumber(result.newData?.finalAmount),
      createdAt: data?.createdAt
    });
    await Promise.all(
      result.newData?.orderItems?.map((orderItem: NonNullable<(typeof result)['newData']>['orderItems'][number]) => {
        return updateSales(db, result.newData.status, orderItem.productId, orderItem?.quantity);
      })
    );
  }
  return {
    metaData: {
      before: result.oldData ?? {},
      after: result.newData
    }
  };
};
export const updateOrderService = async (
  db: PrismaClient,
  input: {
    where: Prisma.OrderWhereUniqueInput;
    data: Prisma.OrderUpdateInput;
  }
) => {
  const order = await db.order.update({
    where: input.where,
    data: input.data,
    include: {
      orderItems: true
    }
  });

  if (order && order.status === OrderStatus.COMPLETED && order.userId) {
    updateRevenue(db, order.status, order.userId, {
      originalAmount: toNumber(order?.originalAmount),
      discountAmount: toNumber(order?.discountAmount),
      finalAmount: toNumber(order?.finalAmount),
      createdAt: order?.createdAt
    });
    updatepointUser(db, order.userId, toNumber(order.finalAmount));
    await Promise.all(
      order?.orderItems?.map(orderItem => {
        return updateSales(db, order.status, orderItem.productId, orderItem?.quantity);
      })
    );
  }
  return {
    ...order,
    orderItems: order.orderItems.map(orItem => ({
      ...orItem,
      unitPrice: toNumber(orItem.unitPrice),
      discount: toNumber(orItem.discount),
      totalPrice: toNumber(orItem.totalPrice)
    })),
    discountAmount: toNumber(order?.discountAmount),
    finalAmount: toNumber(order?.finalAmount),
    originalAmount: toNumber(order?.originalAmount),
    taxAmount: toNumber(order?.taxAmount),
    shippingAmount: toNumber(order?.shippingAmount)
  };
};
export const deleteOrderService = async (db: PrismaClient, input: { id: string }) => {
  const deleted = await db.order.update({
    where: { id: input.id },
    include: {
      user: {
        select: {
          id: true,
          name: true,
          email: true,
          phone: true,
          address: {
            select: {
              fullAddress: true
            }
          }
        }
      },
      payment: {
        select: {
          name: true
        }
      }
    },
    data: {
      status: OrderStatus.CANCELLED
    }
  });
  if (deleted) {
    try {
      await upsertInvoiceService(
        db,
        {
          invoiceNumber: generateInvoiceNumber(),
          status: 'CANCELLED',
          buyerName: deleted.user?.name ?? 'Khách hàng',
          buyerEmail: deleted?.user?.email ?? null,
          buyerPhone: deleted?.user?.phone ?? null,
          buyerAddress: deleted?.user?.address?.fullAddress ?? 'Đang cập nhật',
          buyerTaxCode: '13254',
          subTotal: toNumber(deleted.finalAmount),
          taxAmount: toNumber(deleted?.taxAmount),
          discountAmount: toNumber(deleted?.discountAmount),
          totalAmount: toNumber(deleted.originalAmount),
          currency: 'VND',
          paymentMethod: deleted.payment?.name ?? null,
          pdfUrl: '',
          note: '',
          sellerId: 'cmfgrmpbt0000emt09bftxjo3',
          customerId: deleted.userId,
          orderId: deleted.id,
          issuedAt: dayjs().utc().toDate(),
          paidAt: dayjs().utc().toDate(),
          dueDate: dayjs().utc().toDate()
        },
        {
          orderId: deleted.id
        }
      );
    } catch (error) {
      throw error;
    }
  }

  return {
    metaData: {
      before: deleted ?? {},
      after: {}
    }
  };
};

export const getFilterOrderService = async (
  db: PrismaClient,
  input: { s: string; period?: number; include?: Prisma.OrderInclude }
) => {
  const { s, period, include } = input;
  const searchQuery = s?.trim();
  const where: Prisma.OrderWhereInput = {
    ...(period
      ? {
          createdAt: {
            gte: dayjs().utc().subtract(period, 'day').startOf('day').toISOString(),
            lte: dayjs().utc().toISOString()
          }
        }
      : {}),
    ...(searchQuery
      ? {
          OR: [
            {
              id: searchQuery
            },
            {
              user: {
                OR: [{ email: searchQuery }, { id: searchQuery }]
              }
            }
          ]
        }
      : {})
  };
  const orders = await db.order.findMany({
    where,
    include: {
      ...(include ?? {}),
      orderItems: {
        include: {
          product: {
            include: {
              imageForEntities: { include: { image: true } }
            }
          }
        }
      },
      voucherUsages: true,
      user: {
        include: {
          avatarImage: true,
          address: true
        }
      },
      payment: true,
      delivery: {
        include: {
          address: true
        }
      }
    }
  });

  return orders.map(item => ({
    ...item,
    orderItems: item.orderItems.map(orItem => ({
      ...orItem,
      unitPrice: toNumber(orItem.unitPrice),
      discount: toNumber(orItem.discount),
      totalPrice: toNumber(orItem.totalPrice),
      product: {
        ...orItem.product,
        price: toNumber(orItem.product.price),
        discount: toNumber(orItem.product.discount)
      }
    })),
    voucherUsages: item.voucherUsages.map(vs => ({ ...vs, discount: toNumber(vs.discount) })),
    discountAmount: toNumber(item?.discountAmount),
    finalAmount: toNumber(item?.finalAmount),
    originalAmount: toNumber(item?.originalAmount),
    taxAmount: toNumber(item?.taxAmount),
    shippingAmount: toNumber(item?.shippingAmount)
  }));
};
export const getOneOrderService = async (db: PrismaClient, input: { key: string; include?: Prisma.OrderInclude }) => {
  const { key, include } = input;
  const order = await db.order.findFirst({
    where: {
      OR: [
        {
          id: key
        }
      ]
    },
    include: {
      ...(include ?? {}),
      orderItems: {
        include: {
          product: {
            include: {
              imageForEntities: { include: { image: true } }
            }
          }
        }
      },
      voucherUsages: true,
      user: {
        include: {
          avatarImage: true,
          address: true
        }
      },
      payment: true,
      delivery: {
        include: {
          address: true
        }
      }
    }
  });
  if (!order) throw new TRPCError({ code: 'NOT_FOUND', message: 'Oops! Có vẻ như đơn hàng không tồn tại.' });
  return {
    ...order,
    orderItems: order.orderItems.map(orItem => ({
      ...orItem,
      unitPrice: toNumber(orItem.unitPrice),
      discount: toNumber(orItem.discount),
      totalPrice: toNumber(orItem.totalPrice),
      product: {
        ...orItem.product,
        price: toNumber(orItem.product.price),
        discount: toNumber(orItem.product.discount)
      }
    })),
    voucherUsages: order.voucherUsages.map(vs => ({ ...vs, discount: toNumber(vs.discount) })),
    discountAmount: toNumber(order?.discountAmount),
    finalAmount: toNumber(order?.finalAmount),
    originalAmount: toNumber(order?.originalAmount),
    taxAmount: toNumber(order?.taxAmount),
    shippingAmount: toNumber(order?.shippingAmount)
  };
};
export const getAllOrderService = async (
  db: PrismaClient,
  input?: {
    include?: Prisma.OrderInclude;
  }
) => {
  const orders = await db.order.findMany({
    include: {
      ...(input?.include ? input.include : {}),
      orderItems: {
        include: {
          product: true
        }
      },
      delivery: {
        select: {
          address: true
        }
      },
      payment: true,
      voucherUsages: true,
      user: {
        include: {
          address: true
        },
        omit: {
          password: true
        }
      }
    }
  });
  return orders.map(item => ({
    ...item,
    orderItems: item.orderItems.map(orItem => ({
      ...orItem,
      unitPrice: toNumber(orItem.unitPrice),
      discount: toNumber(orItem.discount),
      totalPrice: toNumber(orItem.totalPrice),
      product: {
        ...orItem.product,
        price: toNumber(orItem.product.price),
        discount: toNumber(orItem.product.discount)
      }
    })),
    voucherUsages: item.voucherUsages.map(vs => ({ ...vs, discount: toNumber(vs.discount) })),
    discountAmount: toNumber(item?.discountAmount),
    finalAmount: toNumber(item?.finalAmount),
    originalAmount: toNumber(item?.originalAmount),
    taxAmount: toNumber(item?.taxAmount),
    shippingAmount: toNumber(item?.shippingAmount)
  }));
};
