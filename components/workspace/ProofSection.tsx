import Link from "next/link";
import { Icon, StatusMark } from "@/components/marks";
import { CopyButton } from "@/components/ui";
import { Section } from "./Section";
import type { Proof, ProjectStatus } from "@/lib/types";

export function ProofSection({ proof, status, reason, origin, base = "" }: { proof: Proof | null; status: ProjectStatus; reason: string; origin: string; base?: string }) {
  const url = proof ? `${origin}${base}/p/${proof.slug}` : "";
  return (
    <Section id="proof" title="Proof Passport" intro="The page you send the client. It checks the live app every time it opens.">
      {!proof ? (
        <p className="text-muted">No proof yet. A run where every approved rule holds can issue one.</p>
      ) : (
        <div className="grid gap-5">
          <div>
            <StatusMark status={status} className="text-lg" />
            <p className="mt-1 text-muted">{reason}</p>
          </div>
          <div className="flex flex-wrap items-center gap-3">
            <Link href={`${base}/p/${proof.slug}`} className="btn btn-primary" target="_blank">
              Open the Passport
              <Icon name="external" size={16} />
            </Link>
            <CopyButton text={url} label="Copy the client's link" copiedLabel="Link copied" />
          </div>
          <p className="text-sm text-muted">
            Release <span className="hash text-ink">{proof.release_fingerprint}</span>, issued {new Date(proof.created_at).toLocaleString("en-GB", { day: "numeric", month: "long", hour: "2-digit", minute: "2-digit" })}.
          </p>
        </div>
      )}
    </Section>
  );
}
