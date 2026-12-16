"use client";
import { useState, type ReactNode } from "react";
import { Icon } from "@/components/marks";
import { Face } from "./device";
import { Go, SectionHead } from "./ui";

type Case = {
  title: string;
  who: string;
  tint: string;
  promises: [string, string, string];
  rows: [ReactNode, ReactNode, ReactNode];
};

const Row = ({ a, b, face }: { a: string; b: string; face?: string }) => (
  <span className="flex items-center gap-1.5 rounded-[6px] bg-white/80 px-1.5 py-1">
    {face ? <Face name={face} size={13} /> : <span className="h-[11px] w-[11px] rounded-full bg-ink/15" />}
    <span className="truncate font-medium">{a}</span>
    <span className="ml-auto shrink-0 text-ink/50">{b}</span>
  </span>
);

const CASES: Case[] = [
  {
    title: "Tutoring portal",
    who: "Parents, tutors and children",
    tint: "#f6d9cc",
    promises: ["Parents see only their own children", "Tutor notes stay with tutors", "Nothing without signing in"],
    rows: [<Row key="a" a="Tobi" b="Grade 4" face="Parent A" />, <Row key="b" a="Zara" b="Grade 2" face="Parent B" />, <Row key="c" a="Notes" b="Tutor" face="Tutor" />],
  },
  {
    title: "Clinic bookings",
    who: "Patients, doctors and staff",
    tint: "#d7e8e1",
    promises: ["Patients see only their own visits", "Doctors' notes stay private", "Only staff see the full diary"],
    rows: [<Row key="a" a="Mon 9:00" b="Check-up" />, <Row key="b" a="Mon 9:30" b="Dental" />, <Row key="c" a="Tue 11:00" b="Follow-up" />],
  },
  {
    title: "Gym members",
    who: "Members, coaches and the owner",
    tint: "#e2def3",
    promises: ["Members see only their own plan", "Coaches can't see payments", "Only the owner sees takings"],
    rows: [<Row key="a" a="Strength" b="3x week" />, <Row key="b" a="Coach Ama" b="Tue" />, <Row key="c" a="Plan" b="Paid" />],
  },
  {
    title: "Online shop",
    who: "Customers, staff and the owner",
    tint: "#f1e6c8",
    promises: ["Customers see only their own orders", "Only staff see home addresses", "Nothing without signing in"],
    rows: [<Row key="a" a="Order 1042" b="Sent" />, <Row key="b" a="Order 1043" b="Packed" />, <Row key="c" a="Order 1044" b="New" />],
  },
];

/** A tiny app screen, peeking out of the folder. */
function MiniScreen({ c, n }: { c: Case; n: number }) {
  return (
    <span className="block h-full w-full overflow-hidden rounded-[14px] border border-white/70 p-2 text-[8px] leading-tight text-ink sm:p-2.5 sm:text-[9.5px]" style={{ background: c.tint }}>
      <span className="mb-2 flex items-center gap-1.5">
        <span className="h-2 w-2 rounded-full bg-ink/45" />
        <span className="truncate font-semibold">{c.title}</span>
      </span>
      <span className="grid gap-1 sm:gap-1.5">
        {c.rows.map((r, i) => (
          <span key={i} style={{ opacity: i <= n ? 1 : 0.55 }}>
            {r}
          </span>
        ))}
      </span>
    </span>
  );
}

const FAN = [
  { rest: "translate(-62%, 9%) rotate(-8deg)", open: "translate(-88%, -2%) rotate(-14deg)" },
  { rest: "translate(-50%, 0%)", open: "translate(-50%, -10%)" },
  { rest: "translate(-38%, 9%) rotate(8deg)", open: "translate(-12%, -2%) rotate(14deg)" },
];

function Folder({ c, i }: { c: Case; i: number }) {
  const [open, setOpen] = useState(false);
  const panelId = `case-${i}`;
  return (
    <li className="relative aspect-[1/1.04] overflow-hidden rounded-[28px] bg-paper-2 lg:aspect-[4/3.1]">
      <button
        type="button"
        aria-expanded={open}
        aria-controls={panelId}
        onClick={() => setOpen((o) => !o)}
        className="group absolute inset-0 text-left focus-visible:outline-offset-[-4px]"
      >
        <span className="sr-only">{`${c.title}: ${open ? "hide" : "show"} its promises`}</span>

        {/* the folder sits low in the card */}
        <span aria-hidden className="absolute inset-x-[7%] bottom-[7%] top-[8%] block">
          {/* three screens peek out of it, and fan out on hover or when open */}
          {FAN.map((f, n) => (
            <span
              key={n}
              className={`absolute left-1/2 top-0 block h-[66%] w-[46%] transition-transform duration-700 ease-[cubic-bezier(0.16,1,0.3,1)] ${
                open ? "[transform:var(--open)]" : "[transform:var(--rest)] group-hover:[transform:var(--open)]"
              }`}
              style={{ ["--rest" as string]: f.rest, ["--open" as string]: f.open, zIndex: n === 1 ? 2 : 1 }}
            >
              <MiniScreen c={c} n={n} />
            </span>
          ))}

          {/* the folder's front, with its tab */}
          <span className={`absolute inset-x-0 bottom-0 z-10 block h-[50%] transition-transform duration-700 ease-[cubic-bezier(0.16,1,0.3,1)] ${open ? "" : "group-hover:translate-y-[6px]"}`}>
            <span className="absolute -top-[2.1rem] left-0 block h-[2.6rem] w-[48%] rounded-t-[18px] bg-white" />
            <span className="absolute inset-0 block rounded-[20px] rounded-tl-none bg-white" />
          </span>
        </span>

        {/* words on the front: half the folder (85% of the card) is 42.5% of the card, plus the tab */}
        <span
          className={`absolute inset-x-[7%] bottom-[7%] z-20 flex h-[calc(42.5%+2.1rem)] flex-col px-5 pb-4 pt-3 transition-transform duration-700 ease-[cubic-bezier(0.16,1,0.3,1)] sm:px-6 sm:pb-5 ${
            open ? "" : "group-hover:translate-y-[6px]"
          }`}
        >
          <span className="block text-[1.12rem] font-semibold leading-tight tracking-[-0.01em] sm:text-[1.22rem]">{c.title}</span>
          <span className="mt-2 grid">
            <span className={`col-start-1 row-start-1 text-[0.85rem] text-muted transition-[opacity,transform] duration-500 ${open ? "-translate-y-1 opacity-0" : "opacity-100"}`}>{c.who}</span>
            <span
              id={panelId}
              className={`col-start-1 row-start-1 grid content-start gap-1.5 transition-[opacity,transform] duration-500 ease-[cubic-bezier(0.16,1,0.3,1)] ${open ? "translate-y-0 opacity-100" : "translate-y-2 opacity-0"}`}
            >
              {c.promises.map((p) => (
                <span key={p} className="flex items-start gap-2 text-[0.84rem] leading-snug sm:text-[0.9rem]">
                  <Icon name="check" size={15} className="mt-[1px] text-pass-mark" />
                  {p}
                </span>
              ))}
            </span>
          </span>

          <span className="mt-auto flex items-center justify-between pt-2">
            <span className="font-mono text-[0.7rem] text-muted">3 promises</span>
            <span
              aria-hidden
              className={`grid h-10 w-10 place-items-center rounded-full transition-[background-color,transform] duration-500 ease-[cubic-bezier(0.16,1,0.3,1)] ${
                open ? "rotate-45 bg-accent-strong text-white" : "bg-ink text-white group-hover:-rotate-45"
              }`}
            >
              <Icon name={open ? "plus" : "arrow"} size={17} />
            </span>
          </span>
        </span>
      </button>
    </li>
  );
}

export function UseCases() {
  return (
    <section aria-labelledby="cases-title" className="mx-auto max-w-[1200px] px-5 pt-28 sm:px-8 sm:pt-40">
      <SectionHead
        id="cases-title"
        label="Made for"
        title={
          <>
            Apps clients
            <br />
            trust you with.
          </>
        }
        text="Every app makes promises to the people who use it. Tap one to see them."
        link={<Go href="/demo/tour">Try the tutoring one</Go>}
      />
      <ul className="mt-12 grid gap-4 sm:mt-16 sm:grid-cols-2 sm:gap-5">
        {CASES.map((c, i) => (
          <Folder key={c.title} c={c} i={i} />
        ))}
      </ul>
    </section>
  );
}
