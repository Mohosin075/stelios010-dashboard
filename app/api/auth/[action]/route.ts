import { NextRequest, NextResponse } from "next/server";
import {
  callApi,
  cookieOptions,
  fail,
  isSameOrigin,
  RESET_COOKIE,
  SESSION_COOKIE,
} from "@/lib/server/backend";

const MONTH = 30 * 24 * 60 * 60;
const done = (message = "") => NextResponse.json({ success: true, message });

type Body = Record<string, unknown>;
type Handler = (req: NextRequest, body: Body) => Promise<NextResponse>;

const post = (path: string, body: Body, token?: string) =>
  callApi(path, {
    method: "POST",
    body: JSON.stringify(body),
    headers: token ? { authorization: token } : {},
  });

const login: Handler = async (req, { email, password, remember }) => {
  const result = await post("/auth/login", { email, password });
  if (!result.ok) return fail(result.status, result.json.message);
  const token = result.json.data.accessToken as string;
  const profile = await callApi("/user/profile", {
    headers: { authorization: `Bearer ${token}` },
  });
  if (!profile.ok) return fail(profile.status, profile.json.message);
  if (!["ADMIN", "SUPER_ADMIN"].includes(profile.json.data.role)) {
    return fail(403, "This account can't use the admin portal");
  }
  const res = done();
  res.cookies.set(SESSION_COOKIE, token, cookieOptions(req, remember ? MONTH : undefined));
  // kept so a password change can renew the cookie the same way
  if (remember) res.cookies.set("genb_remember", "1", cookieOptions(req, MONTH));
  else res.cookies.delete("genb_remember");
  return res;
};

const logout: Handler = async () => {
  const res = done();
  res.cookies.delete(SESSION_COOKIE);
  return res;
};

const forgot: Handler = async (_req, { email }) => {
  const result = await post("/auth/forget-password", { email });
  return result.ok ? done(result.json.message) : fail(result.status, result.json.message);
};

const verify: Handler = async (req, { email, code }) => {
  const result = await post("/auth/verify-email", { email, oneTimeCode: Number(code) });
  if (!result.ok) return fail(result.status, result.json.message);
  const token = result.json.data?.resetToken;
  if (!token) return fail(400, "Ask for a new code");
  const res = done();
  res.cookies.set(RESET_COOKIE, token, cookieOptions(req, 15 * 60));
  return res;
};

const reset: Handler = async (req, { newPassword, confirmPassword }) => {
  const token = req.cookies.get(RESET_COOKIE)?.value;
  if (!token) return fail(400, "This reset has expired. Ask for a new code");
  const result = await post("/auth/reset-password", { newPassword, confirmPassword }, token);
  if (!result.ok) return fail(result.status, result.json.message);
  const res = done();
  res.cookies.delete(RESET_COOKIE);
  res.cookies.delete(SESSION_COOKIE);
  return res;
};

// the API signs every session out and answers with a new token
const password: Handler = async (req, body) => {
  const token = req.cookies.get(SESSION_COOKIE)?.value;
  if (!token) return fail(401, "Please sign in");
  const { currentPassword, newPassword, confirmPassword } = body;
  const result = await post(
    "/auth/change-password",
    { currentPassword, newPassword, confirmPassword },
    `Bearer ${token}`,
  );
  if (!result.ok) return fail(result.status, result.json.message);
  const res = done("Password changed");
  const remember = req.cookies.has("genb_remember");
  res.cookies.set(
    SESSION_COOKIE,
    result.json.data.accessToken,
    cookieOptions(req, remember ? MONTH : undefined),
  );
  return res;
};

const ACTIONS = new Map<string, Handler>(
  Object.entries({ login, logout, forgot, verify, reset, password }),
);

export async function POST(
  req: NextRequest,
  { params }: { params: Promise<{ action: string }> },
) {
  const handler = ACTIONS.get((await params).action);
  if (!handler) return fail(404, "Not found");
  if (!isSameOrigin(req)) return fail(403, "Not allowed");
  const body = await req.json().catch(() => ({}));
  return handler(req, body && typeof body === "object" ? body : {});
}
