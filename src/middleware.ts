import NextAuth from "next-auth";
import { authConfig } from "@/server/auth/config";

const { auth } = NextAuth(authConfig);

export default auth((req) => {
  const isLoggedIn = !!req.auth?.user;

  if (!isLoggedIn) {
    return Response.redirect(new URL("/login", req.nextUrl.origin));
  }

  return;
});

export const config = {
  matcher: [
    "/dashboard/:path*",
    "/household/:path*",
    "/expenses/:path*",
    "/activity/:path*",
    "/settings/:path*",
  ],
};
