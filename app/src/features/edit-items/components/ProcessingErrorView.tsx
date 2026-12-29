import { View } from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import {
  StatusView,
  type IconName,
  type StatusAction,
  type Tone,
} from "@/components/ui";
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
  primary: "retry" | "retake";
  tone: Extract<Tone, "warning" | "danger">;
}

const COPY: Partial<Record<ReceiptParsingError, ErrorCopy>> = {
  [ReceiptParsingError.NETWORK_ERROR]: {
    icon: "offline",
    title: "No connection",
    message: "Check your internet.",
    primary: "retry",
    tone: "danger",
  },
  [ReceiptParsingError.RATE_LIMITED]: {
    icon: "clock",
    title: "Too many scans",
    message: "Wait a minute.",
    primary: "retry",
    tone: "warning",
  },
  [ReceiptParsingError.SERVER_ERROR]: {
    icon: "alert",
    title: "Scanning is down",
    message: "Add items by hand for now.",
    primary: "retry",
    tone: "danger",
  },
  [ReceiptParsingError.NO_ITEMS_FOUND]: {
    icon: "receipt",
    title: "No items found",
    message: "Try a flat, well-lit photo.",
    primary: "retake",
    tone: "warning",
  },
  [ReceiptParsingError.INVALID_RECEIPT]: {
    icon: "receipt",
    title: "Not a receipt?",
    message: "No prices found.",
    primary: "retake",
    tone: "warning",
  },
  [ReceiptParsingError.UNREADABLE_IMAGE]: {
    icon: "camera",
    title: "Too blurry",
    message: "Hold steady and retake.",
    primary: "retake",
    tone: "warning",
  },
};

const FALLBACK: ErrorCopy = {
  icon: "alert",
  title: "Couldn’t read it",
  message: "Try again or add items by hand.",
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
  const retry: StatusAction = {
    label: "Retry",
    icon: "refresh",
    onPress: onRetry,
  };
  const addManually: StatusAction = {
    label: "Add by hand",
    icon: "pencil",
    variant: "secondary",
    onPress: onAddManually,
  };

  const actions: StatusAction[] =
    copy.primary === "retake"
      ? [
          { label: "Retake", icon: "camera", onPress: onRetakePhoto },
          addManually,
          { ...retry, variant: "ghost" },
        ]
      : [retry, addManually];

  return (
    <View
      style={{ paddingTop: top, paddingBottom: bottom }}
      className="flex-1 px-6"
    >
      <StatusView
        tone={copy.tone}
        icon={copy.icon}
        title={copy.title}
        message={copy.message}
        actions={actions}
      />
    </View>
  );
}
