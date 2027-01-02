import assert from "node:assert/strict";
import { readdirSync, readFileSync } from "node:fs";
import { test } from "node:test";
import { shopNames } from "../lib/shopNames.ts";
import { defaults, site } from "../lib/site.ts";
import { withNames } from "../stylist/chat.ts";

const web = new URL("..", import.meta.url);
const read = (file: string) => readFileSync(new URL(file, web), "utf8");

test("the homepage draws the names in the settings", () => {
  const drawn = shopNames.map(({ lang, language, name }) => ({ lang, language, name }));
  assert.deepEqual(drawn, defaults.names, "Run scripts/shop-names.py to draw the new names");
});

test("the name is typed only in the settings", () => {
  const files = ["app", "components", "lib", "shop", "stylist"].flatMap((folder) => readdirSync(new URL(`${folder}/`, web), { recursive: true, encoding: "utf8" }).map((file) => `${folder}/${file}`))
    .filter((file) => /\.(tsx?|txt)$/.test(file) && file !== "lib/site.ts");
  assert.deepEqual([...files, "data/products.csv"].filter((file) => /Akriti/.test(read(file))), []);
});

test("the stylist knows her name and the shop's", () => {
  const text = withNames(read("stylist/instructions.txt"));
  assert.ok(text.startsWith(`You are ${site.stylistName}, the AI stylist for ${site.name},`));
  assert.doesNotMatch(text, /[{}]/);
});
