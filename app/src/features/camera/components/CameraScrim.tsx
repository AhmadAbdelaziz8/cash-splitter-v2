import { View } from "react-native";

/** Top to bottom, so the controls sit on the darkest band. */
const BANDS = [
  "bg-black/5",
  "bg-black/10",
  "bg-black/15",
  "bg-black/20",
  "bg-black/25",
  "bg-black/30",
  "bg-black/35",
  "bg-black/40",
] as const;

/** A 160px fade to black behind the bottom controls, built from Views. */
export function CameraScrim() {
  return (
    <View pointerEvents="none" className="absolute bottom-0 left-0 right-0 h-40">
      {BANDS.map((band) => (
        <View key={band} className={`flex-1 ${band}`} />
      ))}
    </View>
  );
}
