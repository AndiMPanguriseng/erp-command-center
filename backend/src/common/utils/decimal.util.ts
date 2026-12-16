import { Prisma } from '../../generated/prisma/client.js';

export type DecimalLike = Prisma.Decimal | number | string | { toNumber(): number };

export function decimalToNumber(value: DecimalLike | null | undefined): number {
  if (value === null || value === undefined) {
    return 0;
  }
  if (typeof value === 'number') {
    return value;
  }
  if (typeof value === 'string') {
    return Number(value);
  }
  if (typeof value === 'object' && typeof value.toNumber === 'function') {
    return value.toNumber();
  }
  return Number(value);
}

export function toPrismaDecimal(value: DecimalLike): Prisma.Decimal {
  if (value instanceof Prisma.Decimal) {
    return value;
  }
  if (typeof value === 'number') {
    return new Prisma.Decimal(value.toFixed(2));
  }
  if (typeof value === 'string') {
    return new Prisma.Decimal(value);
  }
  return new Prisma.Decimal(value.toNumber().toFixed(2));
}
