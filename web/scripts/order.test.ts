import assert from "node:assert/strict";
import { test } from "node:test";
import { checkCustomer, newReference, orderEmail } from "../lib/order.ts";

const customer = { name: "Test Person", contact: "test@example.com", suburb: "Parramatta 2150", note: "" };
const line = { slug: "a-kurti", name: "A kurti", option: "Size M", quantity: 2, price: "A$49", preOrder: false };

test("the email holds the items, total and customer details", () => {
  const { subject, message, replyTo } = orderEmail("ACDEFG", [line, { ...line, option: null, preOrder: true }], "A$196", customer);
  assert.equal(subject, "Order request ACDEFG from Test Person");
  assert.equal(replyTo, "test@example.com");
  for (const text of ["2 x A kurti, Size M", "A$49 each (a-kurti)", "A$49 each, pre-order", "Total before delivery: A$196", "Suburb: Parramatta 2150", "Note: None", "Not paid."])
    assert.ok(message.includes(text), text);
});

test("a phone number works, but is not a reply address", () => {
  const phone = { ...customer, contact: "0400 000 000" };
  assert.deepEqual(checkCustomer(phone), {});
  assert.equal(orderEmail("ACDEFG", [line], "A$98", phone).replyTo, undefined);
});

test("missing or wrong details are named", () => {
  assert.deepEqual(checkCustomer(customer), {});
  assert.deepEqual(Object.keys(checkCustomer({ name: " ", contact: "test@", suburb: "", note: "" })), ["name", "contact", "suburb"]);
  assert.ok(checkCustomer({ ...customer, contact: "12345" }).contact);
});

test("a name cannot add lines to the subject", () => {
  assert.ok(!orderEmail("ACDEFG", [line], "A$98", { ...customer, name: "A\nBcc: b" }).subject.includes("\n"));
});

test("references are six clear characters", () => assert.match(newReference(), /^[ACDEFGHJKMNPQRTUVWXY34679]{6}$/));
