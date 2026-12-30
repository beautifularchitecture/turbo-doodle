import { drizzleAdapter } from "better-auth/adapters/drizzle";
import { betterAuth } from "better-auth/minimal";
import { magicLink } from "better-auth/plugins/magic-link";
import { isAdmin } from "./admin.ts";
import { adminSignInEmail, signInEmail } from "./email.ts";
import { type Database, type ShopEnv, whatIsOpen } from "./env.ts";
import * as schema from "./schema.ts";

const MINUTES = 10;
const DAY = 24 * 60 * 60;
/** Everything else the sign-in library offers is refused. */
export const AUTH_PATHS = new Set(["sign-in/social", "callback/google", "sign-in/magic-link", "magic-link/verify", "sign-out", "delete-user", "error"]);

/** Google's keys to someone's account. We never use them, so we never keep them. */
const withoutTokens = async <T extends object>(data: T) => ({
  data: { ...data, accessToken: null, refreshToken: null, idToken: null, accessTokenExpiresAt: null, refreshTokenExpiresAt: null },
});

export function makeAuth(env: ShopEnv, db: Database, origin: string) {
  const open = whatIsOpen(env);
  return betterAuth({
    baseURL: origin,
    basePath: "/api/auth",
    secret: env.AUTH_SECRET,
    trustedOrigins: [origin],
    database: drizzleAdapter(db, { provider: "sqlite", schema }),
    session: { expiresIn: 30 * DAY, updateAge: DAY },
    user: { deleteUser: { enabled: true } },
    account: { updateAccountOnSignIn: false },
    databaseHooks: { account: { create: { before: withoutTokens }, update: { before: withoutTokens } } },
    socialProviders: open.google ? { google: { clientId: env.GOOGLE_CLIENT_ID!, clientSecret: env.GOOGLE_CLIENT_SECRET!, prompt: "select_account" } } : {},
    plugins: open.email
      ? [magicLink({
          expiresIn: MINUTES * 60,
          storeToken: "hashed",
          // The code sits after "#", so it never reaches server logs, and email scanners that open links do not use it up.
          sendMagicLink: async ({ email, token }) => {
            // The admin page can change prices, so the people who run the shop can only use Google.
            const useGoogle = open.google && !env.ALLOW_EXAMPLES && isAdmin(env, { email: email.toLowerCase() });
            await env.EMAIL!.send(useGoogle ? adminSignInEmail(env, email, `${origin}/account/`) : signInEmail(env, email, `${origin}/account/#token=${token}`, MINUTES));
          },
        })]
      : [],
    advanced: { ipAddress: { ipAddressHeaders: ["cf-connecting-ip"] } },
    // handle.ts limits tries before they get here.
    rateLimit: { enabled: false },
    telemetry: { enabled: false },
  });
}
export type Auth = ReturnType<typeof makeAuth>;
