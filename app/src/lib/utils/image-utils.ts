import { ImageManipulator, SaveFormat } from "expo-image-manipulator";
import { IMAGES } from "@/lib/constants/app-constants";
import { deleteCacheFile } from "@/lib/utils/file-utils";

/**
 * Shrinks a receipt photo and returns it as base64 JPEG.
 * Keeps uploads small (well under the API's size limit) while text stays readable.
 */
export const parseImage = async (imageUri: string): Promise<string> => {
  if (!imageUri) {
    throw new Error("Image URI is required");
  }

  try {
    const original = await ImageManipulator.manipulate(imageUri).renderAsync();
    const image =
      original.width > IMAGES.UPLOAD_MAX_WIDTH
        ? await ImageManipulator.manipulate(original)
            .resize({ width: IMAGES.UPLOAD_MAX_WIDTH })
            .renderAsync()
        : original;
    const result = await image.saveAsync({
      format: SaveFormat.JPEG,
      compress: IMAGES.UPLOAD_QUALITY,
      base64: true,
    });
    await deleteCacheFile(result.uri);
    if (!result.base64) throw new Error("No image data was produced");
    return result.base64;
  } catch (error) {
    const errorMessage = error instanceof Error ? error.message : String(error);
    if (__DEV__) {
      console.error("Error in parseImage:", error);
    }
    throw new Error(`Couldn't prepare the photo: ${errorMessage}`);
  }
};
