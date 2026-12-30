/** Fails when a page, setting, admin tab or payment event is missing from the documents, or when a document, skill, agent or rule points to something that does not exist. */
import assert from "node:assert/strict";
import { existsSync, readdirSync, readFileSync, statSync } from "node:fs";
import path from "node:path";
import { test } from "node:test";

const root = path.join(import.meta.dirname, "../..");
const read = (file: string) => readFileSync(path.join(root, file), "utf8");
const files = (folder: string): string[] => readdirSync(path.join(root, folder), { withFileTypes: true })
  .flatMap((f) => (f.isDirectory() ? files(`${folder}/${f.name}`) : f.name.endsWith(".md") ? [`${folder}/${f.name}`] : []));
const missing = (names: string[], text: string) => names.filter((name) => !text.includes(name));

test("every page is in the specification", () => {
  const pages = readdirSync(path.join(root, "web/app")).filter((f) => statSync(path.join(root, "web/app", f)).isDirectory());
  assert.deepEqual(missing(pages.map((p) => `\`/${p}/\``), read("docs/spec.md")), [], "Add these pages to the table in docs/spec.md");
});

test("every setting is explained", () => {
  const block = read("web/shop/env.ts").match(/export type ShopEnv = \{([\s\S]*?)\n\};/)![1];
  const names = [...block.matchAll(/^ {2}([A-Z_]+)\?:/gm)].map((m) => m[1]).filter((n) => n !== "DB" && n !== "EMAIL");
  assert.deepEqual(missing(names, read("docs/accounts-and-orders.md")), [], "Explain these in docs/accounts-and-orders.md");
});

test("every admin tab is explained", () => {
  const tabs = [...read("web/components/AdminView.tsx").match(/TABS = \[(.*?)\]/)![1].matchAll(/"(\w+)"/g)].map((m) => m[1][0].toUpperCase() + m[1].slice(1));
  for (const file of ["docs/accounts-and-orders.md", ".github/skills/use-admin/SKILL.md"]) assert.deepEqual(missing(tabs, read(file)), [], `Explain these tabs in ${file}`);
});

test("every payment event is in the setup steps", () => {
  const events = [...new Set(read("web/shop/payment.ts").match(/"(checkout\.session|charge)\.\w+"/g))].map((e) => e.replaceAll('"', ""));
  assert.deepEqual(missing(events, read("docs/accounts-and-orders.md")), []);
});

test("every link between documents works", () => {
  const broken = ["README.md", "AGENTS.md", "web/README.md", "web/data/README.md", ...files("docs"), ...files(".github")].flatMap((file) =>
    [...read(file).matchAll(/\]\((?!https?:|mailto:|#)([^)\s]+)\)/g)].map((m) => m[1]).filter((link) => {
      const [target, heading] = link.split("#");
      const full = path.join(root, path.dirname(file), decodeURIComponent(target));
      if (!existsSync(full)) return true;
      if (!heading || !target.endsWith(".md")) return false;
      const headings = [...readFileSync(full, "utf8").matchAll(/^#+ (.+)$/gm)].map((m) => m[1].toLowerCase().replace(/[^\p{L}\p{N}\s_-]/gu, "").trim().replace(/\s/g, "-"));
      return !headings.includes(heading);
    }).map((link) => `${file}: ${link}`));
  assert.deepEqual(broken, []);
});

test("the rules for Copilot and Claude name only files and commands that exist", () => {
  const commands = Object.keys(JSON.parse(read("web/package.json")).scripts);
  const wrong = ["AGENTS.md", "CLAUDE.md", "docs/status.md", ...files(".github")].flatMap((file) => {
    const text = read(file);
    const paths = [...text.matchAll(/`((?:web|docs|\.github)\/[\w./-]*\w\.\w+)`/g)].map((m) => m[1]).filter((p) => !existsSync(path.join(root, p)));
    const scripts = [...text.matchAll(/npm run (?:-s )?([\w:-]+)/g)].map((m) => m[1]).filter((c) => !commands.includes(c));
    const skills = [...text.matchAll(/`([\w-]+)` skill/g)].map((m) => m[1]).filter((s) => !existsSync(path.join(root, `.github/skills/${s}/SKILL.md`)));
    return [...paths, ...scripts, ...skills].map((name) => `${file}: ${name}`);
  });
  assert.deepEqual(wrong, []);
});

test("every skill and agent says when to use it", () => {
  const helpers = files(".github").filter((f) => /SKILL\.md$|\.agent\.md$/.test(f));
  const unclear = helpers.filter((f) => {
    const name = read(f).match(/^---\nname: ([\w-]+)\ndescription: .{30,}\n/)?.[1];
    return !name || !f.includes(name);
  });
  assert.deepEqual(unclear, []);
});
