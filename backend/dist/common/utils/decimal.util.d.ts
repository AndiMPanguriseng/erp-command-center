import { Prisma } from '../../generated/prisma/client.js';
export type DecimalLike = Prisma.Decimal | number | string | {
    toNumber(): number;
};
export declare function decimalToNumber(value: DecimalLike | null | undefined): number;
export declare function toPrismaDecimal(value: DecimalLike): Prisma.Decimal;
