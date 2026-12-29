import { createContext, useContext, useState, type ReactNode } from "react";
import { WEB_SHARING } from "@/lib/constants/app-constants";
import { receiptService } from "@/lib/receipt/receipt-service";
import { ReceiptParsingError, type ReceiptItem } from "@/lib/receipt/types";
import { describeTax } from "@/lib/utils/money";

/** Suggested when the first item is added by hand and the receipt had no tax. */
const DEFAULT_TAX = "14%";

interface ReceiptContextType {
  imageBase64: string | null;
  setImageBase64: (base64: string | null) => void;

  items: ReceiptItem[];
  /** Sum of every item's price × quantity. */
  itemsSubtotal: number;
  /** Always a percentage string such as "14%". */
  receiptTax: string | null;
  /** A fixed amount, split equally. */
  serviceChargeValue: number | null;
  originalReceiptTotal: number | null;
  /** Subtotal plus tax and service. */
  receiptTotal: number;
  shareableLink: string | null;

  isProcessing: boolean;
  processingError: string | null;
  processingErrorType: ReceiptParsingError | null;

  addItem: (item: Omit<ReceiptItem, "id">) => void;
  updateItem: (id: string, updates: Partial<Omit<ReceiptItem, "id">>) => void;
  deleteItem: (id: string) => void;
  updateReceiptTax: (newTax: string | null) => void;
  updateServiceChargeValue: (newService: number | null) => void;
  processReceiptImage: (imageBase64: string) => Promise<void>;
  generateShareableLink: () => void;
  resetState: () => void;
  setProcessingError: (error: string | null, errorType?: ReceiptParsingError | null) => void;
}

const ReceiptContext = createContext<ReceiptContextType | undefined>(undefined);

export function ReceiptProvider({ children }: { children: ReactNode }) {
  const [imageBase64, setImageBase64] = useState<string | null>(null);
  const [items, setItems] = useState<ReceiptItem[]>([]);
  const [receiptTax, setReceiptTax] = useState<string | null>(null);
  const [serviceChargeValue, setServiceChargeValue] = useState<number | null>(null);
  const [originalReceiptTotal, setOriginalReceiptTotal] = useState<number | null>(null);
  const [shareableLink, setShareableLink] = useState<string | null>(null);
  const [isProcessing, setIsProcessing] = useState(false);
  const [processingError, setProcessingErrorMessage] = useState<string | null>(null);
  const [processingErrorType, setProcessingErrorType] = useState<ReceiptParsingError | null>(
    null
  );

  const setProcessingError = (error: string | null, errorType?: ReceiptParsingError | null) => {
    setProcessingErrorMessage(error);
    setProcessingErrorType(errorType ?? null);
  };

  const processReceiptImage = async (base64: string): Promise<void> => {
    setIsProcessing(true);
    setProcessingError(null);

    try {
      const result = await receiptService.parseReceiptImage(base64);

      if (result.success && result.data) {
        const createdAt = Date.now();
        setItems(
          result.data.items.map((item, index) => ({
            id: `item_${createdAt}_${index}`,
            name: item.itemName,
            price: item.itemPrice,
            quantity: item.quantity || 1,
          }))
        );
        setOriginalReceiptTotal(result.data.total);
        // Tax and service are only set when the receipt shows them.
        setReceiptTax(result.data.tax || null);
        setServiceChargeValue(result.data.service || null);
      } else {
        setProcessingError(
          result.error || "Failed to parse receipt",
          result.errorType || ReceiptParsingError.API_ERROR
        );
      }
    } catch (error) {
      setProcessingError(
        error instanceof Error ? error.message : "Unknown error occurred",
        ReceiptParsingError.API_ERROR
      );
    } finally {
      setIsProcessing(false);
    }
  };

  const addItem = (item: Omit<ReceiptItem, "id">) => {
    if (items.length === 0 && receiptTax === null) setReceiptTax(DEFAULT_TAX);
    setItems((prev) => [...prev, { ...item, id: `item_${Date.now()}` }]);
  };

  const updateItem = (id: string, updates: Partial<Omit<ReceiptItem, "id">>) => {
    setItems((prev) => prev.map((item) => (item.id === id ? { ...item, ...updates } : item)));
  };

  const deleteItem = (id: string) => {
    const remaining = items.filter((item) => item.id !== id);
    // Drop the suggested tax again once the last item is gone.
    if (remaining.length === 0 && receiptTax === DEFAULT_TAX) setReceiptTax(null);
    setItems(remaining);
  };

  const itemsSubtotal = items.reduce((total, item) => total + item.price * item.quantity, 0);
  const receiptTotal =
    itemsSubtotal + describeTax(receiptTax, itemsSubtotal).amount + (serviceChargeValue ?? 0);

  const generateShareableLink = () => {
    if (items.length === 0) {
      setShareableLink(null);
      return;
    }

    const shareData = {
      items,
      subtotal: itemsSubtotal,
      tax: receiptTax,
      service: serviceChargeValue,
      total: receiptTotal,
    };
    setShareableLink(
      `${WEB_SHARING.BASE_URL}#data=${encodeURIComponent(JSON.stringify(shareData))}`
    );
  };

  const resetState = () => {
    setImageBase64(null);
    setItems([]);
    setReceiptTax(null);
    setServiceChargeValue(null);
    setOriginalReceiptTotal(null);
    setShareableLink(null);
    setIsProcessing(false);
    setProcessingError(null);
  };

  return (
    <ReceiptContext.Provider
      value={{
        imageBase64,
        setImageBase64,
        items,
        itemsSubtotal,
        receiptTax,
        serviceChargeValue,
        originalReceiptTotal,
        receiptTotal,
        shareableLink,
        isProcessing,
        processingError,
        processingErrorType,
        addItem,
        updateItem,
        deleteItem,
        updateReceiptTax: setReceiptTax,
        updateServiceChargeValue: setServiceChargeValue,
        processReceiptImage,
        generateShareableLink,
        resetState,
        setProcessingError,
      }}
    >
      {children}
    </ReceiptContext.Provider>
  );
}

export function useReceipt(): ReceiptContextType {
  const context = useContext(ReceiptContext);
  if (context === undefined) {
    throw new Error("useReceipt must be used within a ReceiptProvider");
  }
  return context;
}
