import type { NextAuthConfig } from "next-auth";

/**
 * Cấu hình dùng chung (không phụ thuộc Prisma/bcrypt) để chạy được trong middleware.
 */
export const authConfig = {
  trustHost: true,
  pages: { signIn: "/login" },
  session: { strategy: "jwt", maxAge: 60 * 60 * 8 },
  providers: [],
  callbacks: {
    authorized({ auth, request }) {
      const { pathname } = request.nextUrl;
      const isLoggedIn = !!auth?.user;
      if (pathname.startsWith("/learn") || pathname.startsWith("/instructor") || pathname.startsWith("/admin")) {
        if (!isLoggedIn) return false;
        const role = (auth?.user as { role?: string } | undefined)?.role;
        if (pathname.startsWith("/admin") && role !== "ADMIN") {
          return Response.redirect(new URL(role === "INSTRUCTOR" ? "/instructor" : "/learn", request.nextUrl));
        }
        if (pathname.startsWith("/instructor") && role !== "INSTRUCTOR" && role !== "ADMIN") {
          return Response.redirect(new URL("/learn", request.nextUrl));
        }
      }
      return true;
    },
    jwt({ token, user }) {
      if (user) {
        token.uid = (user as { id?: string }).id;
        token.role = (user as { role?: string }).role;
      }
      return token;
    },
    session({ session, token }) {
      if (session.user) {
        (session.user as { id?: string }).id = token.uid as string;
        (session.user as { role?: string }).role = token.role as string;
      }
      return session;
    },
  },
} satisfies NextAuthConfig;
