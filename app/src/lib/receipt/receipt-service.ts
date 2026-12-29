import Constants from "expo-constants";
import { Platform } from "react-native";
import {
  ParseResult,
  ParsedReceiptData,
  ReceiptParsingError,
} from "@/lib/receipt/types";
import { API } from "@/lib/constants/app-constants";
import { errorHandler, ErrorType } from "@/lib/utils/error-utils";

const ERROR_TYPES: Record<string, ReceiptParsingError> = {
  INVALID_RECEIPT: ReceiptParsingError.INVALID_RECEIPT,
  RATE_LIMITED: ReceiptParsingError.RATE_LIMITED,
  CONFIG_ERROR: ReceiptParsingError.SERVER_ERROR,
  BAD_REQUEST: ReceiptParsingError.UNREADABLE_IMAGE,
  API_ERROR: ReceiptParsingError.API_ERROR,
};

/**
 * Where the receipt API lives. EXPO_PUBLIC_API_URL wins; in development we fall back
 * to the local dev server (`npm run dev` at the repo root) on the machine running Metro.
 */
export function getApiBaseUrl(): string | null {
  const fromEnv = process.env.EXPO_PUBLIC_API_URL?.trim();
  if (fromEnv) return fromEnv.replace(/\/+$/, "");
  if (!__DEV__) return null;
  if (Platform.OS === "web") return `http://localhost:${API.DEV_PORT}`;
  const host = Constants.expoConfig?.hostUri?.split(":")[0];
  return host ? `http://${host}:${API.DEV_PORT}` : null;
}

class ReceiptService {
  async parseReceiptImage(
    base64Image: string,
    mimeType: string = API.DEFAULT_MIME_TYPE
  ): Promise<ParseResult> {
    const baseUrl = getApiBaseUrl();
    if (!baseUrl) {
      return {
        success: false,
        error: "The receipt service isn't set up. Set EXPO_PUBLIC_API_URL.",
        errorType: ReceiptParsingError.SERVER_ERROR,
      };
    }

    const controller = new AbortController();
    const timer = setTimeout(() => controller.abort(), API.TIMEOUT_MS);

    try {
      const response = await fetch(`${baseUrl}/api/parse-receipt`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ image: base64Image, mimeType }),
        signal: controller.signal,
      });

      const body = await response.json().catch(() => null);
      if (response.ok && body?.success && body.data) {
        return { success: true, data: body.data as ParsedReceiptData };
      }

      const error: string = body?.error ?? `The receipt service replied with ${response.status}.`;
      errorHandler.logError(ErrorType.API, error, undefined, "ReceiptService.parseReceiptImage");
      return {
        success: false,
        error,
        errorType: ERROR_TYPES[body?.errorType] ?? ReceiptParsingError.API_ERROR,
      };
    } catch (error) {
      const timedOut = error instanceof Error && error.name === "AbortError";
      errorHandler.logError(
        ErrorType.NETWORK,
        timedOut ? "Receipt request timed out" : "Receipt request failed",
        error instanceof Error ? error : undefined,
        "ReceiptService.parseReceiptImage"
      );
      return {
        success: false,
        error: timedOut
          ? "This is taking too long. Please try again."
          : "We couldn't reach the receipt service. Check your connection and try again.",
        errorType: ReceiptParsingError.NETWORK_ERROR,
      };
    } finally {
      clearTimeout(timer);
    }
  }
}

export const receiptService = new ReceiptService();
