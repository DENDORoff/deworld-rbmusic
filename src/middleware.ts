import { NextResponse, type NextRequest } from "next/server";

const ANON_COOKIE = "rbm_anon";
const CSRF_COOKIE = "rbm_csrf";
const SESSION_COOKIE = "rbm_session";

function randomToken(): string {
  const bytes = crypto.getRandomValues(new Uint8Array(24));
  let s = "";
  for (const b of bytes) s += b.toString(16).padStart(2, "0");
  return s;
}

async function deriveCsrf(secret: string): Promise<string> {
  const pepper = process.env.SESSION_SECRET || "";
  const enc = new TextEncoder();
  const key = await crypto.subtle.importKey(
    "raw",
    enc.encode(pepper),
    { name: "HMAC", hash: "SHA-256" },
    false,
    ["sign"],
  );
  const sig = await crypto.subtle.sign("HMAC", key, enc.encode(`csrf:${secret}`));
  const bytes = new Uint8Array(sig);
  let bin = "";
  for (const b of bytes) bin += String.fromCharCode(b);
  return btoa(bin).replace(/\+/g, "-").replace(/\//g, "_").replace(/=+$/g, "");
}

export async function middleware(request: NextRequest) {
  const { pathname } = request.nextUrl;
  // Skip static assets
  if (
    pathname.startsWith("/_next") ||
    pathname.startsWith("/favicon") ||
    pathname.includes(".")
  ) {
    return NextResponse.next();
  }

  const response = NextResponse.next();
  const hasSession = request.cookies.get(SESSION_COOKIE)?.value;
  const anon = request.cookies.get(ANON_COOKIE)?.value;

  // For authenticated sessions, make sure CSRF cookie exists (derived from session token)
  if (hasSession) {
    const expected = await deriveCsrf(hasSession);
    const current = request.cookies.get(CSRF_COOKIE)?.value;
    if (current !== expected) {
      response.cookies.set({
        name: CSRF_COOKIE,
        value: expected,
        httpOnly: false,
        sameSite: "lax",
        secure: process.env.NODE_ENV === "production",
        path: "/",
      });
    }
    return response;
  }

  // Anonymous visitors: ensure anon + csrf cookies for forms (login/register)
  if (!anon) {
    const secret = randomToken();
    const csrf = await deriveCsrf(secret);
    const isProd = process.env.NODE_ENV === "production";
    response.cookies.set({
      name: ANON_COOKIE,
      value: secret,
      httpOnly: true,
      sameSite: "lax",
      secure: isProd,
      path: "/",
      maxAge: 60 * 60 * 2,
    });
    response.cookies.set({
      name: CSRF_COOKIE,
      value: csrf,
      httpOnly: false,
      sameSite: "lax",
      secure: isProd,
      path: "/",
      maxAge: 60 * 60 * 2,
    });
  } else {
    const expected = await deriveCsrf(anon);
    const current = request.cookies.get(CSRF_COOKIE)?.value;
    if (current !== expected) {
      response.cookies.set({
        name: CSRF_COOKIE,
        value: expected,
        httpOnly: false,
        sameSite: "lax",
        secure: process.env.NODE_ENV === "production",
        path: "/",
        maxAge: 60 * 60 * 2,
      });
    }
  }

  return response;
}

export const config = {
  matcher: ["/((?!_next/static|_next/image|favicon.ico).*)"],
};

