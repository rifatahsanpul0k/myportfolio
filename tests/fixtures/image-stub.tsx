/* eslint-disable @next/next/no-img-element -- Isolated browser fixture, not production image delivery. */
import type { ImageProps } from "next/image";
// Next image delivery is tested separately; this isolates native dialog behavior.
export default function ImageStub({ alt }: ImageProps) {
  return (
    <img
      alt={alt}
      width={600}
      height={400}
      style={{ width: "100%", height: "100%", objectFit: "contain" }}
      src="data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' width='600' height='400'%3E%3Crect width='600' height='400' fill='%23214c37'/%3E%3C/svg%3E"
    />
  );
}
