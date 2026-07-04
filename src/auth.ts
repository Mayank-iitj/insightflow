import NextAuth from "next-auth";
import Google from "next-auth/providers/google";

export const { handlers, signIn, signOut, auth } = NextAuth({
  // Reads AUTH_GOOGLE_ID / AUTH_GOOGLE_SECRET from the environment automatically.
  providers: [Google],
  // Send users to our custom login page instead of the built-in one.
  pages: {
    signIn: "/login",
  },
  // Allow auth to work behind proxies / non-Vercel hosts (Docker, k8s, etc.).
  trustHost: true,
});
