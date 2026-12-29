import { NextRequest, NextResponse } from "next/server";
import { API_URL, fail, safePath } from "@/lib/server/backend";

// public photos and videos of the API; it may not be reachable from the browser
export async function GET(
  req: NextRequest,
  { params }: { params: Promise<{ path: string[] }> },
) {
  const path = safePath((await params).path);
  if (!path) return fail(404, "Not found");
  const range = req.headers.get("range");
  let upstream: Response;
  try {
    upstream = await fetch(`${API_URL}/${path}`, {
      headers: range ? { range } : {},
      cache: "no-store",
      signal: req.signal,
    });
  } catch {
    return fail(502, "The GENB server can't be reached");
  }
  const type = upstream.headers.get("content-type") ?? "";
  // never a page or script under the dashboard's own address
  if (!upstream.ok || !/^(image\/(?!svg)|video\/)/.test(type)) {
    return fail(404, "Not found");
  }
  const res = new NextResponse(upstream.body, { status: upstream.status });
  for (const name of ["content-type", "content-length", "content-range", "accept-ranges"]) {
    const value = upstream.headers.get(name);
    if (value) res.headers.set(name, value);
  }
  res.headers.set("cache-control", "private, max-age=3600");
  res.headers.set("x-content-type-options", "nosniff");
  return res;
}
