"use client";
import Link from "next/link";
import { useRef, useState, type PointerEvent } from "react";
import { Icon } from "@/components/marks";
import { RULES } from "./content";
import { GlowCard, Seal } from "./pieces";
import { IPhone, PassView } from "./device";
import { useReducedMotion } from "./hooks";

/** Three reasons the proof can be believed. The middle one carries the glow. */
export function Trust() {
  return (
    <section aria-labelledby="trust-title" className="px-4 pt-28 sm:px-8 sm:pt-40">
      <div className="mx-auto max-w-[1180px]">
        <div className="text-center">
          <h2 id="trust-title" className="headline mx-auto max-w-[18ch] text-[2.6rem] sm:text-[3.6rem]">Built so the proof can be believed</h2>
          <p className="mx-auto mt-4 max-w-xl text-lg text-muted">A proof is only worth something if nobody can talk it into saying more than it saw.</p>
        </div>
        <div className="mt-14 grid gap-4 md:grid-cols-3">
          <Card title="Real tests decide, not AI" text="AI writes the rules and explains failures. Whether a rule held is decided only by what the live app actually showed a pretend user.">
            <div className="grid gap-2">
              <p className="flex items-center gap-3 rounded-xl bg-white px-3 py-2.5 text-sm"><Icon name="spark" size={16} className="text-rust" /> AI drafts the rules</p>
              <p className="flex items-center gap-3 rounded-xl bg-white px-3 py-2.5 text-sm"><Icon name="eye" size={16} className="text-ink" /> The live app decides</p>
              <p className="flex items-center gap-3 rounded-xl bg-white px-3 py-2.5 text-sm"><Icon name="user" size={16} className="text-ink" /> You approve every rule</p>
            </div>
          </Card>
          <GlowCard glow={6} className="flex flex-col rounded-[28px] p-3 text-white">
            <div className="grid h-52 place-items-center">
              <span className="frost grid h-24 w-24 place-items-center rounded-full text-rust">
                <Icon name="eye" size={40} />
              </span>
            </div>
            <div className="p-5 pt-2">
              <h3 className="headline text-[1.6rem]">It looks. It never touches.</h3>
              <p className="mt-2 text-white/85">Every check only reads. FORGE never adds, changes or deletes anything in your client&rsquo;s app, and never floods it with traffic.</p>
            </div>
          </GlowCard>
          <Card title="Honest about what it didn't test" text="If there's nothing to compare, a rule is marked Not tested and listed on the Passport. It is never quietly counted as a pass.">
            <div className="grid gap-2 text-sm">
              <p className="flex items-center justify-between rounded-xl bg-white px-3 py-2.5">Rules that held <span className="font-semibold text-pass">5</span></p>
              <p className="flex items-center justify-between rounded-xl bg-white px-3 py-2.5">Not tested, and why <span className="font-semibold text-muted">1</span></p>
              <p className="flex items-center justify-between rounded-xl bg-white px-3 py-2.5">Private details shown <span className="font-semibold text-ink">None</span></p>
            </div>
          </Card>
        </div>
      </div>
    </section>
  );
}

function Card({ title, text, children }: { title: string; text: string; children: React.ReactNode }) {
  return (
    <article className="flex flex-col rounded-[28px] bg-paper p-3">
      <div className="grid h-52 content-center rounded-[22px] bg-paper-2 p-5">{children}</div>
      <div className="p-5 pt-6">
        <h3 className="headline text-[1.6rem]">{title}</h3>
        <p className="mt-2 text-muted">{text}</p>
      </div>
    </article>
  );
}

const NOTES = [
  { text: "6 promises held", icon: "check" as const, tone: "text-pass", pos: "left-[3%] top-[22%]", depth: 18 },
  { text: "One link, no login", icon: "link" as const, tone: "text-ink", pos: "right-[3%] top-[46%]", depth: 28 },
  { text: "Tested 16 Dec 2026", icon: "clock" as const, tone: "text-ink", pos: "left-[3%] bottom-[22%]", depth: 24 },
  { text: "Gaps listed, never hidden", icon: "dash" as const, tone: "text-muted", pos: "right-[3%] bottom-[10%]", depth: 14 },
];

/** A black and white split: the words on the left, the client's phone and the seal on the right. */
export function PassportShowcase() {
  const reduced = useReducedMotion();
  const [tilt, setTilt] = useState({ x: 0, y: 0 });
  const box = useRef<HTMLDivElement>(null);
  const move = (e: PointerEvent<HTMLDivElement>) => {
    if (reduced || e.pointerType !== "mouse" || !box.current) return;
    const r = box.current.getBoundingClientRect();
    setTilt({ x: (e.clientX - r.left) / r.width - 0.5, y: (e.clientY - r.top) / r.height - 0.5 });
  };
  return (
    <section id="passport" aria-labelledby="passport-title" className="scroll-mt-24 px-2 pt-28 sm:px-3 sm:pt-40">
      <div className="grid overflow-hidden rounded-[28px] sm:rounded-[40px] lg:grid-cols-2">
        <div className="flex flex-col justify-between gap-12 bg-ink px-6 py-14 text-paper sm:px-12 sm:py-20">
          <div>
            <h2 id="passport-title" className="headline max-w-[12ch] text-[2.6rem] sm:text-[4rem]">What your client opens</h2>
            <p className="mt-5 max-w-md text-lg text-board-muted">
              One link, made for someone who will never read code. It says what was checked, on which version of the app, and how it went.
            </p>
          </div>
          <ul className="grid gap-4">
            {["Every promise in plain words: held, broke or not tested", "No private details and no technical evidence, ever", "Checks itself each time it's opened"].map((t) => (
              <li key={t} className="flex items-start gap-3 text-lg">
                <span className="mt-1 grid h-6 w-6 shrink-0 place-items-center rounded-full bg-accent-strong text-white"><Icon name="check" size={13} /></span>
                {t}
              </li>
            ))}
          </ul>
          <Link href="/demo/tour" className="pill-btn pill-accent group self-start">
            Issue one in the demo
            <span className="nub bg-white/20"><Icon name="arrow" size={14} /></span>
          </Link>
        </div>

        <div
          ref={box}
          onPointerMove={move}
          onPointerLeave={() => setTilt({ x: 0, y: 0 })}
          className="dots relative grid min-h-[44rem] place-items-center overflow-hidden bg-[#f3f1ec] px-4 pb-16 pt-32 sm:py-20"
        >
          <div aria-hidden className="absolute left-1/2 top-1/2 h-[30rem] w-[30rem] -translate-x-1/2 -translate-y-1/2 rounded-full bg-white blur-2xl" />
          <div className="relative transition-transform duration-300 ease-out" style={{ transform: `translate(${tilt.x * -10}px, ${tilt.y * -10}px)` }}>
            <IPhone width={286} finish="orange" label="The client's phone, showing their Proof Passport">
              <PassView status="current" rows={RULES.map((t) => ({ text: t, state: "held" as const }))} />
            </IPhone>
          </div>
          <div className="absolute right-[4%] top-[5%] transition-transform duration-300 ease-out" style={{ transform: `translate(${tilt.x * 26}px, ${tilt.y * 26}px)` }}>
            <div className="bob origin-top-right scale-[0.7] sm:scale-100"><Seal size={150} /></div>
          </div>
          {NOTES.map((n, i) => (
            <p
              key={n.text}
              className={`frost absolute hidden items-center gap-2 rounded-full px-4 py-2.5 text-sm font-medium transition-transform duration-300 ease-out sm:flex ${n.pos}`}
              style={{ transform: `translate(${tilt.x * n.depth}px, ${tilt.y * n.depth}px)`, animationDelay: `${i * 0.8}s` }}
            >
              <Icon name={n.icon} size={15} className={n.tone} /> {n.text}
            </p>
          ))}
        </div>
      </div>
    </section>
  );
}
