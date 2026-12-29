import * as FileSystem from "expo-file-system/legacy";
import { Platform } from "react-native";

const isWeb = Platform.OS === "web";
const CACHE_DIR = FileSystem.cacheDirectory ?? "";
/** Receipt photos live here only until they're read; the folder is cleared at every launch. */
const RECEIPTS_DIR = CACHE_DIR + "receipts/";

const isInside = (dir: string, uri: string) =>
  !isWeb && !!dir && uri.startsWith(dir) && !uri.includes("..");

/** True for a photo this app stored in the receipts folder (web: the picker's blob/data URI). */
export const isReceiptUri = (uri: string): boolean =>
  isWeb ? uri.startsWith("blob:") || uri.startsWith("data:") : isInside(RECEIPTS_DIR, uri);

/** Moves a camera or picker photo into the receipts folder (copies it if it isn't ours). */
export const storeReceiptImage = async (uri: string): Promise<string> => {
  if (isWeb) return uri;

  await FileSystem.makeDirectoryAsync(RECEIPTS_DIR, { intermediates: true });
  const target = `${RECEIPTS_DIR}${Date.now()}.jpg`;
  const relocate = isInside(CACHE_DIR, uri) ? FileSystem.moveAsync : FileSystem.copyAsync;
  await relocate({ from: uri, to: target });
  return target;
};

/** Deletes a stored receipt photo; anything outside the receipts folder is left alone. */
export const deleteImageFile = (uri: string) => deleteInside(RECEIPTS_DIR, uri);

/** Deletes a temp file the app wrote to its cache; anything else is left alone. */
export const deleteCacheFile = (uri: string) => deleteInside(CACHE_DIR, uri);

/** Deletes every leftover receipt photo. Run once at launch. */
export const clearReceiptImages = () => deleteInside(RECEIPTS_DIR, RECEIPTS_DIR);

async function deleteInside(dir: string, uri: string): Promise<void> {
  if (!isInside(dir, uri)) return;
  try {
    await FileSystem.deleteAsync(uri, { idempotent: true });
  } catch (error) {
    if (__DEV__) console.error("Failed to delete file:", uri, error);
  }
}
