import React from "react";
import { View, Text, TouchableOpacity } from "react-native";
import { Ionicons } from "@expo/vector-icons";
import { ReceiptParsingError } from "@/lib/receipt/types";

interface ProcessingErrorViewProps {
  error: string;
  errorType?: ReceiptParsingError;
  onRetry: () => void;
  onAddManually: () => void;
  onRetakePhoto: () => void;
}

type IconName = keyof typeof Ionicons.glyphMap;

interface ErrorCopy {
  icon: IconName;
  title: string;
  message: string;
  tip?: string;
  primary: "retry" | "retake";
  tone: "warning" | "error";
}

const COPY: Partial<Record<ReceiptParsingError, ErrorCopy>> = {
  [ReceiptParsingError.NETWORK_ERROR]: {
    icon: "wifi-outline",
    title: "Can't connect",
    message: "We couldn't reach the receipt service.",
    tip: "Check your Wi-Fi or mobile data, then try again.",
    primary: "retry",
    tone: "error",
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
    tone: "error",
  },
  [ReceiptParsingError.NO_ITEMS_FOUND]: {
    icon: "receipt-outline",
    title: "No items found",
    message: "We couldn't spot any items in this photo.",
    tip: "Lay the receipt flat in good light and fit the whole thing in the frame.",
    primary: "retake",
    tone: "warning",
  },
  [ReceiptParsingError.INVALID_RECEIPT]: {
    icon: "receipt-outline",
    title: "No items found",
    message: "This doesn't look like a receipt with prices on it.",
    tip: "Lay the receipt flat in good light and fit the whole thing in the frame.",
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
  tone: "error",
};

const TONES = {
  warning: { bg: "bg-amber-50", text: "text-amber-800", sub: "text-amber-700", icon: "#f59e0b" },
  error: { bg: "bg-red-50", text: "text-red-800", sub: "text-red-700", icon: "#ef4444" },
};

export default function ProcessingErrorView({
  errorType,
  onRetry,
  onAddManually,
  onRetakePhoto,
}: ProcessingErrorViewProps) {
  const copy = (errorType && COPY[errorType]) || FALLBACK;
  const tone = TONES[copy.tone];
  const primary =
    copy.primary === "retake"
      ? { label: "Retake photo", icon: "camera-outline" as IconName, onPress: onRetakePhoto }
      : { label: "Try again", icon: "refresh-outline" as IconName, onPress: onRetry };

  return (
    <View className="flex-1 bg-white items-center justify-center p-6">
      <View className={`${tone.bg} rounded-2xl p-8 items-center max-w-sm w-full`}>
        <Ionicons name={copy.icon} size={64} color={tone.icon} className="mb-6" />

        <Text className={`text-2xl font-bold ${tone.text} mb-3 text-center`}>
          {copy.title}
        </Text>

        <Text className={`${tone.sub} text-center mb-8 leading-6`}>{copy.message}</Text>

        <TouchableOpacity
          className="bg-blue-600 px-6 py-4 rounded-xl flex-row items-center w-full justify-center mb-3"
          onPress={primary.onPress}
        >
          <Ionicons name={primary.icon} size={20} color="white" className="mr-3" />
          <Text className="text-white font-semibold text-lg">{primary.label}</Text>
        </TouchableOpacity>

        <TouchableOpacity
          className="bg-green-600 px-6 py-3 rounded-xl flex-row items-center w-full justify-center mb-3"
          onPress={onAddManually}
        >
          <Ionicons name="create-outline" size={20} color="white" className="mr-3" />
          <Text className="text-white font-semibold">Add items by hand</Text>
        </TouchableOpacity>

        {copy.primary === "retake" && (
          <TouchableOpacity
            className="bg-slate-600 px-6 py-3 rounded-xl flex-row items-center w-full justify-center"
            onPress={onRetry}
          >
            <Ionicons name="refresh-outline" size={20} color="white" className="mr-3" />
            <Text className="text-white font-semibold">Try again</Text>
          </TouchableOpacity>
        )}
      </View>

      {copy.tip && (
        <Text className="text-slate-500 text-center mt-6 px-4 text-sm leading-5">
          {copy.tip}
        </Text>
      )}
    </View>
  );
}
