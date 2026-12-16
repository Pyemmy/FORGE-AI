// The guided demo's script: one short sentence per step, and what to do next.

export type StepId = "meet" | "add" | "read" | "draft" | "approve" | "run" | "failed" | "fix" | "issue" | "release" | "reverify" | "done";

export interface Step {
  id: StepId;
  title: string;
  body: string;
  /** What the visitor does. */
  move: string;
}

export const STEPS: Step[] = [
  { id: "meet", title: "Meet your client", body: "Brightpath, a made-up tutoring centre, wants a parent portal. You built it in Lovable.", move: "Read their brief, then start." },
  { id: "add", title: "Add the app", body: "Tell FORGE who the client is and what they asked for.", move: "Fill it in, then add the app." },
  { id: "read", title: "FORGE opens the app", body: "It looks at the live app, just like any visitor.", move: "Then see the promises." },
  { id: "draft", title: "Write the promises", body: "FORGE AI turns the brief into simple promises.", move: "Press Draft with AI." },
  { id: "approve", title: "Approve them", body: "You're in charge. Nothing is tested until you say so.", move: "Approve all six." },
  { id: "run", title: "Test the app", body: "FORGE signs in as pretend users and tries every door.", move: "Press Run 6 checks." },
  { id: "failed", title: "A promise broke", body: "A parent could read tutor notes about another family's child.", move: "Open it and copy the fix." },
  { id: "fix", title: "Fix it", body: "Here, one button stands in for pasting the fix into Lovable.", move: "Apply the fix, then test again." },
  { id: "issue", title: "Send the proof", body: "Every promise held. Your client gets one link.", move: "Press Issue the Proof Passport." },
  { id: "release", title: "Two weeks later", body: "You ship an update. It quietly breaks a promise again.", move: "Publish the update." },
  { id: "reverify", title: "Check the new version", body: "The Passport says Out of date. Check it again.", move: "Press Re-verify." },
];

export const LAST: Step = {
  id: "done",
  title: "That's FORGE",
  body: "The Passport caught the slip, so your client always knows where things stand.",
  move: "",
};
