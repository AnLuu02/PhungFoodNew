import { Prisma } from '@prisma/client';
import z from 'zod';
import { directOrderSortFieldSchema } from './order.schema';
import { ORDER_DETAIL_SELECT, ORDER_OPTION_SELECT, ORDER_SAFE_SELECT } from './order.select';

export type OrderOption = Prisma.OrderGetPayload<{ select: typeof ORDER_OPTION_SELECT }>;
export type OrderSafe = Prisma.OrderGetPayload<{ select: typeof ORDER_SAFE_SELECT }>;
export type OrderDetail = Prisma.OrderGetPayload<{ select: typeof ORDER_DETAIL_SELECT }>;
export type DirectOrderSortField = z.infer<typeof directOrderSortFieldSchema>;
