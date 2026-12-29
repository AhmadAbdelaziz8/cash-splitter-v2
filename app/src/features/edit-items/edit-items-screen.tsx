import { useReceipt } from "@/lib/receipt";
import { ItemsScreen } from "./items-screen";
import { ReadingErrorScreen } from "./reading-error-screen";
import { ReadingScreen } from "./reading-screen";

/** One route, three moments: reading the photo, something went wrong, checking the items. */
export function EditItemsScreen() {
  const { isReading, readingError } = useReceipt();

  if (isReading) return <ReadingScreen />;
  if (readingError) return <ReadingErrorScreen error={readingError} />;
  return <ItemsScreen />;
}
