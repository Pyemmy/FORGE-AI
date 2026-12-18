// Words for the landing page. Plain English only: no code, no hashes, no database terms.
// Brightpath Tutors and its people are made up, and every place they appear says so.

export const RULES = [
  "Nobody sees children's records without signing in",
  "Parents see only their own children",
  "Tutor notes are visible to tutors only",
  "Nobody reads tutor notes without signing in",
  "Parents can't open another family's profile",
  "Nobody reads profiles without signing in",
] as const;

/** The rule that breaks in the sample story. */
export const FAILING = 2;

export const LOVABLE_MESSAGE =
  "Make tutor notes visible to tutors only. Parents must not be able to see any tutor notes, about any child.";

/** The kinds of promise FORGE checks, written the way clients say them. */
export const TICKER = [
  "Parents see only their own children",
  "Patients can't open each other's records",
  "Only managers see salaries",
  "Nobody sees anything without signing in",
  "Tutor notes stay with tutors",
  "Customers see only their own orders",
  "Staff can't read the owner's reports",
  "Students see only their own grades",
] as const;

export const BRIEF_LINES = [
  { text: "Parents log in to follow their own child's progress. ", mark: false },
  { text: "Parents must only ever see their own children", mark: true },
  { text: ", and ", mark: false },
  { text: "must never see tutor notes", mark: true },
  { text: ". ", mark: false },
  { text: "Nobody should see anything without logging in.", mark: true },
] as const;

/** The page's sections, for the nav, the phone menu and the footer. */
// In the order the sections appear on the page, so the nav's highlight only ever steps forward.
export const LINKS = [
  { href: "#how", label: "How it works" },
  { href: "#passport", label: "The Passport" },
  { href: "#living-proof", label: "Living Proof" },
  { href: "#questions", label: "Questions" },
] as const;
