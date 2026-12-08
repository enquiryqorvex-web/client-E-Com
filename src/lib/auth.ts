import { betterAuth } from "better-auth";
import { nextCookies } from "better-auth/next-js";
import { getPool } from "./db";

export const auth = betterAuth({
  appName: "NM Collections",
  database: getPool(),
  emailAndPassword: { enabled: true, minPasswordLength: 6, autoSignIn: true },
  user: {
    additionalFields: {
      phone: { type: "string", required: false, input: true },
    },
  },
  session: { cookieCache: { enabled: true, maxAge: 5 * 60 } },
  plugins: [nextCookies()],
});

/** Owner accounts come from OWNER_EMAILS (comma separated). */
export function isOwnerEmail(email?: string | null) {
  if (!email) return false;
  const list = (process.env.OWNER_EMAILS ?? "").split(",").map((e) => e.trim().toLowerCase()).filter(Boolean);
  return list.includes(email.toLowerCase());
}
