import { DefaultSession } from "next-auth";

// Auth.js's default session.user has no `id`. We attach one in the jwt/session
// callbacks (see server/auth/config.ts) — this augments the type so TypeScript
// knows about it everywhere `auth()` is called.
declare module "next-auth" {
  interface Session {
    user: {
      id: string;
    } & DefaultSession["user"];
  }
}

declare module "next-auth/jwt" {
  interface JWT {
    id: string;
  }
}
