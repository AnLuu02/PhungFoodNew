import type { Prisma } from '@prisma/client';

export const PAYMENT_OPTION_SELECT = {
  id: true,
  name: true,
  provider: true,
  isActive: true
} satisfies Prisma.PaymentSelect;

export const PAYMENT_SAFE_SELECT = {
  id: true,
  name: true,
  apiKey: true,
  clientId: true,
  clientSecret: true,
  _count: {
    select: {
      order: true
    }
  },
  createdAt: true,
  isActive: true,
  isSandbox: true,
  metadata: true,
  provider: true,
  secretKey: true,
  updatedAt: true,
  webhookSecret: true,
  webhookUrl: true
} satisfies Prisma.PaymentSelect;

export const PAYMENT_DETAIL_SELECT = {
  ...PAYMENT_SAFE_SELECT
} satisfies Prisma.PaymentSelect;
