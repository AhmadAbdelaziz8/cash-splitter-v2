import { createContext, useContext, useRef, useState, type ReactNode } from "react";
import { WEB_SHARING } from "@/lib/constants/app-constants";
import { receiptService } from "@/lib/receipt/receipt-service";
import { ReceiptParsingError, type ReceiptItem } from "@/lib/receipt/types";
import { deleteReceiptImage } from "@/lib/utils/file-utils";
import { parseImage } from "@/lib/utils/image-utils";
import { taxAmount } from "@/lib/utils/money";

/** Suggested when the first item is added by hand and the receipt had no tax. */
const DEFAULT_TAX = "14%";

interface ReceiptContextType {
  /** The photo being read, or null once it is done with. */
  photoUri: string | null;
  isReading: boolean;
  readingError: ReceiptParsingError | null;

  items: ReceiptItem[];
  /** Sum of every item's price × quantity. */
  subtotal: number;
  /** Always a percentage string such as "14%". */
  tax: string | null;
  /** A fixed amount, split equally. */
  service: number | null;
  /** Subtotal plus tax and service. */
  total: number;
  /** The total printed on the receipt. Null when nothing was scanned. */
  printedTotal: number | null;
  shareLink: string | null;

  /** Starts a new bill from a stored photo. */
  readReceipt: (photoUri: string) => Promise<void>;
  retryReading: () => Promise<void>;
  /** Leaves the error behind and goes on with an empty bill. */
  dismissError: () => void;
  addItem: (item: Omit<ReceiptItem, "id">) => void;
  updateItem: (id: string, updates: Omit<ReceiptItem, "id">) => void;
  deleteItem: (id: string) => void;
  setTax: (tax: string | null) => void;
  setService: (service: number | null) => void;
  createShareLink: () => void;
  reset: () => void;
}

const ReceiptContext = createContext<ReceiptContextType | undefined>(undefined);

export function ReceiptProvider({ children }: { children: ReactNode }) {
  const [photoUri, setPhotoUri] = useState<string | null>(null);
  const [isReading, setIsReading] = useState(false);
  const [readingError, setReadingError] = useState<ReceiptParsingError | null>(null);
  const [items, setItems] = useState<ReceiptItem[]>([]);
  const [tax, setTax] = useState<string | null>(null);
  const [service, setService] = useState<number | null>(null);
  const [printedTotal, setPrintedTotal] = useState<number | null>(null);
  const [shareLink, setShareLink] = useState<string | null>(null);
  // Goes up on every new read or reset, so a slow answer for an old photo is dropped.
  const readId = useRef(0);

  const reset = () => {
    readId.current += 1;
    if (photoUri) deleteReceiptImage(photoUri);
    setPhotoUri(null);
    setIsReading(false);
    setReadingError(null);
    setItems([]);
    setTax(null);
    setService(null);
    setPrintedTotal(null);
    setShareLink(null);
  };

  const read = async (uri: string) => {
    readId.current += 1;
    const id = readId.current;
    setReadingError(null);
    setIsReading(true);

    const image = await parseImage(uri).catch(() => null);
    if (id !== readId.current) return;
    const result = image
      ? await receiptService.parseReceiptImage(image)
      : { success: false, errorType: ReceiptParsingError.UNREADABLE_IMAGE };
    if (id !== readId.current) return;

    setIsReading(false);
    if (!result.success || !("data" in result) || !result.data) {
      setReadingError(result.errorType ?? ReceiptParsingError.API_ERROR);
      return;
    }

    setItems(
      result.data.items.map((item, index) => ({
        id: `item_${id}_${index}`,
        name: item.itemName,
        price: item.itemPrice,
        quantity: item.quantity || 1,
      }))
    );
    // Tax and service are only set when the receipt shows them.
    setTax(result.data.tax || null);
    setService(result.data.service || null);
    setPrintedTotal(result.data.total);
    setPhotoUri(null);
    deleteReceiptImage(uri);
  };

  const readReceipt = (uri: string) => {
    reset();
    setPhotoUri(uri);
    return read(uri);
  };

  const retryReading = async () => {
    if (photoUri) await read(photoUri);
  };

  const addItem = (item: Omit<ReceiptItem, "id">) => {
    if (items.length === 0 && tax === null) setTax(DEFAULT_TAX);
    setItems((previous) => [...previous, { ...item, id: `item_${Date.now()}` }]);
  };

  const updateItem = (id: string, updates: Omit<ReceiptItem, "id">) => {
    setItems((previous) => previous.map((item) => (item.id === id ? { id, ...updates } : item)));
  };

  const deleteItem = (id: string) => {
    const remaining = items.filter((item) => item.id !== id);
    // Drop the suggested tax again once the last item is gone.
    if (remaining.length === 0 && tax === DEFAULT_TAX) setTax(null);
    setItems(remaining);
  };

  const subtotal = items.reduce((sum, item) => sum + item.price * item.quantity, 0);
  const total = subtotal + taxAmount(tax, subtotal) + (service ?? 0);

  const createShareLink = () => {
    const bill = { items, subtotal, tax, service, total };
    setShareLink(
      items.length > 0
        ? `${WEB_SHARING.BASE_URL}#data=${encodeURIComponent(JSON.stringify(bill))}`
        : null
    );
  };

  return (
    <ReceiptContext.Provider
      value={{
        photoUri,
        isReading,
        readingError,
        items,
        subtotal,
        tax,
        service,
        total,
        printedTotal,
        shareLink,
        readReceipt,
        retryReading,
        dismissError: () => setReadingError(null),
        addItem,
        updateItem,
        deleteItem,
        setTax,
        setService,
        createShareLink,
        reset,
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
