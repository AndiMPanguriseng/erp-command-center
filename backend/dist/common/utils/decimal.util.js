import { Prisma } from '../../generated/prisma/client.js';
export function decimalToNumber(value) {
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
export function toPrismaDecimal(value) {
    if (value instanceof Prisma.Decimal) {
        return value;
    }
    return new Prisma.Decimal(typeof value === 'number' ? value.toFixed(2) : value);
}
//# sourceMappingURL=decimal.util.js.map