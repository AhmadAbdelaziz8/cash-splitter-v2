import { Image } from "react-native";

const ICONS = {
  back: require("../../../assets/icons/back.png"),
  camera: require("../../../assets/icons/camera.png"),
  check: require("../../../assets/icons/check.png"),
  clock: require("../../../assets/icons/clock.png"),
  close: require("../../../assets/icons/close.png"),
  flip: require("../../../assets/icons/flip.png"),
  image: require("../../../assets/icons/image.png"),
  minus: require("../../../assets/icons/minus.png"),
  offline: require("../../../assets/icons/offline.png"),
  pencil: require("../../../assets/icons/pencil.png"),
  plus: require("../../../assets/icons/plus.png"),
  receipt: require("../../../assets/icons/receipt.png"),
  share: require("../../../assets/icons/share.png"),
};

export type IconName = keyof typeof ICONS;

interface IconProps {
  name: IconName;
  color: string;
  size?: number;
}

/** Small tinted PNGs, drawn by scripts/make_assets.py. They replace a 1 MB SVG library. */
export function Icon({ name, color, size = 24 }: IconProps) {
  return (
    <Image
      source={ICONS[name]}
      accessible={false}
      fadeDuration={0}
      style={{ width: size, height: size, tintColor: color }}
    />
  );
}
