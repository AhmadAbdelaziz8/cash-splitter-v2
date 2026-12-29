export const CURRENCY_SYMBOL = "$";

/** 12.5 -> "12.50" */
export function formatAmount(value: number): string {
  return value.toFixed(2);
}

/** 12.5 -> "$12.50" */
export function formatMoney(value: number): string {
  return `${CURRENCY_SYMBOL}${formatAmount(value)}`;
}

/** Tax is a percentage string such as "14%", applied to the items subtotal. */
export function taxAmount(tax: string | null, subtotal: number): number {
  const percentage = tax?.includes("%") ? parseFloat(tax) : NaN;
  return Number.isNaN(percentage) ? 0 : (percentage / 100) * subtotal;
}

/** Reads what someone typed: "12,50" -> 12.5, "" -> null, anything else -> NaN. */
export function parseAmount(text: string): number | null {
  const trimmed = text.trim().replace(",", ".");
  if (trimmed === "") return null;
  return /^\d*\.?\d+$|^\d+\.$/.test(trimmed) ? parseFloat(trimmed) : NaN;
}
