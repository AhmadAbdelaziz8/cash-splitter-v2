import { router } from "expo-router";
import { useReceipt } from "@/lib/receipt";

/** Drops this photo and goes back to the camera. */
export function useRetake() {
  const { reset } = useReceipt();

  return () => {
    reset();
    router.dismissTo("/camera");
  };
}
