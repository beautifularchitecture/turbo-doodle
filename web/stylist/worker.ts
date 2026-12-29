/** The only server code on the site. Cloudflare serves every page from out/ and sends /api/ here. */
import { catalogue } from "../generated/catalogue.ts";
import { handleChat } from "./chat.ts";
import instructions from "./instructions.txt";
import { workersAi, type WorkersAi } from "./model.ts";

type Env = {
  AI: WorkersAi;
  STYLIST_MODEL: string;
  CHAT_LIMIT: { limit: (options: { key: string }) => Promise<{ success: boolean }> };
  ASSETS: { fetch: (request: Request) => Promise<Response> };
};

const worker = {
  async fetch(request: Request, env: Env): Promise<Response> {
    if (new URL(request.url).pathname.replace(/\/$/, "") !== "/api/stylist") return env.ASSETS.fetch(request);
    return handleChat(request, {
      model: workersAi(env.AI, env.STYLIST_MODEL),
      instructions,
      catalogue,
      allowed: async (key) => (await env.CHAT_LIMIT.limit({ key })).success,
    });
  },
};

export default worker;
