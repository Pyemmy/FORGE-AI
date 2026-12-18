// The demo Passport link: what goes in comes back out, and nothing else gets through.
import assert from "node:assert/strict";
import { test } from "node:test";
import { decodeShared, encodeShared } from "../lib/demo/share";
import { DEMO_RULE_TEXTS, fingerprintOf } from "../lib/demo/world";

const T = (i: number) => DEMO_RULE_TEXTS[i] ?? "";
const tested = "2026-12-16T14:02:11.000Z";
const sent = Date.parse("2026-12-16T14:05:40.000Z");
const now = Date.parse("2026-12-18T12:00:00.000Z");

test("a Current Passport survives the trip through its link", () => {
  const code = encodeShared({
    fingerprint: fingerprintOf(2),
    status: "current",
    rows: [
      { text: T(0), state: "held" },
      { text: T(2), state: "held" },
      { text: T(4), state: "untested" },
    ],
    testedAt: tested,
    sentAt: sent,
  });
  assert.ok(code);
  const back = decodeShared(code, now);
  assert.ok(back);
  assert.equal(back.release, 2);
  assert.equal(back.fingerprint, fingerprintOf(2));
  assert.equal(back.status, "current");
  assert.deepEqual(back.rows, [
    { text: T(0), state: "held" },
    { text: T(2), state: "held" },
    { text: T(4), state: "untested" },
  ]);
  assert.equal(back.testedAt, tested);
  assert.equal(back.sentAt, new Date(sent).toISOString());
});

test("a Broken Passport keeps which promise broke", () => {
  const code = encodeShared({ fingerprint: fingerprintOf(3), status: "broken", rows: [{ text: T(2), state: "broke" }, { text: T(1), state: "held" }], testedAt: tested, sentAt: sent });
  assert.ok(code);
  const back = decodeShared(code, now);
  assert.equal(back?.status, "broken");
  assert.deepEqual(back?.rows.map((r) => r.state), ["held", "broke"]);
});

test("text the demo never wrote can't be put in a link", () => {
  assert.equal(encodeShared({ fingerprint: fingerprintOf(1), status: "current", rows: [{ text: "Acme Bank is secure", state: "held" }], testedAt: tested, sentAt: sent }), null);
  assert.equal(encodeShared({ fingerprint: "0000000000", status: "current", rows: [{ text: T(0), state: "held" }], testedAt: tested, sentAt: sent }), null);
});

test("tampered or contradictory codes open nothing", () => {
  const good = encodeShared({ fingerprint: fingerprintOf(1), status: "current", rows: [{ text: T(0), state: "held" }], testedAt: tested, sentAt: sent });
  assert.ok(good && decodeShared(good, now));
  const [head, t1, t2] = good.split(".") as [string, string, string];
  assert.equal(decodeShared(`${head.slice(0, 1)}b${head.slice(2)}.${t1}.${t2}`, now), null, "Broken with nothing broken");
  assert.equal(decodeShared(`${head.slice(0, 2)}x-----.${t1}.${t2}`, now), null, "a broken promise on a Current pass");
  assert.equal(decodeShared(`${head.slice(0, 2)}------.${t1}.${t2}`, now), null, "no promises at all");
  assert.equal(decodeShared(`${head}.${t2}.${t1}`, now), null, "sent before it was tested");
  assert.equal(decodeShared(`${head}.${t1}.${(Math.floor(now / 1000) + 3 * 86400).toString(36)}`, now), null, "sent in the future");
  assert.equal(decodeShared(`z${head.slice(1)}.${t1}.${t2}`, now), null, "a version the demo never had");
  assert.equal(decodeShared(`${good}<script>`, now), null);
  assert.equal(decodeShared("", now), null);
});
