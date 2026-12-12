/**
 * Extract the first floating-point numeric amount from a price or summary label (e.g. "$29.99" -> 29.99).
 */
export function parseAmount(rawText: string | null): number {
  const match = rawText?.match(/[\d.]+/);
  return match ? parseFloat(match[0]) : 0;
}
