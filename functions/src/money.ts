/** Integer cents only. Client prices are never accepted. */

export function centsToDecimal(cents: number): string {
    if (!Number.isInteger(cents) || cents < 0) {
        throw new Error("Amount must be a non-negative integer number of cents.");
    }
    const dollars = Math.floor(cents / 100);
    const rem = cents % 100;
    return `${dollars}.${rem.toString().padStart(2, "0")}`;
}

export function decimalToCents(value: string): number | null {
    const match = /^(\d+)\.(\d{2})$/.exec(value);
    if (!match) return null;
    const cents = Number(match[1]) * 100 + Number(match[2]);
    if (!Number.isSafeInteger(cents)) return null;
    return cents;
}
