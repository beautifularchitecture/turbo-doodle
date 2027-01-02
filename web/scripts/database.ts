/** Reads the published products and their photos from the shop's database, through the live website. */
const NAMES = ["SHOP_ADDRESS", "BUILD_KEY"];

/** Null when the settings are not there, so the site uses the product sheet. */
export function shopDatabase() {
  const missing = NAMES.filter((name) => !process.env[name]);
  if (missing.length === NAMES.length) return null;
  if (missing.length) throw new Error(`The shop's database is only partly set up. Missing: ${missing.join(", ")}`);
  const ask = (path: string) => fetch(`${process.env.SHOP_ADDRESS!.replace(/\/$/, "")}/api/build/${path}`, {
    headers: { Authorization: `Bearer ${process.env.BUILD_KEY}` },
    signal: AbortSignal.timeout(60_000),
  });
  const get = async (path: string) => {
    const response = await ask(path);
    if (response.status === 404) throw new Error('Nothing is published yet. Open the admin page and press "Publish".');
    if (!response.ok) throw new Error(`The shop's database answered ${response.status} for ${path}. Check BUILD_KEY.`);
    return response;
  };
  return {
    /** Settings and wording from the admin page. Nothing is published at first, and an older server does not know them. */
    website: async (): Promise<Record<string, string>> => {
      const response = await ask("website");
      if (response.status === 404) return {};
      if (!response.ok) throw new Error(`The shop's database answered ${response.status} for website. Check BUILD_KEY.`);
      return response.json();
    },
    sheet: async () => (await get("sheet")).text(),
    photos: async () => {
      const names = (await (await get("photos")).json()) as string[];
      return new Map(names.map((name) => [name, async () => Buffer.from(await (await get(`photos/${encodeURIComponent(name)}`)).arrayBuffer())]));
    },
  };
}
