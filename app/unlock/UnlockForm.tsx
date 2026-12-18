"use client";
import { useRouter, useSearchParams } from "next/navigation";
import { useState } from "react";
import { Button, ErrorNote, api } from "@/components/ui";

export function UnlockForm() {
  const router = useRouter();
  const params = useSearchParams();
  const [passcode, setPasscode] = useState("");
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");
  const next = params.get("next");
  const target = next && next.startsWith("/") && !next.startsWith("//") ? next : "/projects";

  return (
    <form
      className="mt-8"
      onSubmit={async (e) => {
        e.preventDefault();
        setBusy(true);
        setError("");
        try {
          await api("/api/unlock", { json: { passcode } });
          router.replace(target);
          router.refresh();
        } catch (err) {
          setError(err instanceof Error ? err.message : "Couldn't unlock.");
          setBusy(false);
        }
      }}
    >
      <label htmlFor="passcode" className="field-label">Passcode</label>
      <input
        id="passcode"
        type="password"
        autoComplete="current-password"
        className="input"
        value={passcode}
        aria-invalid={!!error}
        aria-describedby={error ? "passcode-error" : undefined}
        onChange={(e) => setPasscode(e.target.value)}
        required
        autoFocus
      />
      <div id="passcode-error"><ErrorNote>{error}</ErrorNote></div>
      <Button type="submit" className="mt-6 w-full" busy={busy} busyLabel="Unlocking…">
        Unlock the dashboard
      </Button>
    </form>
  );
}
