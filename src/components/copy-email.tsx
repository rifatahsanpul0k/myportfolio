"use client";
import { useEffect, useRef, useState } from "react";
import { Icon } from "./icon";
import { Button } from "./controls";
export function CopyEmail({ email }: { email: string }) {
  const [status, setStatus] = useState("");
  const [copying, setCopying] = useState(false);
  const pending = useRef(false);
  const timeout = useRef<ReturnType<typeof setTimeout> | null>(null);
  useEffect(
    () => () => {
      if (timeout.current) clearTimeout(timeout.current);
    },
    [],
  );
  async function copy() {
    if (pending.current) return;
    pending.current = true;
    setCopying(true);
    try {
      await navigator.clipboard.writeText(email);
      setStatus("Email copied");
    } catch {
      setStatus("Please select the email above to copy it.");
    } finally {
      pending.current = false;
      setCopying(false);
    }
    if (timeout.current) clearTimeout(timeout.current);
    timeout.current = setTimeout(() => setStatus(""), 3500);
  }
  return (
    <div className="copy-row">
      <Button
        variant="tertiary"
        onClick={copy}
        loading={copying}
        loadingLabel="Copying…"
      >
        <Icon name={status === "Email copied" ? "check" : "copy"} size={15} />{" "}
        Copy email address
      </Button>
      <span role="status" className="copy-status">
        {status}
      </span>
    </div>
  );
}
