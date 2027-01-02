/** Checks the product sheet and prepares its photos, before every build. Writes generated/, which is not kept in git.
    The sheet comes from Google when that is set up, otherwise from data/products.csv. See data/README.md. */
import { existsSync } from "node:fs";
import { copyFile, mkdir, readdir, readFile, rm, writeFile } from "node:fs/promises";
import path from "node:path";
import sharp from "sharp";
import { shopDatabase } from "./database.ts";
import { googleDrive } from "./google.ts";
import type { Story } from "../lib/story.ts";
import type { Piece } from "../stylist/search.ts";
import { type NamedPhoto, readSheet } from "./sheet.ts";

const root = path.join(import.meta.dirname, "..");
const out = path.join(root, "generated");

async function localPhotos() {
  const found = new Map<string, () => Promise<Buffer>>();
  for (const folder of ["images", "data/photos"]) {
    const full = path.join(root, folder);
    if (!existsSync(full)) continue;
    for (const name of await readdir(full)) found.set(name.toLowerCase(), () => readFile(path.join(full, name)));
  }
  return found;
}

function stop(problems: string[]): never {
  console.error(`\nThe product sheet has ${problems.length} problem${problems.length > 1 ? "s" : ""} to fix. The website was not changed.\n`);
  for (const p of problems) console.error(`  - ${p}`);
  console.error("");
  process.exit(1);
}

/** The logos in use: the ones from the admin page, or the ones in images/. The small one also becomes the picture on the browser tab. */
async function logos(website: Record<string, string>, photos: Map<string, () => Promise<Buffer>>) {
  const own = (key: string) => {
    if (!website[key]) return null;
    const read = photos.get(website[key]);
    if (!read) throw new Error(`The logo "${website[key]}" was not found. Choose it again on the admin page, under "Settings".`);
    return read();
  };
  const image = (name: string) => readFile(path.join(root, "images", name));
  const [small, round] = [await own("logo.small"), await own("logo.round")];
  const clear = { r: 0, g: 0, b: 0, alpha: 0 };
  const files: [name: string, data: Buffer][] = [
    ["small.webp", small ? await sharp(small).trim().resize({ height: 180, width: 480, fit: "inside", withoutEnlargement: true }).webp({ quality: 90 }).toBuffer() : await image("logo-feather.webp")],
    ["round.webp", round ? await sharp(round).resize({ width: 480, height: 480, fit: "inside", withoutEnlargement: true }).webp({ quality: 90 }).toBuffer() : await image("logo.webp")],
    ["tab.png", small ? await sharp(small).trim().resize({ width: 192, height: 192, fit: "contain", background: clear }).png().toBuffer() : await image("tab-icon.png")],
    ["apple.png", small ? await sharp(small).trim().flatten({ background: "#ffffff" }).resize({ width: 140, height: 140, fit: "contain", background: "#ffffff" }).extend({ top: 20, bottom: 20, left: 20, right: 20, background: "#ffffff" }).png().toBuffer() : await image("apple-icon.png")],
  ];
  await mkdir(path.join(out, "logos"), { recursive: true });
  for (const [name, data] of files) await writeFile(path.join(out, "logos", name), data);
  await writeFile(path.join(out, "logos.ts"), `// Made by scripts/products.ts. Do not edit.\n${files.map(([name]) => `export { default as ${name.split(".")[0]} } from "./logos/${name}";`).join("\n")}\n`);
}

async function main() {
  const settings = path.join(root, ".env.local");
  if (existsSync(settings)) process.loadEnvFile(settings);
  const database = shopDatabase();
  const google = database ? null : googleDrive();
  const local = path.join(root, "data/products.csv");
  const sheet = database ? await database.sheet() : google ? await google.sheet() : await readFile(local, "utf8");
  const { products, problems, warnings } = readSheet(sheet);
  if (problems.length) stop(problems);

  const photos = google ? await google.photos() : await localPhotos();
  // Photos added on the admin page come first; the example photos are still in the project.
  for (const [name, read] of database ? await database.photos() : []) photos.set(name, read);
  await rm(out, { recursive: true, force: true });
  await mkdir(path.join(out, "photos"), { recursive: true });
  const website = database ? await database.website() : {};
  await writeFile(path.join(out, "website.ts"), `// Made by scripts/products.ts from what was published on the admin page. Do not edit.\nexport const published: Record<string, string> = ${JSON.stringify(website, null, 2)};\n`);
  await logos(website, photos);

  const imports: string[] = [];
  /** Saves one picture at the size the page needs, and returns the name it is imported as. */
  async function save(name: string, write: (to: string) => Promise<unknown>) {
    await write(path.join(out, "photos", `${name}.webp`));
    const variable = `p${imports.length}`;
    imports.push(`import ${variable} from "./photos/${name}.webp";`);
    return variable;
  }
  async function prepare(slug: string, label: string, { file, alt }: NamedPhoto, main: boolean) {
    const read = photos.get(file.toLowerCase());
    if (!read) {
      problems.push(`${slug}: ${label} "${file}" was not found in ${database ? "the admin page's photos" : google ? "the Drive photo folder" : "data/photos"}.`);
      return "";
    }
    // The example photos already come in both sizes.
    const large = path.join(root, "images", file.replace(/\.webp$/, "-large.webp"));
    const name = `${slug}-${label.toLowerCase().replaceAll(" ", "-")}`;
    try {
      if (!google && main && file.endsWith(".webp") && existsSync(large)) {
        const src = await save(name, (to) => copyFile(path.join(root, "images", file), to));
        return `{ src: ${src}, large: ${await save(`${name}-large`, (to) => copyFile(large, to))}, alt: ${JSON.stringify(alt)} }`;
      }
      const picture = sharp(await read()).rotate();
      const size = (width: number) => (to: string) =>
        picture.clone().resize({ width, height: Math.round((width * 5) / 4), fit: main ? "cover" : "inside", withoutEnlargement: true }).webp({ quality: 82 }).toFile(to);
      if (!main) return `{ src: ${await save(name, size(720))}, alt: ${JSON.stringify(alt)} }`;
      const { autoOrient } = await picture.metadata();
      if (Math.min(autoOrient.width, autoOrient.height) < 600) warnings.push(`${slug}: ${label} "${file}" is small and may look blurred. Use one at least 1200 pixels wide.`);
      // Never ask for more than the photo has, so small photos are still trimmed to 4:5.
      const width = Math.floor(Math.min(autoOrient.width, (autoOrient.height * 4) / 5));
      const trimmed = (w: number) => size(Math.min(w, width));
      return `{ src: ${await save(name, trimmed(720))}, large: ${await save(`${name}-large`, trimmed(1200))}, alt: ${JSON.stringify(alt)} }`;
    } catch (error) {
      problems.push(`${slug}: ${label} "${file}" cannot be read. Save it as JPG, PNG or WebP. iPhone HEIC photos need converting first. (${(error as Error).message})`);
      return "";
    }
  }

  /** Many products share a box, so each box picture is saved once. */
  const boxes = new Map<string, string>();
  const lines: string[] = [];
  const stories: Record<string, Story> = {};
  const catalogue: Piece[] = [];
  for (const { photo, wornPhoto, trueSizePhoto, boxPhoto, story, feeling, ...rest } of products) {
    const { slug, name, path, colour, style, occasion, material, priceCents, stock, detail, description, option, isExample } = rest;
    const about = (title: string) => story?.parts.find(([t]) => t === title)?.[1];
    catalogue.push({
      slug, name, path, colour, style, occasion, feeling, material, priceCents, stock, detail, description, choices: option?.values, example: isExample || undefined,
      flatters: about("How it flatters"), goesWith: about("Colours that go with it"),
    });
    if (story) stories[rest.slug] = story;
    const parts = [`photo: ${await prepare(rest.slug, "Photo", photo, true)}`];
    if (wornPhoto) parts.push(`wornPhoto: ${await prepare(rest.slug, "Worn photo", wornPhoto, false)}`);
    if (trueSizePhoto) parts.push(`trueSizePhoto: ${await prepare(rest.slug, "True size photo", trueSizePhoto, false)}`);
    if (boxPhoto) {
      const key = JSON.stringify(boxPhoto);
      if (!boxes.has(key)) boxes.set(key, await prepare(`box-${boxes.size + 1}`, "Box photo", boxPhoto, false));
      parts.push(`boxPhoto: ${boxes.get(key)}`);
    }
    lines.push(`  { ...${JSON.stringify(rest)}, ${parts.join(", ")} },`);
  }
  if (problems.length) stop(problems);

  await writeFile(
    path.join(out, "products.ts"),
    `// Made by scripts/products.ts. Do not edit; change the product sheet instead.\nimport type { Product } from "@/lib/products";\n${imports.join("\n")}\n\nexport const products: Product[] = [\n${lines.join("\n")}\n];\n`,
  );
  // Kept apart so that pages listing many products do not download every write-up.
  await writeFile(
    path.join(out, "stories.ts"),
    `// Made by scripts/products.ts. Do not edit; change the product sheet instead.\nimport type { Story } from "@/lib/story";\n\nexport const stories: Record<string, Story> = ${JSON.stringify(stories, null, 2)};\n`,
  );
  // For the stylist chat on the server: no photos, and only what the product pages already say, plus the feeling tags.
  await writeFile(
    path.join(out, "catalogue.ts"),
    `// Made by scripts/products.ts. Do not edit; change the product sheet instead.\nimport type { Piece } from "../stylist/search.ts";\n\nexport const catalogue: Piece[] = ${JSON.stringify(catalogue, null, 2)};\n`,
  );
  // The admin page copies this in when its product list is empty.
  await writeFile(path.join(out, "sheet.ts"), `// Made by scripts/products.ts. Do not edit.\nexport const sheet: string = ${JSON.stringify(sheet)};\n`);
  const shown = warnings.slice(0, 5);
  if (warnings.length) console.warn(`${warnings.length} things to check before customers see this:\n${shown.map((w) => `  - ${w}`).join("\n")}${warnings.length > 5 ? `\n  - and ${warnings.length - 5} more` : ""}`);
  console.log(`${products.length} products ready, from ${database ? "the shop's database" : google ? "Google" : "data/products.csv"}.`);
}

main().catch((error: Error) => {
  console.error(`\nThe product list could not be read. The website was not changed.\n  ${error.message}\n`);
  process.exit(1);
});
