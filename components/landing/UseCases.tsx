import { Icon } from "@/components/marks";
import { Face } from "./device";
import { Go, SectionHead } from "./ui";

/**
 * Example client apps a freelancer might build in Lovable or Bolt. Each one promises who sees what,
 * and every promise here is one FORGE can check by looking: signed out, as the owner, or as a role.
 */
type Row = { a: string; b: string; face?: string };
type App = {
  kind: string;
  title: string;
  who: string;
  tint: string;
  screen: { label: string; big: string; rows: [Row, Row, Row] };
  promises: [string, string, string];
};

const APPS: App[] = [
  {
    kind: "Edtech",
    title: "School parent portal",
    who: "Parents, tutors and children",
    tint: "#f6dccf",
    screen: {
      label: "My children",
      big: "Tobi, Grade 4",
      rows: [
        { a: "Maths", b: "A", face: "Parent A" },
        { a: "Reading", b: "B+", face: "Parent A" },
        { a: "Next class", b: "Tue 4pm", face: "Tutor" },
      ],
    },
    promises: ["Parents see only their own children", "Tutor notes stay with tutors", "Nothing opens without signing in"],
  },
  {
    kind: "Fintech",
    title: "Savings and payments app",
    who: "Customers and the support team",
    tint: "#d6e9e0",
    screen: {
      label: "Balance",
      big: "\u20a6240,500",
      rows: [
        { a: "Salary", b: "+350,000" },
        { a: "Rent", b: "\u2212120,000" },
        { a: "Airtime", b: "\u22125,000" },
      ],
    },
    promises: ["Customers see only their own money", "Only support sees every account", "Nothing opens without signing in"],
  },
  {
    kind: "Healthtech",
    title: "Clinic booking app",
    who: "Patients, doctors and the front desk",
    tint: "#dde6f4",
    screen: {
      label: "Next visit",
      big: "Mon, 9:00",
      rows: [
        { a: "Check-up", b: "Dr Bello" },
        { a: "Blood test", b: "Results in" },
        { a: "Follow-up", b: "Tue 11:00" },
      ],
    },
    promises: ["Patients see only their own visits", "Doctors' notes stay with doctors", "Only staff see the full diary"],
  },
  {
    kind: "E-commerce",
    title: "Online store",
    who: "Shoppers, staff and the owner",
    tint: "#f2e7c9",
    screen: {
      label: "My orders",
      big: "3 orders",
      rows: [
        { a: "Order 1042", b: "Sent" },
        { a: "Order 1043", b: "Packed" },
        { a: "Order 1044", b: "New" },
      ],
    },
    promises: ["Shoppers see only their own orders", "Only staff see home addresses", "Nothing opens without signing in"],
  },
];

/** A small app screen. The front one is readable; the two behind it are blank, they only give the folder depth. */
function Screen({ app, ghost = false }: { app: App; ghost?: boolean }) {
  if (ghost) {
    return (
      <span className="block h-full w-full rounded-[16px] border border-white/70 p-3" style={{ background: app.tint }}>
        <span className="block h-1.5 w-10 rounded-full bg-ink/15" />
        <span className="mt-2.5 block h-2.5 w-16 rounded-full bg-ink/20" />
      </span>
    );
  }
  return (
    <span className="block h-full w-full overflow-hidden rounded-[16px] border border-white/70 p-3 text-ink" style={{ background: app.tint }}>
      <span className="flex items-center justify-between text-[10px] text-ink/60">
        <span>{app.screen.label}</span>
        <span className="h-1.5 w-6 rounded-full bg-ink/20" />
      </span>
      <span className="mt-1 block truncate text-[15px] font-semibold tracking-[-0.01em]">{app.screen.big}</span>
      <span className="mt-2.5 grid gap-1.5">
        {app.screen.rows.map((r) => (
          <span key={r.a} className="flex items-center gap-2 rounded-[8px] bg-white/80 px-2 py-1 text-[11px] leading-none">
            {r.face ? <Face name={r.face} size={14} /> : <span className="h-3.5 w-3.5 shrink-0 rounded-full bg-ink/12" />}
            <span className="truncate font-medium">{r.a}</span>
            <span className="ml-auto shrink-0 text-ink/55">{r.b}</span>
          </span>
        ))}
      </span>
    </span>
  );
}

const EASE = "duration-700 ease-[cubic-bezier(0.16,1,0.3,1)]";

function Card({ app }: { app: App }) {
  return (
    <li className="group overflow-hidden rounded-[28px] bg-paper-2 p-3 sm:p-4">
      {/* the folder's contents: three screens that fan out on hover. The stage is tall enough that
          every row of the front screen ends above the tab, so nothing is ever cut through. */}
      <div aria-hidden className="relative h-[246px]">
        <span className={`absolute left-1/2 top-8 block h-[170px] w-[56%] -translate-x-[62%] -rotate-[7deg] transition-transform ${EASE} group-hover:-translate-x-[80%] group-hover:-translate-y-1 group-hover:-rotate-[11deg] sm:w-[50%]`}>
          <Screen app={app} ghost />
        </span>
        <span className={`absolute left-1/2 top-8 block h-[170px] w-[56%] -translate-x-[38%] rotate-[7deg] transition-transform ${EASE} group-hover:-translate-x-[20%] group-hover:-translate-y-1 group-hover:rotate-[11deg] sm:w-[50%]`}>
          <Screen app={app} ghost />
        </span>
        <span className={`absolute left-1/2 top-4 block h-[200px] w-[64%] -translate-x-1/2 transition-transform ${EASE} group-hover:-translate-y-2 sm:w-[54%]`}>
          <Screen app={app} />
        </span>
      </div>

      {/* the folder's front: a tab with the kind of app, and the words */}
      <div className="relative z-10 -mt-12">
        <p className="inline-block rounded-t-[16px] bg-white px-4 pb-1 pt-2.5 text-[0.8rem] font-medium text-muted">{app.kind}</p>
        <div className="rounded-[20px] rounded-tl-none bg-white p-5 sm:p-6">
          <h3 className="text-[1.25rem] font-semibold leading-tight tracking-[-0.015em] sm:text-[1.35rem]">{app.title}</h3>
          <p className="mt-1 text-[0.9rem] text-muted">{app.who}</p>
          <ul className="mt-4 grid gap-2 border-t border-line-soft pt-4">
            {app.promises.map((p) => (
              <li key={p} className="flex items-start gap-2.5 text-[0.92rem] leading-snug">
                <Icon name="check" size={16} className="mt-[2px] shrink-0 text-pass-mark" />
                {p}
              </li>
            ))}
          </ul>
        </div>
      </div>
    </li>
  );
}

export function UseCases() {
  return (
    <section aria-labelledby="cases-title" className="mx-auto max-w-[1200px] px-5 pt-20 sm:px-8 sm:pt-36">
      <SectionHead
        id="cases-title"
        label="Made for"
        title={
          <>
            Any client app
            <br />
            with a login.
          </>
        }
        text="Apps you might build in Lovable or Bolt. Each one promises who can see what. FORGE checks those promises."
        link={<Go href="/demo/tour">Try the edtech one</Go>}
      />
      <ul className="mt-10 grid gap-4 sm:mt-14 sm:grid-cols-2 sm:gap-5">
        {APPS.map((app) => (
          <Card key={app.title} app={app} />
        ))}
      </ul>
    </section>
  );
}
