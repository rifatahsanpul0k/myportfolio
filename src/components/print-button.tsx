"use client";
import { Icon } from "./icon";
export function PrintButton() {
  return (
    <button className="button secondary" onClick={() => window.print()}>
      Print résumé <Icon name="external" size={17} />
    </button>
  );
}
