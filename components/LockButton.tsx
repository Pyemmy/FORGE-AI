"use client";
import { useRouter } from "next/navigation";
import { useState } from "react";
import { Icon } from "./marks";

export function LockButton() {
  const router = useRouter();
  const [busy, setBusy] = useState(false);
  return (
    <button
      type="button"
      className="btn btn-quiet"
      disabled={busy}
      onClick={async () => {
        setBusy(true);
        await fetch("/api/lock", { method: "POST" });
        router.replace("/unlock");
      }}
    >
      <Icon name="lock" size={16} />
      Lock
    </button>
  );
}
