import * as ImagePicker from "expo-image-picker";
import { Alert } from "react-native";
import { storeReceiptImage } from "@/lib/utils/file-utils";

/** Opens the system photo picker (needs no permission). Null when nothing was picked. */
export async function pickReceiptPhoto(): Promise<string | null> {
  try {
    const result = await ImagePicker.launchImageLibraryAsync({ mediaTypes: ["images"], quality: 0.8 });
    return result.canceled ? null : await storeReceiptImage(result.assets[0].uri);
  } catch {
    Alert.alert("Couldn’t open that photo", "Try another one.");
    return null;
  }
}
