import { createSign } from "node:crypto";

/** Reads a private Google Sheet and Drive folder that were shared with a service account. Read-only. */
export type Drive = { sheet: () => Promise<string>; photos: () => Promise<Map<string, () => Promise<Buffer>>> };

const NAMES = ["GOOGLE_SERVICE_ACCOUNT", "PRODUCT_SHEET_ID", "PRODUCT_PHOTOS_FOLDER_ID"];

/** Null when none of the settings are there, so the site uses the files in data/. */
export function googleDrive(): Drive | null {
  const missing = NAMES.filter((name) => !process.env[name]);
  if (missing.length === NAMES.length) return null;
  if (missing.length) throw new Error(`Google is only partly set up. Missing: ${missing.join(", ")}`);

  let account: { client_email?: string; private_key?: string };
  try {
    account = JSON.parse(process.env.GOOGLE_SERVICE_ACCOUNT!);
  } catch {
    account = {};
  }
  const { client_email, private_key } = account;
  if (!client_email || !private_key) throw new Error("GOOGLE_SERVICE_ACCOUNT must be the whole key file from Google, including the { }");

  let token: Promise<string> | undefined;
  const get = async (path: string) => {
    token ??= signIn(client_email, private_key);
    const response = await fetch(`https://www.googleapis.com/drive/v3/files${path}`, {
      headers: { Authorization: `Bearer ${await token}` },
      signal: AbortSignal.timeout(60_000),
    });
    if (response.status === 404) throw new Error("Google cannot find the sheet or photo folder. Check its ID, and share it with the service account's email address as Viewer.");
    if (!response.ok) throw new Error(`Google answered ${response.status}: ${(await response.text()).slice(0, 300)}`);
    return response;
  };

  return {
    sheet: async () => (await get(`/${encodeURIComponent(process.env.PRODUCT_SHEET_ID!)}/export?mimeType=text/csv`)).text(),
    photos: async () => {
      const found = new Map<string, () => Promise<Buffer>>();
      let page = "";
      do {
        const query = new URLSearchParams({
          q: `'${process.env.PRODUCT_PHOTOS_FOLDER_ID}' in parents and trashed = false`,
          fields: "nextPageToken,files(id,name)",
          pageSize: "1000",
          supportsAllDrives: "true",
          includeItemsFromAllDrives: "true",
          ...(page && { pageToken: page }),
        });
        const list = (await (await get(`?${query}`)).json()) as { nextPageToken?: string; files: { id: string; name: string }[] };
        for (const { id, name } of list.files) {
          const key = name.toLowerCase();
          if (found.has(key)) throw new Error(`Two photos in the Drive folder are called "${name}". Rename or delete one.`);
          found.set(key, async () => Buffer.from(await (await get(`/${id}?alt=media&supportsAllDrives=true`)).arrayBuffer()));
        }
        page = list.nextPageToken ?? "";
      } while (page);
      return found;
    },
  };
}

async function signIn(email: string, key: string) {
  const encode = (value: object) => Buffer.from(JSON.stringify(value)).toString("base64url");
  const now = Math.floor(Date.now() / 1000);
  const claim = `${encode({ alg: "RS256", typ: "JWT" })}.${encode({
    iss: email, scope: "https://www.googleapis.com/auth/drive.readonly", aud: "https://oauth2.googleapis.com/token", iat: now, exp: now + 3600,
  })}`;
  const response = await fetch("https://oauth2.googleapis.com/token", {
    method: "POST",
    body: new URLSearchParams({
      grant_type: "urn:ietf:params:oauth:grant-type:jwt-bearer",
      assertion: `${claim}.${createSign("RSA-SHA256").update(claim).sign(key, "base64url")}`,
    }),
    signal: AbortSignal.timeout(60_000),
  });
  if (!response.ok) throw new Error(`Google sign-in failed (${response.status}). Check GOOGLE_SERVICE_ACCOUNT.`);
  return ((await response.json()) as { access_token: string }).access_token;
}
