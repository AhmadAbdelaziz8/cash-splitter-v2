import Svg, { Path } from "react-native-svg";
import { GLYPHS, type IconName } from "./glyphs";

export interface IconProps {
  name: IconName;
  color: string;
  /** Square size in px. */
  size?: number;
}

/** One glyph from the app's own set, drawn as a single 2px round stroke. */
export function Icon({ name, color, size = 24 }: IconProps) {
  return (
    <Svg width={size} height={size} viewBox="0 0 24 24" pointerEvents="none">
      <Path
        d={GLYPHS[name]}
        fill="none"
        stroke={color}
        strokeWidth={2}
        strokeLinecap="round"
        strokeLinejoin="round"
      />
    </Svg>
  );
}
