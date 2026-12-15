# FORGE AI

AI builds it. FORGE proves it. Every release must earn its proof.

FORGE is a QA agent for freelancers who build client apps with Lovable or Bolt. It reads the client's brief, drafts the access rules in plain English, tests them against the live app with real test accounts, and issues a **Proof Passport**: a public page tied to the exact release it tested. The Passport goes out of date when the app changes. `CLAUDE.md` is the build spec.

Screens from a local run are in `docs/screens/`.

## Run it

1. Create a Supabase project for FORGE itself, either at supabase.com or from Vercel (project → Storage → Supabase), which also adds its keys to Vercel. Run `supabase/migrations/20261215000000_forge_schema.sql` in its SQL editor.
2. Copy `.env.example` to `.env.local` and fill it in. Generate the encryption key with `openssl rand -hex 32`. Every variable is server-only.
3. Install and start:

```bash
npm install
```

```bash
npm run dev
```

4. Open http://localhost:3000 and unlock it with `FORGE_DASHBOARD_PASSCODE`.

Checks:

```bash
npm run lint
```

```bash
npm test
```

## Deploy (Vercel)

Import the repo and add the five variables from `.env.example`. Leave `FORGE_ALLOW_LOCAL_TARGETS` unset in production. Only `/p/[slug]` is public; everything else needs the passcode.

## The demo app: Brightpath Tutors

Build it in Lovable using the prompt and seed data in `CLAUDE.md` §11, and connect it to your own Supabase project. The FLAW and FIX snippets are in `demo/brightpath/sql/`.

### Local stand-in (no Lovable needed)

`demo/brightpath/` has a local copy of the same database and a tiny "published" site, so you can rehearse offline. You need Docker and the Supabase CLI.

```bash
(cd demo/brightpath && supabase start)
```

```bash
npm run seed:brightpath-local
```

```bash
node demo/brightpath/site/make-release.mjs 1 && python3 -m http.server 4173 --bind 127.0.0.1 -d demo/brightpath/site/dist
```

Set `FORGE_ALLOW_LOCAL_TARGETS=1` and use `http://127.0.0.1:4173/` as the app address. The test accounts are `parent.a@brightpath.test`, `parent.b@brightpath.test` and `tutor@brightpath.test`, with the password `brightpath-demo-2026`. To publish a new release, run `make-release.mjs 2`; the fingerprint changes.

To check the rules from the command line, without the UI:

```bash
FORGE_ALLOW_LOCAL_TARGETS=1 npm run check:brightpath
```

## Decisions to review

- **Living Proof order.** If a run on the live release, made after the proof, failed, the Passport shows **Broken**, even when the release has changed. Otherwise a changed fingerprint shows **Out of date**. This is what lets demo step 6 reach Broken after a new publish. The spec lists the fingerprint check first.
- **Positive control for `no_anonymous_read`.** It passes only if at least one signed-in test account can read rows from that table. Otherwise the result is `inconclusive`, so an empty table can't produce a pass.
- **A "permission denied" response** (Postgres 42501) counts as refused, which is a pass, not an error.
- **Without `ANTHROPIC_API_KEY`**, drafting rules shows an error and failure explanations say they couldn't be written. Results and evidence don't depend on the AI.
