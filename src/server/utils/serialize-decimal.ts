import { Prisma } from '@prisma/client';

export type SerializeDecimal<T> = T extends Prisma.Decimal
  ? number
  : T extends Date
    ? Date
    : T extends Array<infer U>
      ? Array<SerializeDecimal<U>>
      : T extends object
        ? { [K in keyof T]: SerializeDecimal<T[K]> }
        : T;

export function serializeDecimals<T>(data: T): SerializeDecimal<T> {
  if (data === null || data === undefined) {
    return data as SerializeDecimal<T>;
  }

  if (Prisma.Decimal.isDecimal(data)) {
    return data.toNumber() as SerializeDecimal<T>;
  }

  if (data instanceof Date) {
    return data as SerializeDecimal<T>;
  }

  if (Array.isArray(data)) {
    return data.map(item => serializeDecimals(item)) as SerializeDecimal<T>;
  }

  if (typeof data === 'object') {
    const result: Record<string, unknown> = {};
    for (const [key, value] of Object.entries(data)) {
      result[key] = serializeDecimals(value);
    }
    return result as SerializeDecimal<T>;
  }

  return data as SerializeDecimal<T>;
}
