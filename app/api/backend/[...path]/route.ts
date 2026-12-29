import { NextRequest, NextResponse } from "next/server";
import { API_URL, fail, isSameOrigin, safePath, SESSION_COOKIE } from "@/lib/server/backend";

// only what the dashboard uses
const ALLOWED = /^(admin(\/|$)|user\/profile$|meta\/options$)/;
const PASS_BACK = [
  "content-type",
  "content-length",
  "content-range",
  "accept-ranges",
];

// adds the admin's token, which the browser itself never sees
async function forward(
  req: NextRequest,
  { params }: { params: Promise<{ path: string[] }> },
) {
  const path = safePath((await params).path);
  if (!path || !ALLOWED.test(path)) return fail(404, "Not found");
  if (req.method !== "GET" && !isSameOrigin(req)) return fail(403, "Not allowed");
  const token = req.cookies.get(SESSION_COOKIE)?.value;
  if (!token) return fail(401, "Please sign in");

  const headers = new Headers({ authorization: `Bearer ${token}` });
  for (const name of ["content-type", "range"]) {
    const value = req.headers.get(name);
    if (value) headers.set(name, value);
  }
  const init: RequestInit & { duplex?: "half" } = {
    method: req.method,
    headers,
    cache: "no-store",
    signal: req.signal,
  };
  if (req.method !== "GET" && req.body) {
    init.body = req.body;
    init.duplex = "half";
  }

  let upstream: Response;
  try {
    upstream = await fetch(`${API_URL}/api/v1/${path}${req.nextUrl.search}`, init);
  } catch {
    return fail(502, "The GENB server can't be reached");
  }
  const res = new NextResponse(upstream.body, { status: upstream.status });
  for (const name of PASS_BACK) {
    const value = upstream.headers.get(name);
    if (value) res.headers.set(name, value);
  }
  res.headers.set("cache-control", "no-store");
  res.headers.set("x-content-type-options", "nosniff");
  // expired, or signed out from elsewhere
  if (upstream.status === 401) res.cookies.delete(SESSION_COOKIE);
  return res;
}

export { forward as GET, forward as POST, forward as PATCH, forward as DELETE };
