import { Prisma } from '@prisma/client';

export type NumericValue = number | string | Prisma.Decimal | null | undefined;

export const toNumber = (value: NumericValue, fallback = 0): number => {
  if (value === null || value === undefined) return fallback;

  if (typeof value === 'number') {
    return Number.isFinite(value) ? value : fallback;
  }

  if (typeof value === 'string') {
    const trimmed = value.trim();
    if (!trimmed) return fallback;
    const parsed = Number(trimmed);
    return Number.isFinite(parsed) ? parsed : fallback;
  }

  if (Prisma.Decimal.isDecimal(value)) {
    const parsed = value.toNumber();
    return Number.isFinite(parsed) ? parsed : fallback;
  }

  return fallback;
};

export const toNullableNumber = (value: NumericValue): number | null => {
  if (value === null || value === undefined) return null;

  if (typeof value === 'number') {
    return Number.isFinite(value) ? value : null;
  }

  if (typeof value === 'string') {
    const trimmed = value.trim();
    if (!trimmed) return null;
    const parsed = Number(trimmed);
    return Number.isFinite(parsed) ? parsed : null;
  }

  if (Prisma.Decimal.isDecimal(value)) {
    const parsed = value.toNumber();
    return Number.isFinite(parsed) ? parsed : null;
  }

  return null;
};
