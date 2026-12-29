import assert from "node:assert/strict";
import { createVerify, generateKeyPairSync } from "node:crypto";
import { readFileSync } from "node:fs";
import { test } from "node:test";
import { googleDrive } from "./google.ts";
import { parseCsv, readSheet } from "./sheet.ts";

const [headings, first] = parseCsv(readFileSync(new URL("../data/products.csv", import.meta.url), "utf8"));
const csv = (...rows: string[][]) => rows.map((r) => r.map((c) => `"${c.replaceAll('"', '""')}"`).join(",")).join("\r\n");
/** The sheet's first product, with some cells changed. */
const row = (changes: Record<string, string> = {}) => headings.map((h, i) => changes[h] ?? first[i]);
const problems = (changes: Record<string, string>) => readSheet(csv(headings, row(changes))).problems.join("\n");

test("reads quotes, commas and new lines inside a cell", () => {
  assert.deepEqual(parseCsv('\ufeffa,"b, ""c""\nd"\r\n1,'), [["a", 'b, "c"\nd'], ["1", ""]]);
});

test("reads prices, choices and details", () => {
  const { products: [p], problems } = readSheet(csv(headings, row({ Price: "$1,015.50", Choices: "2.4, 2.6", "Detail: Length": "52 mm" })));
  assert.deepEqual(problems, []);
  assert.equal(p.priceCents, 101550);
  assert.deepEqual(p.option?.values, ["2.4", "2.6"]);
  assert.deepEqual(p.specs[0], ["Length", "52 mm"]);
});

test("explains common mistakes", () => {
  assert.match(problems({ Code: "Red Jhumkas" }), /Code needs small letters/);
  assert.match(problems({ Price: "" }), /Price is empty/);
  assert.match(problems({ Price: "about 15" }), /must be a number/);
  assert.match(problems({ Stock: "maybe" }), /Stock must be/);
  assert.match(problems({ Subtype: "Jumkas" }), /"Jumkas" is not one of: Jhumkas/);
  assert.match(problems({ Subtype: "" }), /Subtype is empty/);
  assert.match(problems({ Colour: "Teal" }), /Colour "Teal" is not one of/);
  assert.match(problems({ Photo: "" }), /Photo is empty/);
  assert.match(problems({ "Photo description": "" }), /Photo description is empty/);
  assert.match(problems({ Description: "Made in India" }), /does not use the words/);
  assert.match(readSheet(csv(headings, row(), row())).problems.join(), /same Code/);
});

test("reads a write-up, and refuses half of one", () => {
  const { products: [p] } = readSheet(csv(headings, row({ Headline: "A headline" })));
  assert.equal(p.story?.headline, "A headline");
  assert.deepEqual(p.story?.parts.map(([title]) => title).slice(0, 2), ["Who it is for", "How it feels"]);
  assert.match(problems({ "How it flatters": "" }), /only partly filled in. Add How it flatters/);
  assert.equal(p.story?.parts.length, 10);
  const more = readSheet(csv(headings, row({ "The tradition it belongs to": "A custom" }))).products[0].story;
  assert.deepEqual(more?.parts.at(-1), ["The tradition it belongs to", "A custom"]);
  const kept = headings.flatMap((h, i) => (p.story?.parts.some(([title]) => title === h) || h === "Headline" ? [] : [i]));
  const without = readSheet(csv(kept.map((i) => headings[i]), kept.map((i) => first[i])));
  assert.deepEqual([without.problems, without.products[0].story], [[], undefined]);
});

test("reads the box photo, which needs a description", () => {
  assert.ok(readSheet(csv(headings, row())).products[0].boxPhoto?.alt);
  assert.match(problems({ "Box photo description": "" }), /Box photo description is empty/);
  assert.match(readSheet(csv(headings, row({ Example: "No" }))).warnings.join(), /the box is a 3D design/);
});

test("skips products that are not ready to show", () => {
  const { products, problems } = readSheet(csv(headings, row(), row({ Code: "draft", Show: "No", Price: "" })));
  assert.deepEqual([products.length, problems.length], [1, 0]);
});

test("refuses private columns", () => {
  assert.match(readSheet(csv([...headings, "Supplier"], [...row(), "x"])).problems.join(), /looks private/);
  assert.match(readSheet(csv([...headings, "Detail: Cost price"], [...row(), "x"])).problems.join(), /looks private/);
});

test("reads a private sheet and photo folder from Google", async (t) => {
  assert.equal(googleDrive(), null);
  const { privateKey, publicKey } = generateKeyPairSync("rsa", { modulusLength: 2048 });
  process.env.PRODUCT_SHEET_ID = "sheet1";
  assert.throws(googleDrive, /partly set up/);
  process.env.PRODUCT_PHOTOS_FOLDER_ID = "folder1";
  process.env.GOOGLE_SERVICE_ACCOUNT = JSON.stringify({ client_email: "site@example.com", private_key: privateKey.export({ type: "pkcs8", format: "pem" }) });
  t.mock.method(globalThis, "fetch", async (address: string, options: RequestInit) => {
    const url = new URL(address);
    if (url.hostname === "oauth2.googleapis.com") {
      const [head, claim, signature] = (options.body as URLSearchParams).get("assertion")!.split(".");
      assert.ok(createVerify("RSA-SHA256").update(`${head}.${claim}`).verify(publicKey, signature, "base64url"));
      return Response.json({ access_token: "token" });
    }
    assert.equal((options.headers as Record<string, string>).Authorization, "Bearer token");
    if (url.pathname.endsWith("/sheet1/export")) return new Response("the sheet");
    if (url.searchParams.get("alt")) return new Response(`photo ${url.pathname.split("/").at(-1)}`);
    if (url.searchParams.get("pageToken")) return Response.json({ files: [{ id: "2", name: "B.png" }] });
    return Response.json({ nextPageToken: "next", files: [{ id: "1", name: "A.jpg" }] });
  });
  const drive = googleDrive()!;
  assert.equal(await drive.sheet(), "the sheet");
  const photos = await drive.photos();
  assert.deepEqual([...photos.keys()], ["a.jpg", "b.png"]);
  assert.equal((await photos.get("b.png")!()).toString(), "photo 2");
});
