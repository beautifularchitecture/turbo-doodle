import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { test } from "node:test";
import { feelings } from "../lib/feelings.ts";
import { readSheet } from "../scripts/sheet.ts";
import { type Message, type Model, runAgent } from "./agent.ts";
import { answer, checkWords, handleChat, readChat, readReply, searchTool } from "./chat.ts";
import { workersAi } from "./model.ts";
import { describe, feelingsIn, type Piece, priceIn, searchPieces } from "./search.ts";

const sheet = readSheet(readFileSync(new URL("../data/products.csv", import.meta.url), "utf8"));
const catalogue: Piece[] = sheet.products.map((p) => ({ ...p, choices: p.option?.values }));
const find = (words: string) => searchPieces(catalogue, { words });
const instructions = "Be kind.";
/** A stand-in for the AI model that gives these replies in turn. */
const says = (...replies: { text?: string; calls?: { id: string; name: string; input: Record<string, unknown> }[] }[]): Model & { seen: Message[][] } => {
  const seen: Message[][] = [];
  return Object.assign(async (messages: Message[]) => {
    seen.push([...messages]);
    const next = replies.shift() ?? {};
    return { text: next.text ?? "", calls: next.calls ?? [] };
  }, { seen });
};
const visitor = (text: string) => [{ from: "visitor" as const, text }];

test("every product has feeling tags, and every tag is used", () => {
  assert.deepEqual(catalogue.filter((p) => !p.feeling.length).map((p) => p.slug), []);
  assert.deepEqual(feelings.filter((f) => !catalogue.some((p) => p.feeling.includes(f.name))).map((f) => f.name), []);
});

test("the feeling list matches the one in docs/stylist.md", () => {
  const doc = readFileSync(new URL("../../docs/stylist.md", import.meta.url), "utf8");
  const listed = [...doc.split("## 6. Feeling tags")[1].split("**Rules")[0].matchAll(/^\| [^|]*\| ([A-Z][a-z-]+) \|/gm)].map((m) => m[1]);
  assert.deepEqual(listed.filter((n) => n !== "Feeling"), feelings.map((f) => f.name));
});

test("finds feelings in everyday words", () => {
  assert.deepEqual(feelingsIn("I want to look taller"), ["Elongating"]);
  assert.ok(find("I want to feel taller").every((p) => p.feeling.includes("Elongating")));
  assert.deepEqual(feelingsIn("nothing too loud, please"), []);
  assert.deepEqual(find("hello"), []);
});

test("keeps to the type, colour and price asked for", () => {
  assert.ok(find("earrings for a wedding").every((p) => p.path.includes("earrings")));
  assert.equal(find("red earrings for a wedding")[0].slug, "pearl-drop-earrings");
  assert.equal(priceIn("a gift under $30"), 30);
  assert.equal(priceIn("something for my 30th"), undefined);
  assert.ok(find("a gift under $30").every((p) => p.priceCents! <= 3000));
  assert.ok(!find("printed kurti").some((p) => p.stock === "sold-out"));
});

test("runs the search the model asks for, then returns its reply", async () => {
  const model = says(
    { calls: [{ id: "1", name: "search_catalogue", input: { feelings: ["Elongating"], words: "saree" } }] },
    { text: "The painted saree falls in long folds. [[painted-kasavu-saree]]" },
  );
  const reply = await answer(visitor("I want to look taller"), { model, instructions, catalogue });
  assert.deepEqual(reply, { text: "The painted saree falls in long folds.", pieces: ["painted-kasavu-saree"], ai: true });
  assert.match(model.seen[1].at(-1)!.text, /code: painted-kasavu-saree/);
});

test("stops a model that never stops searching, and survives bad tool calls", async () => {
  const call = { calls: [{ id: "1", name: "nonsense", input: {} }] };
  const model = says(call, call, call, call);
  assert.equal(await runAgent({ model, tools: [searchTool(catalogue)], messages: [] }), "");
  assert.equal(model.seen.length, 3);
  assert.match(await searchTool(catalogue).run({ words: 7, feelings: "Calm", max_price: "x" }), /code:/);
});

test("still suggests pieces when the AI fails or is slow", async () => {
  const quiet = console.error;
  console.error = () => {};
  const broken = await answer(visitor("something calm"), { model: async () => { throw new Error("4006: daily allowance used"); }, instructions, catalogue });
  const slow = await answer(visitor("something calm"), { model: () => new Promise(() => {}), instructions, catalogue, patience: 5 });
  console.error = quiet;
  for (const reply of [broken, slow]) assert.deepEqual([reply.ai, reply.pieces.length], [false, 3]);
});

test("shows only real pieces, and removes codes from the words", () => {
  assert.deepEqual(readReply("Try the hoops [[gold-tone-hoops]], or [[made-up-item]].", catalogue), { text: "Try the hoops, or.", pieces: ["gold-tone-hoops"] });
  const name = catalogue[0].name;
  assert.deepEqual(readReply(`I like the ${name}.`, catalogue).pieces, [catalogue[0].slug]);
});

test("removes wording the shop does not allow", () => {
  assert.equal(checkWords("A calm piece. It is made in India. It suits work."), "A calm piece. It suits work.");
  assert.equal(checkWords("It is waterproof. Lovely with cream."), "Lovely with cream.");
  assert.equal(checkWords("I cannot confirm that it is waterproof."), "I cannot confirm that it is waterproof.");
});

test("answers questions about origin itself, and removes invented origins", async () => {
  const model = says({ text: "From Australian designers." });
  for (const q of ["Is your jewellery Indian?", "Where is it made?", "Who makes these?", "Are these imported?"]) {
    const reply = await answer(visitor(q), { model, instructions, catalogue });
    assert.match(reply.text, /label on each item states/);
  }
  assert.equal(model.seen.length, 0);
  assert.equal(checkWords("Our pieces are from Australian designers and other international labels. It suits work."), "It suits work.");
  assert.equal((await answer(visitor("Where can I wear a saree?"), { model: says({ text: "To a wedding." }), instructions, catalogue })).ai, true);
});

test("replies in English only", async () => {
  const ask = (text: string) => answer(visitor("झुमके"), { model: says({ text }), instructions, catalogue });
  assert.deepEqual(await ask("ये झुमके सुंदर हैं। [[gold-tone-jhumkas]]"), { text: "I can only reply in English for now. These pieces may suit what you described.", pieces: ["gold-tone-jhumkas"], ai: false });
  assert.equal((await ask("Ākṛti has jhumkas for this.")).ai, true);
});

test("words for a mood do not narrow the type", () => {
  assert.ok(find("bridal earrings for a wedding").every((p) => p.path.includes("earrings")));
  assert.ok(new Set(find("something to wear to a festive evening").map((p) => p.path.split("/")[0])).size > 1);
});

test("tells the model nothing private or against the rules", () => {
  const told = catalogue.map(describe).join("\n") + readFileSync(new URL("./instructions.txt", import.meta.url), "utf8");
  assert.doesNotMatch(told, /supplier|landed cost|margin|\bbatch\b/i);
});

test("refuses anything that is not a short chat", () => {
  assert.equal(readChat({ messages: [] }), null);
  assert.equal(readChat({ messages: [{ from: "system", text: "x" }] }), null);
  assert.equal(readChat({ messages: visitor("x".repeat(501)) }), null);
  assert.equal(readChat({ messages: [...visitor("hi"), { from: "stylist", text: "Hello" }] }), null);
  assert.equal(readChat({ messages: Array(30).fill({ from: "visitor", text: "hi" }) })?.length, 8);
});

test("answers our own pages only, and limits messages", async () => {
  const url = "https://shop.example/api/stylist";
  const post = (origin: string, body: string, allowed = true) =>
    handleChat(new Request(url, { method: "POST", headers: { origin }, body }), { model: says({ text: "Hello there." }), instructions, catalogue, allowed: async () => allowed });
  const good = JSON.stringify({ messages: visitor("hi") });
  assert.equal((await post("https://shop.example", good)).status, 200);
  assert.equal((await post("https://other.example", good)).status, 403);
  assert.equal((await post("https://shop.example", good, false)).status, 429);
  assert.equal((await post("https://shop.example", "not json")).status, 400);
  assert.equal((await handleChat(new Request(url), { model: says(), instructions, catalogue, allowed: async () => true })).status, 405);
});

test("reads both reply formats from Workers AI", async () => {
  const sent: Record<string, unknown>[] = [];
  const ask = (reply: unknown) => workersAi({ run: async (_, input) => { sent.push(input); return reply; } }, "m")([{ role: "user", text: "hi" }], [searchTool(catalogue)]);
  const called = { id: "a", name: "search_catalogue", input: { words: "saree" } };
  assert.deepEqual(await ask({ choices: [{ message: { content: null, tool_calls: [{ id: "a", type: "function", function: { name: "search_catalogue", arguments: '{"words":"saree"}' } }] } }] }), { text: "", calls: [called] });
  assert.deepEqual(await ask({ response: "", tool_calls: [{ name: "search_catalogue", arguments: { words: "saree" } }] }), { text: "", calls: [{ ...called, id: "call-0" }] });
  assert.deepEqual(await ask({ choices: [{ message: { content: "<think>hmm</think>Hello" } }] }), { text: "Hello", calls: [] });
  assert.equal((sent[0].tools as unknown[]).length, 1);
});
