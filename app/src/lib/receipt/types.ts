// Global type definitions for the Cash Splitter app

// ===== RECEIPT ITEM TYPES =====
// Receipt item as returned by the receipt API
export interface LLMReceiptItem {
  itemName: string;
  itemPrice: number;
  quantity?: number;
}

// Internal receipt item used by ReceiptContext
export interface ReceiptItem {
  id: string;
  name: string;
  price: number;
  quantity: number;
}

// Receipt item with selection state for UI components
export interface ContextReceiptItem extends ReceiptItem {
  selected: boolean;
  assignedTo: string[];
}

// ===== RECEIPT DATA TYPES =====
export interface ReceiptData {
  items: ReceiptItem[];
  total: number;
  tax?: string; // Always percentage string e.g., "14%"
  service?: number; // Always fixed number for equal distribution
}

/** Receipt API output before mapping into context ReceiptItem */
export interface ParsedReceiptData {
  items: Array<{
    itemName: string;
    itemPrice: number;
    quantity: number;
  }>;
  total: number;
  tax?: string;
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

// ===== BILL SPLITTING TYPES =====
export interface PersonSummary {
  name: string;
  amount: number;
  items: string[];
  subtotal?: number;
  tax?: number;
  service?: number;
}

// ===== CAMERA TYPES =====
export interface CameraError {
  code: string;
  message: string;
  recoverable: boolean;
}

// ===== API TYPES =====
export interface ApiResponse<T> {
  success: boolean;
  data?: T;
  error?: string;
  timestamp: number;
}

// ===== NAVIGATION TYPES =====
export interface PreviewScreenParams {
  imageUri: string;
}

export interface CameraScreenParams {
  retryCount?: number;
}

// ===== UI COMPONENT TYPES =====
export interface ButtonProps {
  children: React.ReactNode;
  variant?: "primary" | "secondary" | "ghost" | "destructive";
  size?: "sm" | "md" | "lg" | "xl";
  fullWidth?: boolean;
  loading?: boolean;
  loadingText?: string;
}

export interface ModalProps {
  visible: boolean;
  onClose: () => void;
}

// ===== THEME TYPES =====
export type ColorScheme = "light" | "dark" | null;
export type ThemeColors = {
  light: string;
  dark: string;
};
