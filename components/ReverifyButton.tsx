"use client";
import { useForge } from "@/components/ForgeClient";
import { useRouter } from "next/navigation";
import { useState } from "react";
import { Button, ErrorNote } from "./ui";
import { Icon } from "./marks";
import type { Run } from "@/lib/types";

// Shown on the Passport only to the freelancer (dashboard session). Runs every approved rule again;
// if they all hold, a new proof is issued for the live release.
export function ReverifyButton({ projectId }: { projectId: string }) {
  const { api } = useForge();
  const router = useRouter();
  const [state, setState] = useState<"idle" | "running">("idle");
  const [error, setError] = useState("");
  return (
    <div>
      <Button
        type="button"
        variant="secondary"
        busy={state === "running"}
        busyLabel="Re-verifying the live release…"
        onClick={async () => {
          setState("running");
          setError("");
          try {
            const { run } = await api<{ run: Run }>(`/api/projects/${projectId}/runs`, { json: { reverify: true } });
            for (let i = 0; i < 90; i++) {
              await new Promise((r) => setTimeout(r, 1000));
              const { run: r } = await api<{ run: Run }>(`/api/runs/${run.id}`);
              if (r.status !== "running") break;
            }
            router.refresh();
          } catch (e) {
            setError(e instanceof Error ? e.message : "Couldn't re-verify.");
          } finally {
            setState("idle");
          }
        }}
      >
        <Icon name="refresh" size={16} />
        Re-verify
      </Button>
      <ErrorNote>{error}</ErrorNote>
    </div>
  );
}
