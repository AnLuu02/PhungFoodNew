import { Prisma } from '@prisma/client';
import { PAYMENT_DETAIL_SELECT, PAYMENT_OPTION_SELECT, PAYMENT_SAFE_SELECT } from './payment.select';

export type PaymentOption = Prisma.PaymentGetPayload<{ select: typeof PAYMENT_OPTION_SELECT }>;
export type PaymentSafe = Prisma.PaymentGetPayload<{ select: typeof PAYMENT_SAFE_SELECT }>;
export type PaymentDetail = Prisma.PaymentGetPayload<{ select: typeof PAYMENT_DETAIL_SELECT }>;
