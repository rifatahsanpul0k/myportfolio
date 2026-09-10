import type { ImageProps } from "next/image";
import Image from "./image-stub";

export function CldImage(props: ImageProps) {
  return <Image {...props} alt={props.alt ?? ""} />;
}
