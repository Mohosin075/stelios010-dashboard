"use client";

import { useApi } from "@/lib/api";
import type { Option } from "@/components/ui/kit";

// the API's own list, so every choice is one it accepts
export function useCountries(): readonly Option[] {
  const { data } = useApi<{ countries: { code: string; name: string }[] }>("/meta/options");
  return [["", "Not set"], ...(data?.countries ?? []).map((c): Option => [c.code, c.name])];
}
