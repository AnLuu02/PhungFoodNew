import type { Prisma } from '@prisma/client';
import { ViewPreset } from '~/shared';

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

export type PaymentExpandKey = 'order' | 'counts';

export const PAYMENT_VIEW_PRESET_MAP: Record<ViewPreset, Prisma.PaymentSelect> = {
  option: PAYMENT_OPTION_SELECT,
  table: PAYMENT_SAFE_SELECT,
  detail: PAYMENT_DETAIL_SELECT
};

export const PAYMENT_EXPAND_SELECT_MAP: Record<PaymentExpandKey, Prisma.PaymentSelect> = {
  order: {
    order: {
      select: {
        id: true,
        status: true,
        finalAmount: true,
        createdAt: true
      }
    }
  },
  counts: {
    _count: {
      select: {
        order: true
      }
    }
  }
};
