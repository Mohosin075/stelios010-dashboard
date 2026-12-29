import { NextRequest, NextResponse } from "next/server";

export const API_URL = (process.env.API_URL ?? "http://127.0.0.1:5003").replace(/\/$/, "");
export const SESSION_COOKIE = "genb_admin";
export const RESET_COOKIE = "genb_reset";

export const fail = (status: number, message: string) =>
  NextResponse.json({ success: false, message }, { status });

// a page on another site must not be able to act with the admin's cookie
export const isSameOrigin = (req: NextRequest) => {
  const origin = req.headers.get("origin");
  if (!origin) return false;
  const host = req.headers.get("x-forwarded-host") ?? req.headers.get("host");
  try {
    return new URL(origin).host === host;
  } catch {
    return false;
  }
};

export const cookieOptions = (req: NextRequest, maxAge?: number) => ({
  httpOnly: true,
  sameSite: "strict" as const,
  secure: (req.headers.get("x-forwarded-proto") ?? req.nextUrl.protocol).startsWith("https"),
  path: "/",
  ...(maxAge && { maxAge }),
});

export const safePath = (segments: string[]) =>
  segments.some((s) => !s || s === "." || s === ".." || /[\\/]/.test(s))
    ? null
    : segments.map(encodeURIComponent).join("/");

// JSON call to the API; a network failure becomes a 502
export const callApi = async (path: string, init: RequestInit = {}) => {
  try {
    const res = await fetch(`${API_URL}/api/v1${path}`, {
      ...init,
      headers: { "content-type": "application/json", ...init.headers },
      cache: "no-store",
    });
    const json = await res.json().catch(() => ({}));
    return { ok: res.ok, status: res.status, json };
  } catch {
    return { ok: false, status: 502, json: { message: "The GENB server can't be reached" } };
  }
};
