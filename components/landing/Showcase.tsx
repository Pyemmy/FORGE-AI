"use client";
import Link from "next/link";
import { Icon, type IconName } from "@/components/marks";
import { RULES } from "./content";
import { Seal } from "./pieces";
import { IPhone, PassView } from "./device";

const REASONS: { icon: IconName; title: string; text: string }[] = [
  { icon: "check", title: "Real tests decide", text: "A pass means a real check passed. Not an AI guess." },
  { icon: "eye", title: "It only looks", text: "FORGE never changes anything in your client\u2019s app." },
  { icon: "dash", title: "Honest about gaps", text: "Anything not tested is listed. Never hidden." },
];

/** Three reasons the proof can be believed, one line each. */
export function Trust() {
  return (
    <section aria-labelledby="trust-title" className="px-5 pt-32 sm:px-8 sm:pt-44">
      <div className="mx-auto max-w-[1180px]">
        <h2 id="trust-title" className="headline mx-auto max-w-[16ch] text-center text-[2.6rem] sm:text-[3.6rem]">Why clients trust it</h2>
        <ul className="mt-16 grid gap-4 md:grid-cols-3">
          {REASONS.map((r, i) => (
            <li key={r.title} className={`rounded-[28px] p-8 sm:p-10 ${i === 1 ? "bg-accent-strong text-white" : "bg-paper"}`}>
              <span className={`grid h-14 w-14 place-items-center rounded-full ${i === 1 ? "bg-white text-accent-strong" : "bg-white text-ink"}`}>
                <Icon name={r.icon} size={24} />
              </span>
              <h3 className="headline mt-16 text-[1.75rem]">{r.title}</h3>
              <p className={`mt-3 text-lg ${i === 1 ? "text-white/90" : "text-muted"}`}>{r.text}</p>
            </li>
          ))}
        </ul>
      </div>
    </section>
  );
}

/** A black and white split: the words on the left, the client's phone on the right. */
export function PassportShowcase() {
  return (
    <section id="passport" aria-labelledby="passport-title" className="scroll-mt-24 px-2 pt-32 sm:px-3 sm:pt-44">
      <div className="grid overflow-hidden rounded-[28px] sm:rounded-[40px] lg:grid-cols-2">
        <div className="flex flex-col justify-between gap-14 bg-ink px-7 py-16 text-paper sm:px-14 sm:py-24">
          <div>
            <h2 id="passport-title" className="headline max-w-[12ch] text-[2.6rem] sm:text-[4rem]">What your client opens</h2>
            <p className="mt-6 text-lg text-board-muted">One link. No login. Plain words.</p>
          </div>
          <ul className="grid gap-5">
            {["Every promise and how it went", "No private details, ever", "Checks itself each time it\u2019s opened"].map((t) => (
              <li key={t} className="flex items-center gap-3.5 text-lg">
                <span className="grid h-7 w-7 shrink-0 place-items-center rounded-full bg-accent-strong text-white"><Icon name="check" size={14} /></span>
                {t}
              </li>
            ))}
          </ul>
          <Link href="/demo/tour" className="pill-btn pill-accent group self-start">
            Make one in the demo
            <span className="nub bg-white/20"><Icon name="arrow" size={14} /></span>
          </Link>
        </div>

        <div className="relative grid min-h-[40rem] place-items-center overflow-hidden bg-[#f3f1ec] px-4 py-20">
          <IPhone finish="orange" label="The client's phone, showing their Proof Passport" className="[--w:262] sm:[--w:286]">
            <PassView status="current" rows={RULES.map((t) => ({ text: t, state: "held" as const }))} />
          </IPhone>
          <div aria-hidden className="absolute right-[6%] top-[5%] origin-top-right scale-[0.66] sm:scale-100">
            <Seal size={136} />
          </div>
        </div>
      </div>
    </section>
  );
}
