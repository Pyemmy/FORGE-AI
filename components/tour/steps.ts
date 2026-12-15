// The guided demo's script. Each step says what's happening, what to do, and
// (for the curious) what FORGE is doing underneath.

export type StepId = "meet" | "add" | "read" | "draft" | "approve" | "run" | "failed" | "fix" | "issue" | "release" | "reverify" | "done";

export interface Step {
  id: StepId;
  title: string;
  body: string;
  /** What the visitor does. */
  move: string;
  /** What FORGE does underneath, in one or two sentences. */
  under?: string;
}

export const STEPS: Step[] = [
  {
    id: "meet",
    title: "Meet your client",
    body: "Brightpath Tutors, a made-up tutoring centre, asked you for a parent portal. You built it in Lovable in an afternoon. Before you hand it over, you'll prove it keeps their rules.",
    move: "Read their brief, then start.",
  },
  {
    id: "add",
    title: "Add the client app",
    body: "FORGE needs three things: who the client is, where the live app is, and what they asked for in their own words.",
    move: "Fill in Brightpath, then add the app.",
  },
  {
    id: "read",
    title: "FORGE reads the live app",
    body: "It opens the published app the way any visitor's browser does. No database password, no access to Lovable.",
    move: "Wait a moment, then open the rulebook.",
    under: "It hashes the sorted list of the app's files into a 10-character version ID (the release fingerprint), finds the Supabase address and public key in the code, and scans every file for secret keys.",
  },
  {
    id: "draft",
    title: "Let FORGE draft the rules",
    body: "FORGE AI turns the brief and the app's tables into rules a client can read. It only uses tables that exist and flags anything it had to guess.",
    move: "Press Draft rules with AI.",
    under: "The model only writes rules. Whether each one holds is decided later by real requests, never by the model.",
  },
  {
    id: "approve",
    title: "Approve the rulebook",
    body: "You're the expert here. Read each rule, check the guesses marked in amber, and approve what the client asked for.",
    move: "Approve all six rules.",
  },
  {
    id: "run",
    title: "Run the checks",
    body: "FORGE signs in as three pretend users and asks the live app for data each one shouldn't see. Watch the rules tick through.",
    move: "Press Run 6 checks.",
    under: "One fresh client per account. Every request only reads. A rule with no data to compare is marked Not tested, never passed.",
  },
  {
    id: "failed",
    title: "A rule broke",
    body: "Signed in as a parent, FORGE could read tutor notes, including one about another family's child. That's the kind of hole clients never see until it's too late.",
    move: "Open the broken rule and copy the message for Lovable.",
    under: "FORGE AI reads the masked evidence and writes what it means and the message for Lovable. It describes only what the evidence shows.",
  },
  {
    id: "fix",
    title: "Fix it, then check again",
    body: "In real life you paste the message into Lovable and it changes the database rule. Here, the button below does that for Brightpath.",
    move: "Apply the fix, then run the checks again.",
  },
  {
    id: "issue",
    title: "Issue the Proof Passport",
    body: "Every rule held. Now FORGE can issue a Passport: one link the client opens on their phone, tied to this exact version.",
    move: "Press Issue the Proof Passport.",
  },
  {
    id: "release",
    title: "Two weeks later",
    body: "You ship a messaging feature for Brightpath. The update quietly reopens the tutor notes hole. Nobody notices. Except the Passport.",
    move: "Publish the update from Lovable.",
    under: "New build, new file names, new version ID. Every time it opens, the Passport compares the live app's version ID with the one it proved.",
  },
  {
    id: "reverify",
    title: "Re-verify the new version",
    body: "The Passport says Out of date: it won't vouch for a version nobody tested. Re-verify runs every approved rule against the new version.",
    move: "Press Re-verify on the Passport.",
  },
];

export const LAST: Step = {
  id: "done",
  title: "That's FORGE",
  body: "The Passport caught the slip and told the client which rule broke. Apply the fix again, re-verify, and a new proof is issued for the new version.",
  move: "",
};
