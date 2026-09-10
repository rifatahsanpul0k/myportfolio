import Link from "next/link";
import { Icon } from "@/components/icon";
export default function NotFound() {
  return (
    <div className="error-page wrap">
      <p className="eyebrow">404 / A SMALL DETOUR</p>
      <h1>
        This page is
        <br />
        <em>off the map.</em>
      </h1>
      <p>
        The page you’re looking for may have moved. There’s plenty more to
        explore from here.
      </p>
      <Link href="/" className="button primary">
        Back to home <Icon name="arrow" size={18} />
      </Link>
    </div>
  );
}
