import assert from "node:assert/strict";
import { test } from "node:test";
import { sampleOffer } from "../lib/sample.ts";

test("sample codes add up, and real ones wait", () => {
  assert.deepEqual(sampleOffer(["sample10"], 5700), { codes: ["SAMPLE10"], discountCents: 570, giftCents: 0 });
  assert.deepEqual(sampleOffer(["SAMPLE-GIFT", "SAMPLE10"], 5700), { codes: ["SAMPLE-GIFT", "SAMPLE10"], discountCents: 570, giftCents: 1000 });
  assert.deepEqual(sampleOffer(["SAMPLE-GIFT"], 700), { codes: ["SAMPLE-GIFT"], discountCents: 0, giftCents: 700 });
  assert.match(sampleOffer(["WELCOME10"], 5700) as string, /once orders open/);
  assert.match(sampleOffer(["SAMPLE10", "sample10"], 5700) as string, /already/);
});
