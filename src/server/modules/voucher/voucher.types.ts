import { Prisma } from '@prisma/client';
import { VOUCHER_DETAIL_SELECT, VOUCHER_OPTION_SELECT, VOUCHER_SAFE_SELECT } from './voucher.select';

export type VoucherOption = Prisma.VoucherGetPayload<{ select: typeof VOUCHER_OPTION_SELECT }>;
export type VoucherSafe = Prisma.VoucherGetPayload<{ select: typeof VOUCHER_SAFE_SELECT }>;
export type VoucherDetail = Prisma.VoucherGetPayload<{ select: typeof VOUCHER_DETAIL_SELECT }>;
