import { NextResponse } from "next/server";
import type { NextRequest } from "next/server";

// NOTE: In this version of Next.js the `middleware` convention is deprecated and
// renamed to `proxy` (exported function must be named `proxy` or be the default
// export). This file lives in `src/` at the same level as `app/`.

// Optimistic auth check: we only look for the presence of Auth.js's session
// cookie here (cheap, runs on every matched request). Real verification happens
// on the server via `auth()` in route handlers / server components.
const SESSION_COOKIES = [
  "authjs.session-token", // dev (http)
  "__Secure-authjs.session-token", // prod (https)
];

export function proxy(request: NextRequest) {
  const hasSession = SESSION_COOKIES.some(
    (name) => request.cookies.get(name)?.value,
  );

  if (!hasSession) {
    const loginUrl = new URL("/login", request.url);
    loginUrl.searchParams.set("callbackUrl", request.nextUrl.pathname);
    return NextResponse.redirect(loginUrl);
  }

  return NextResponse.next();
}

export const config = {
  // Protect the dashboard and everything under it.
  matcher: ["/dashboard/:path*"],
};
