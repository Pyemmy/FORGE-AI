// Sample content for the landing page. Brightpath Tutors and its people are made up,
// and every place these appear says so.

export const SAMPLE_RULES = [
  { text: "Nobody can see children's records without signing in", who: "No account" },
  { text: "Parents see only their own children", who: "Parent A" },
  { text: "Tutor notes are visible to tutors only", who: "Parent A" },
  { text: "Nobody can read tutor notes without signing in", who: "No account" },
  { text: "Parents can't open another family's profile", who: "Parent A" },
  { text: "Nobody can read profiles without signing in", who: "No account" },
] as const;

/** The rule that fails in the sample story. */
export const FAILING = 2;

export const FIX_PROMPT =
  "Change the row level security on tutor_notes so only users whose profile role is 'tutor' can read it. Parents must not be able to select any rows.";

export const RELEASES = ["a41c9e07d2", "8b3f52c6e1"] as const;

export const BRIEF =
  "Parents log in to follow their own child's progress. Tutors keep private notes about each child. Parents must only ever see their own children, and must never see tutor notes. Nobody should see anything without logging in.";
