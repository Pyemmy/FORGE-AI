// Writes a stand-in for a published Lovable (Vite) build of Brightpath into ./dist,
// with content-hashed asset names, so FORGE's Discover step has real files to read.
// `node make-release.mjs 2` changes the bundle, the file name, and so the fingerprint.
import { createHash } from "node:crypto";
import { mkdirSync, rmSync, writeFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";

const here = dirname(fileURLToPath(import.meta.url));
const release = process.argv[2] ?? "1";
const SUPABASE_URL = process.env.BRIGHTPATH_URL ?? "http://127.0.0.1:55321";
// The local stack's public key. Public by design: it ships in every Supabase web app.
const PUBLIC_KEY = process.env.BRIGHTPATH_PUBLIC_KEY ?? "sb_publishable_ACJWlzQHlZjBrEguHvfOxg_3BJgxAaH";
const features = release === "1" ? ["progress"] : ["progress", "messages"];

const js = `// Brightpath Tutors parent portal, release ${release}
const supabaseUrl = "${SUPABASE_URL}";
const supabaseKey = "${PUBLIC_KEY}";
export const features = ${JSON.stringify(features)};
document.getElementById("root").innerHTML = '<main style="font:16px system-ui;padding:32px"><h1>Brightpath Tutors</h1><p>Parent portal · ' + features.join(", ") + '</p></main>';
console.log(supabaseUrl, supabaseKey.slice(0, 6));
`;
const css = `body{margin:0;background:#f6f8fb;color:#0f172a}/* release ${release} */`;
const h = (s) => createHash("sha256").update(s).digest("hex").slice(0, 8);
const jsName = `index-${h(js)}.js`;
const cssName = `index-${h(css)}.css`;
const html = `<!doctype html><html lang="en"><head><meta charset="utf-8"><title>Brightpath Tutors</title>
<meta name="forge-verify" content="${process.env.FORGE_VERIFY_TOKEN ?? ""}">
<script type="module" crossorigin src="/assets/${jsName}"></script>
<link rel="stylesheet" crossorigin href="/assets/${cssName}"></head><body><div id="root"></div></body></html>`;

const dist = join(here, "dist");
rmSync(dist, { recursive: true, force: true });
mkdirSync(join(dist, "assets"), { recursive: true });
writeFileSync(join(dist, "index.html"), html);
writeFileSync(join(dist, "assets", jsName), js);
writeFileSync(join(dist, "assets", cssName), css);
console.log(`Brightpath release ${release}: /assets/${jsName}, /assets/${cssName}`);
