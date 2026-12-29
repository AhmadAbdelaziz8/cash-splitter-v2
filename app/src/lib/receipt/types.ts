/** An item in the receipt context, and in the share link. */
export interface ReceiptItem {
  id: string;
  name: string;
  price: number;
  quantity: number;
}

/** What the receipt API returns, before it is mapped to ReceiptItems. */
export interface ParsedReceiptData {
  items: {
    itemName: string;
    itemPrice: number;
    quantity: number;
  }[];
  total: number;
  /** A percentage string such as "14%". */
  tax?: string;
  /** A fixed amount, split equally. */
  service?: number;
}

export enum ReceiptParsingError {
  API_ERROR = "API_ERROR",
  NETWORK_ERROR = "NETWORK_ERROR",
  NO_ITEMS_FOUND = "NO_ITEMS_FOUND",
  UNREADABLE_IMAGE = "UNREADABLE_IMAGE",
  INVALID_RECEIPT = "INVALID_RECEIPT",
  RATE_LIMITED = "RATE_LIMITED",
  SERVER_ERROR = "SERVER_ERROR",
}

export interface ParseResult {
  success: boolean;
  data?: ParsedReceiptData | null;
  error?: string;
  errorType?: ReceiptParsingError;
}
