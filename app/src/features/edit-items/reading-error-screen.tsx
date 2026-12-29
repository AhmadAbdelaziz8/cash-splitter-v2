import { router } from "expo-router";
import { MessageScreen, type IconName } from "@/components/ui";
import { ReceiptParsingError, useReceipt } from "@/lib/receipt";
import { useRetake } from "./use-retake";

interface ErrorCopy {
  icon: IconName;
  title: string;
  message: string;
  /** A new photo helps, or the same one may work next time. */
  fix: "retake" | "retry";
}

const COPY: Partial<Record<ReceiptParsingError, ErrorCopy>> = {
  [ReceiptParsingError.NETWORK_ERROR]: {
    icon: "offline",
    title: "You’re offline",
    message: "Check your internet, then try again. Your photo is still here.",
    fix: "retry",
  },
  [ReceiptParsingError.RATE_LIMITED]: {
    icon: "clock",
    title: "Too many scans right now",
    message: "Wait a minute, then try again. Your photo is still here.",
    fix: "retry",
  },
  [ReceiptParsingError.SERVER_ERROR]: {
    icon: "receipt",
    title: "Scanning isn’t working",
    message: "Try again in a while, or add the items by hand.",
    fix: "retry",
  },
  [ReceiptParsingError.NO_ITEMS_FOUND]: {
    icon: "receipt",
    title: "No items in this photo",
    message: "Lay the receipt flat in good light, with every line in the frame.",
    fix: "retake",
  },
  [ReceiptParsingError.INVALID_RECEIPT]: {
    icon: "receipt",
    title: "That’s not a receipt",
    message: "Take a photo of a bill with items and prices on it.",
    fix: "retake",
  },
  [ReceiptParsingError.UNREADABLE_IMAGE]: {
    icon: "camera",
    title: "This photo is too blurry",
    message: "Lay the receipt flat in good light, then hold steady.",
    fix: "retake",
  },
};

const FALLBACK: ErrorCopy = {
  icon: "receipt",
  title: "Couldn’t read this receipt",
  message: "Try again, or add the items by hand.",
  fix: "retry",
};

export function ReadingErrorScreen({ error }: { error: ReceiptParsingError }) {
  const { retryReading, dismissError } = useReceipt();
  const retake = useRetake();
  const { fix, ...copy } = COPY[error] ?? FALLBACK;

  return (
    <MessageScreen
      {...copy}
      primary={
        fix === "retake"
          ? { label: "Retake the photo", icon: "camera", onPress: retake }
          : { label: "Try again", onPress: retryReading }
      }
      secondary={{ label: "Add items by hand", onPress: dismissError }}
      onBack={() => router.back()}
    />
  );
}
