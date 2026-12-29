export const CURRENCY_SYMBOL = "$";

/** 12.5 -> "12.50" */
export function formatAmount(value: number): string {
  return value.toFixed(2);
}

/** 12.5 -> "$12.50" */
export function formatMoney(value: number): string {
  return `${CURRENCY_SYMBOL}${formatAmount(value)}`;
}

export interface TotalLine {
  label: string;
  amount: number;
}

/** Tax is a percentage string such as "14%", applied to the items subtotal. */
export function describeTax(tax: string | null, subtotal: number): TotalLine {
  const percentage = tax?.includes("%") ? parseFloat(tax) : NaN;
  if (Number.isNaN(percentage)) return { label: "Tax", amount: 0 };
  return { label: `Tax (${tax})`, amount: (percentage / 100) * subtotal };
}

/** Service is a fixed amount that friends split equally. */
export function describeService(service: number | null): TotalLine {
  if (service === null) return { label: "Service", amount: 0 };
  return { label: "Service (split equally)", amount: service };
}
