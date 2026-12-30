// Retakes the pictures in the main README. How to run it: ../../.github/skills/update-screenshots/SKILL.md
import { createRequire } from "node:module";
import { fileURLToPath } from "node:url";

const require = createRequire(import.meta.url);
const { chromium } = require("playwright");
const sharp = require("sharp");

const address = process.argv[2] ?? "http://localhost:3000";
const folder = fileURLToPath(new URL("../../docs/images/website/", import.meta.url));
const computer = { viewport: { width: 1280, height: 800 }, deviceScaleFactor: 1.5 };
const phone = { viewport: { width: 390, height: 800 }, deviceScaleFactor: 2 };
const pictures = [
  { name: "home", path: "/", screen: computer },
  { name: "collections", path: "/", screen: computer, scrollTo: ".home-collections h2" },
  { name: "shop", path: "/shop/", screen: computer },
  { name: "product", path: "/product/pearl-drop-earrings/", screen: computer },
  { name: "about", path: "/about/", screen: computer },
  { name: "phone", path: "/", screen: phone },
];

const browser = await chromium.launch();
try {
  for (const { name, path, screen, scrollTo } of pictures) {
    const page = await browser.newPage(screen);
    await page.goto(address + path, { waitUntil: "networkidle" });
    if (scrollTo) {
      await page.locator(scrollTo).evaluate((el) => window.scrollTo({ top: el.getBoundingClientRect().top + window.scrollY - 120, behavior: "instant" }));
    }
    await page.waitForTimeout(1500); // Let the lettering and earring settle.
    await sharp(await page.screenshot()).webp({ quality: 82 }).toFile(`${folder}${name}.webp`);
    await page.close();
    console.log(`${name}.webp`);
  }
} finally {
  await browser.close();
}
