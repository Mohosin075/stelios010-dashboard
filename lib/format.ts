export const fileUrl = (path?: string | null) => {
  if (!path) return undefined;
  return /^https?:\/\//.test(path) ? path : `/files/${path.replace(/^\//, "")}`;
};

const invalid = (value?: string | null) => !value || Number.isNaN(Date.parse(value));

export const formatDate = (value?: string | null) =>
  invalid(value)
    ? "—"
    : new Date(value!).toLocaleDateString("en-US", {
        month: "short",
        day: "numeric",
        year: "numeric",
      });

export const formatDateTime = (value?: string | null) =>
  invalid(value)
    ? "—"
    : new Date(value!).toLocaleString("en-US", { dateStyle: "medium", timeStyle: "short" });

export const timeAgo = (value: string) => {
  const minutes = Math.floor((Date.now() - Date.parse(value)) / 60_000);
  if (minutes < 1) return "Just now";
  if (minutes < 60) return `${minutes} min ago`;
  if (minutes < 1440) return `${Math.floor(minutes / 60)} h ago`;
  if (minutes < 10_080) return `${Math.floor(minutes / 1440)} d ago`;
  return formatDate(value);
};

export const formatMoney = (cents: number) =>
  (cents / 100).toLocaleString("en-US", {
    style: "currency",
    currency: "USD",
    minimumFractionDigits: cents % 100 ? 2 : 0,
  });

const names = new Intl.DisplayNames(["en"], { type: "region" });
export const countryName = (code?: string | null) => {
  if (!code) return undefined;
  try {
    return names.of(code) ?? code;
  } catch {
    return code;
  }
};

export const placeOf = (
  who?: { city?: string; state?: string; country?: string } | null,
) => [who?.city || who?.state, countryName(who?.country)].filter(Boolean).join(", ") || "—";

export const initialsOf = (name?: string | null) =>
  (name ?? "?")
    .split(/\s+/)
    .filter(Boolean)
    .slice(0, 2)
    .map((word) => word[0].toUpperCase())
    .join("") || "?";

export const capitalize = (text?: string | null) =>
  text ? text[0].toUpperCase() + text.slice(1).replace(/_/g, " ") : "—";

export const CATEGORIES = ["hand", "elbow", "arm", "knee", "foot", "leg"] as const;
export const categoryLabel = (category?: string) =>
  category ? `Bionic ${capitalize(category)}` : "—";
export const limbLabel = (side?: string) =>
  side === "upper" ? "Upper Limb" : side === "lower" ? "Lower Limb" : "—";

export const AUDIENCES: Record<string, string> = {
  all: "All Users",
  active: "Active Users",
  future: "Future Users",
  pioneer: "Pioneers",
};
