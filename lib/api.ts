"use client";

import { useCallback, useEffect, useState } from "react";
import { toast } from "sonner";

export type Pagination = { page: number; limit: number; total: number; totalPage: number };
type Envelope<T> = {
  success: boolean;
  message?: string;
  data: T;
  pagination?: Pagination;
  errorMessages?: { path: string | number; message: string }[];
};

const request = async <T>(url: string, init?: RequestInit): Promise<Envelope<T>> => {
  let res: Response;
  try {
    res = await fetch(url, init);
  } catch {
    throw new Error("No connection. Check your network and try again");
  }
  const json = await res.json().catch(() => ({}));
  if (res.status === 401 && !url.startsWith("/api/auth/")) {
    window.location.assign("/login");
  }
  if (!res.ok) {
    throw new Error(
      json.errorMessages?.[0]?.message || json.message || "Something went wrong",
    );
  }
  return json;
};

const withBody = (method: string, body?: unknown): RequestInit =>
  body instanceof FormData
    ? { method, body }
    : {
        method,
        headers: { "content-type": "application/json" },
        body: JSON.stringify(body ?? {}),
      };

export const authCall = (action: string, body?: unknown) =>
  request(`/api/auth/${action}`, withBody("POST", body));

const at = (path: string) => `/api/backend${path}`;
export const api = {
  post: <T = unknown>(path: string, body?: unknown) =>
    request<T>(at(path), withBody("POST", body)),
  patch: <T = unknown>(path: string, body?: unknown) =>
    request<T>(at(path), withBody("PATCH", body)),
  delete: <T = unknown>(path: string, body?: unknown) =>
    request<T>(at(path), withBody("DELETE", body)),
};

// the API reads `data` as JSON next to the files
export const toForm = (data: unknown, files: Record<string, File[]>) => {
  const form = new FormData();
  form.append("data", JSON.stringify(data));
  for (const [name, list] of Object.entries(files)) {
    for (const file of list) form.append(name, file);
  }
  return form;
};

// pages that change something call this so counters elsewhere refresh
const CHANGED = "genb:changed";

type State<T> = { key: string; envelope?: Envelope<T>; error?: string };

// `path` null waits
export function useApi<T>(path: string | null) {
  const [state, setState] = useState<State<T>>({ key: "" });
  const [tick, setTick] = useState(0);

  useEffect(() => {
    if (!path) return;
    let current = true;
    request<T>(at(path)).then(
      (envelope) => current && setState({ key: path, envelope }),
      (error: Error) => current && setState({ key: path, error: error.message }),
    );
    return () => {
      current = false;
    };
  }, [path, tick]);

  const reload = useCallback(() => setTick((n) => n + 1), []);
  useEffect(() => {
    window.addEventListener(CHANGED, reload);
    return () => window.removeEventListener(CHANGED, reload);
  }, [reload]);

  const ready = state.key === path;
  return {
    data: ready ? state.envelope?.data : undefined,
    pagination: ready ? state.envelope?.pagination : undefined,
    error: ready ? state.error : undefined,
    loading: !ready,
    reload,
  };
}

type Params = Record<string, string | undefined>;
const PAGE_SIZE = 10;

export const withQuery = (path: string, params: Record<string, string | number | undefined>) => {
  const query = new URLSearchParams();
  for (const [key, value] of Object.entries(params)) {
    if (value !== undefined && value !== "") query.set(key, String(value));
  }
  const text = query.toString();
  return text ? `${path}?${text}` : path;
};

// a filter change goes back to the first page
export function useList<T>(path: string, params: Params = {}, limit = PAGE_SIZE) {
  const base = withQuery(path, params);
  const [at, setAt] = useState({ base, page: 1 });
  const page = at.base === base ? at.page : 1;
  const result = useApi<T[]>(withQuery(path, { ...params, page, limit }));
  // the last row of the last page was removed
  const total = result.pagination?.totalPage;
  if (total !== undefined && page > 1 && page > total) {
    setAt({ base, page: Math.max(1, total) });
  }
  return { ...result, rows: result.data ?? [], page, setPage: (n: number) => setAt({ base, page: n }) };
}
export type List<T> = ReturnType<typeof useList<T>>;

// how many rows match, for the numbers on tabs
export function useCount(path: string, params: Params = {}) {
  return useApi<unknown[]>(withQuery(path, { ...params, limit: 1 })).pagination?.total;
}

export function useDebounced(value: string, delay = 300) {
  const [late, setLate] = useState(value);
  useEffect(() => {
    const timer = setTimeout(() => setLate(value), delay);
    return () => clearTimeout(timer);
  }, [value, delay]);
  return late.trim();
}

// runs one change at a time and reports how it went
export function useAction() {
  const [busy, setBusy] = useState(false);
  const run = useCallback(async (work: () => Promise<unknown>, success?: string) => {
    setBusy(true);
    try {
      await work();
      if (success) toast.success(success);
      window.dispatchEvent(new Event(CHANGED));
      return true;
    } catch (error) {
      toast.error((error as Error).message);
      return false;
    } finally {
      setBusy(false);
    }
  }, []);
  return { busy, run };
}
