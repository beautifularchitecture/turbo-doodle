/** The only server code on the site. Cloudflare serves every page from out/ and sends /api/ here. */
import { catalogue } from "../generated/catalogue.ts";
import { openDatabase, type ShopEnv } from "../shop/env.ts";
import { handleShop } from "../shop/handle.ts";
import { withLiveStock } from "../shop/stock.ts";
import { handleChat, withNames } from "./chat.ts";
import instructions from "./instructions.txt";
import { workersAi, type WorkersAi } from "./model.ts";

type Env = ShopEnv & {
  AI: WorkersAi;
  STYLIST_MODEL: string;
  CHAT_LIMIT: { limit: (options: { key: string }) => Promise<{ success: boolean }> };
  ASSETS: { fetch: (request: Request) => Promise<Response> };
};

const worker = {
  async fetch(request: Request, env: Env, context: { waitUntil: (work: Promise<unknown>) => void }): Promise<Response> {
    const { pathname } = new URL(request.url);
    if (!pathname.startsWith("/api/")) return env.ASSETS.fetch(request);
    if (pathname.replace(/\/$/, "") !== "/api/stylist") {
      try {
        return await handleShop(request, env, catalogue, (work) => context.waitUntil(work));
      } catch (error) {
        console.error(error);
        return Response.json({ message: "Something went wrong. Please try again." }, { status: 500 });
      }
    }
    return handleChat(request, {
      model: workersAi(env.AI, env.STYLIST_MODEL),
      instructions: withNames(instructions),
      // The chat still works if the database does not.
      catalogue: env.DB ? await withLiveStock(openDatabase(env), catalogue).catch(() => catalogue) : catalogue,
      allowed: async (key) => (await env.CHAT_LIMIT.limit({ key })).success,
    });
  },
};

export default worker;
