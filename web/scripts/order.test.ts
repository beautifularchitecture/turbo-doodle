import assert from "node:assert/strict";
import { test } from "node:test";
import { checkBuyer, newReference, readBuyer } from "../lib/order.ts";

const given = { name: " Test  Person ", email: "Test@Example.com", phone: "", street: "1 Sample St", suburb: "Parramatta", state: "nsw", postcode: "2150", note: "" };

test("details are tidied and accepted", () => {
  const buyer = readBuyer(given);
  assert.equal(buyer.name, "Test Person");
  assert.equal(buyer.email, "test@example.com");
  assert.deepEqual(checkBuyer(buyer), {});
  assert.deepEqual(checkBuyer({ ...buyer, phone: "0400 000 000" }), {});
});

test("missing or wrong details are named", () => {
  assert.deepEqual(Object.keys(checkBuyer(readBuyer(null))).sort(), ["email", "name", "postcode", "state", "street", "suburb"]);
  assert.ok(checkBuyer(readBuyer({ ...given, phone: "12" })).phone);
  assert.ok(checkBuyer(readBuyer({ ...given, postcode: "21500x", state: "XX" })).state);
  assert.ok(checkBuyer(readBuyer({ ...given, email: "a@b.com,c@d.com" })).email);
});

test("a name cannot carry a link or code into an email", () => {
  for (const name of ["Win at http://a.co", "www.a.co", "<b>Hi</b>", "a@b.co"]) assert.ok(checkBuyer(readBuyer({ ...given, name })).name, name);
  assert.ok(!readBuyer({ ...given, name: "A\nBcc: b" }).name.includes("\n"));
});

test("order numbers are eight clear characters", () => assert.match(newReference((max) => Math.floor(Math.random() * max)), /^[ACDEFGHJKMNPQRTUVWXY34679]{8}$/));
