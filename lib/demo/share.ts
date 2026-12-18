// A demo Passport that travels inside its own link.
// The guided demo runs in the visitor's browser, so there is no server copy of its Passport to
// look up. The link carries what the Passport showed when it was made: the version tested, the
// status at that moment, and how each of the demo's own promises came out. It names promises by
// position and never carries free text, so a link can only say what the demo itself could.
import { DEMO_RULE_TEXTS, fingerprintOf } from "./world";

export type SharedStatus = "current" | "out_of_date" | "broken";
export type SharedRowState = "held" | "broke" | "untested";

export interface SharedPassport {
  release: number;
  fingerprint: string;
  status: SharedStatus;
  rows: { text: string; state: SharedRowState }[];
  /** When the release was tested and the proof issued (ISO). */
  testedAt: string;
  /** When the link was made, which is the moment its status describes (ISO). */
  sentAt: string;
}

const STATUS_CODE: Record<SharedStatus, string> = { current: "c", out_of_date: "o", broken: "b" };
const ROW_CODE: Record<SharedRowState, string> = { held: "h", broke: "x", untested: "u" };
const EARLIEST = Date.UTC(2026, 0, 1);

/** The version number the demo shows for a release ID ("Version 2"), or null. */
export function releaseNumberOf(fingerprint: string): number | null {
  for (let n = 1; n <= 24; n++) if (fingerprintOf(n) === fingerprint) return n;
  return null;
}

const secs36 = (iso: string | number) => Math.floor(new Date(iso).getTime() / 1000).toString(36);

/** The short code for a demo Passport, or null if it holds something the demo can't name. */
export function encodeShared(p: {
  fingerprint: string;
  status: SharedStatus;
  rows: { text: string; state: SharedRowState }[];
  testedAt: string;
  sentAt: string | number;
}): string | null {
  const release = releaseNumberOf(p.fingerprint);
  if (!release) return null;
  if (p.rows.some((r) => !DEMO_RULE_TEXTS.includes(r.text))) return null;
  const states = DEMO_RULE_TEXTS.map((t) => {
    const row = p.rows.find((r) => r.text === t);
    return row ? ROW_CODE[row.state] : "-";
  }).join("");
  if (!/[hxu]/.test(states)) return null;
  return `${release.toString(36)}${STATUS_CODE[p.status]}${states}.${secs36(p.testedAt)}.${secs36(p.sentAt)}`;
}

/** Reads a code back. Anything malformed, out of range or self-contradicting gives null. */
export function decodeShared(code: string, now = Date.now()): SharedPassport | null {
  const re = new RegExp(`^([1-9a-o])([cob])([hxu-]{${DEMO_RULE_TEXTS.length}})\\.([0-9a-z]{6,7})\\.([0-9a-z]{6,7})$`);
  const m = re.exec(code);
  if (!m) return null;
  const [, rel, st, states, t1, t2] = m as unknown as [string, string, string, string, string, string];
  const release = parseInt(rel, 36);
  const status = (Object.keys(STATUS_CODE) as SharedStatus[]).find((k) => STATUS_CODE[k] === st);
  const tested = parseInt(t1, 36) * 1000;
  const sent = parseInt(t2, 36) * 1000;
  if (!status || release < 1 || release > 24) return null;
  if (tested < EARLIEST || sent < tested - 60_000 || sent > now + 86_400_000) return null;
  const broke = states.includes("x");
  // A proof is only issued when nothing failed, so a promise can only show as broken on a Broken Passport.
  if ((status === "broken") !== broke) return null;
  const rows: SharedPassport["rows"] = [];
  [...states].forEach((c, i) => {
    const text = DEMO_RULE_TEXTS[i];
    const state = (Object.keys(ROW_CODE) as SharedRowState[]).find((k) => ROW_CODE[k] === c);
    if (text && state) rows.push({ text, state });
  });
  if (!rows.length) return null;
  return {
    release,
    fingerprint: fingerprintOf(release),
    status,
    rows,
    testedAt: new Date(tested).toISOString(),
    sentAt: new Date(sent).toISOString(),
  };
}
