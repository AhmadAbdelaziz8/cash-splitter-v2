import { View } from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { StatusView, type IconName, type StatusAction, type Tone } from "@/components/ui";
import { ReceiptParsingError } from "@/lib/receipt";

interface ProcessingErrorViewProps {
  errorType?: ReceiptParsingError;
  onRetry: () => void;
  onAddManually: () => void;
  onRetakePhoto: () => void;
}

interface ErrorCopy {
  icon: IconName;
  title: string;
  message: string;
  tip?: string;
  primary: "retry" | "retake";
  tone: Extract<Tone, "warning" | "danger">;
}

const RECEIPT_TIP = "Lay the receipt flat in good light and fit the whole thing in the frame.";

const COPY: Partial<Record<ReceiptParsingError, ErrorCopy>> = {
  [ReceiptParsingError.NETWORK_ERROR]: {
    icon: "wifi-outline",
    title: "Can't connect",
    message: "We couldn't reach the receipt service.",
    tip: "Check your Wi-Fi or mobile data, then try again.",
    primary: "retry",
    tone: "danger",
  },
  [ReceiptParsingError.RATE_LIMITED]: {
    icon: "hourglass-outline",
    title: "Busy right now",
    message: "Too many scans at once. Wait a minute, then try again.",
    primary: "retry",
    tone: "warning",
  },
  [ReceiptParsingError.SERVER_ERROR]: {
    icon: "construct-outline",
    title: "Scanning is offline",
    message: "The receipt service isn't set up yet. You can still add items by hand.",
    primary: "retry",
    tone: "danger",
  },
  [ReceiptParsingError.NO_ITEMS_FOUND]: {
    icon: "receipt-outline",
    title: "No items found",
    message: "We couldn't spot any items in this photo.",
    tip: RECEIPT_TIP,
    primary: "retake",
    tone: "warning",
  },
  [ReceiptParsingError.INVALID_RECEIPT]: {
    icon: "receipt-outline",
    title: "No items found",
    message: "This doesn't look like a receipt with prices on it.",
    tip: RECEIPT_TIP,
    primary: "retake",
    tone: "warning",
  },
  [ReceiptParsingError.UNREADABLE_IMAGE]: {
    icon: "camera-outline",
    title: "Photo is hard to read",
    message: "Try a sharper photo with less shadow.",
    tip: "Hold steady and move a little closer.",
    primary: "retake",
    tone: "warning",
  },
};

const FALLBACK: ErrorCopy = {
  icon: "alert-circle-outline",
  title: "Something went wrong",
  message: "We couldn't read this receipt. Try again or add items by hand.",
  primary: "retry",
  tone: "danger",
};

export function ProcessingErrorView({
  errorType,
  onRetry,
  onAddManually,
  onRetakePhoto,
}: ProcessingErrorViewProps) {
  const { top, bottom } = useSafeAreaInsets();
  const copy = (errorType && COPY[errorType]) || FALLBACK;
  const retry: StatusAction = { label: "Try again", icon: "refresh-outline", onPress: onRetry };
  const addManually: StatusAction = {
    label: "Add items by hand",
    icon: "create-outline",
    variant: "secondary",
    onPress: onAddManually,
  };

  const actions: StatusAction[] =
    copy.primary === "retake"
      ? [
          { label: "Retake photo", icon: "camera-outline", onPress: onRetakePhoto },
          addManually,
          { ...retry, variant: "ghost" },
        ]
      : [retry, addManually];

  return (
    <View style={{ paddingTop: top, paddingBottom: bottom }} className="flex-1 px-6">
      <StatusView
        tone={copy.tone}
        icon={copy.icon}
        title={copy.title}
        message={copy.message}
        tip={copy.tip}
        actions={actions}
      />
    </View>
  );
}
