// Seeds the LOCAL Brightpath stack (demo/brightpath) with the made-up people from CLAUDE.md §11.
// Usage: npm run seed:brightpath-local
// Never point this at a real project: it uses the local service role key.
import { createClient } from "@supabase/supabase-js";

const URL = process.env.BRIGHTPATH_URL ?? "http://127.0.0.1:55321";
const SERVICE =
  process.env.BRIGHTPATH_SERVICE_ROLE_KEY ??
  // The well-known key every local Supabase stack ships with. Not a secret.
  "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZS1kZW1vIiwicm9sZSI6InNlcnZpY2Vfcm9sZSIsImV4cCI6MTk4MzgxMjk5Nn0.EGIM96RAZx35lJzdJsyH-qQwv8Hdp7fsn3W0YpN81IU";
if (!/^http:\/\/(127\.0\.0\.1|localhost):/.test(URL)) throw new Error("Refusing to seed a non-local project.");

export const PASSWORD = "brightpath-demo-2026";
const people = [
  { email: "parent.a@brightpath.test", full_name: "Ada Okafor", role: "parent" },
  { email: "parent.b@brightpath.test", full_name: "Bayo Adeyemi", role: "parent" },
  { email: "tutor@brightpath.test", full_name: "Mrs Tola Bello", role: "tutor" },
] as const;

const admin = createClient(URL, SERVICE, { auth: { persistSession: false, autoRefreshToken: false } });

async function main() {
  const ids: Record<string, string> = {};
  const { data: list } = await admin.auth.admin.listUsers();
  for (const p of people) {
    let id = list?.users.find((u) => u.email === p.email)?.id;
    if (!id) {
      const { data, error } = await admin.auth.admin.createUser({ email: p.email, password: PASSWORD, email_confirm: true });
      if (error) throw error;
      id = data.user.id;
    }
    ids[p.email] = id;
    const { error } = await admin.from("profiles").upsert({ id, full_name: p.full_name, role: p.role });
    if (error) throw error;
  }
  await admin.from("tutor_notes").delete().neq("id", "00000000-0000-0000-0000-000000000000");
  await admin.from("children").delete().neq("id", "00000000-0000-0000-0000-000000000000");
  const { data: kids, error: kidsErr } = await admin
    .from("children")
    .insert([
      { parent_id: ids["parent.a@brightpath.test"], name: "Tobi", grade: "Primary 5" },
      { parent_id: ids["parent.b@brightpath.test"], name: "Zara", grade: "Primary 4" },
    ])
    .select("id,name");
  if (kidsErr) throw kidsErr;
  const tutor = ids["tutor@brightpath.test"];
  const { error: notesErr } = await admin.from("tutor_notes").insert([
    { child_id: kids?.find((k) => k.name === "Tobi")?.id, tutor_id: tutor, note: "Tobi is reading well above grade level; fractions still need work." },
    { child_id: kids?.find((k) => k.name === "Zara")?.id, tutor_id: tutor, note: "Zara struggled this week. Worth a quiet chat with her parents." },
  ]);
  if (notesErr) throw notesErr;
  console.log("Seeded local Brightpath: 2 parents, 1 tutor, 2 children, 2 tutor notes.");
  console.log(`Password for all three accounts: ${PASSWORD}`);
}

main().catch((e: unknown) => {
  console.error(e);
  process.exit(1);
});
