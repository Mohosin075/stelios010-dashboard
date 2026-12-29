"use client";
/* eslint-disable @next/next/no-img-element -- uploads come through /files, the optimizer adds nothing */

import React, { useEffect, useId, useRef, useState } from "react";
import Link from "next/link";
import { ArrowLeft, ChevronDown, Search, X } from "lucide-react";
import { Pagination } from "@/components/ui/Pagination";
import type { List } from "@/lib/api";
import { fileUrl, initialsOf } from "@/lib/format";
import { cn } from "@/lib/utils";

// ---------------------------------------------------------------- badges
const TONES = {
  green: "bg-[#0D261E] text-[#10B981] border-[#10B981]/20",
  yellow: "bg-[#28220F] text-[#FACC15] border-[#FACC15]/20",
  gold: "bg-[#252110] text-[#FFC800] border-[#FFC800]/25",
  red: "bg-[#2D1619] text-[#F87171] border-[#F87171]/20",
  blue: "bg-[#1A1B30] text-[#818CF8] border-[#818CF8]/20",
  gray: "bg-[#1C1E24] text-gray-400 border-gray-700/40",
} as const;
export type Tone = keyof typeof TONES;

export const Badge = ({ tone, children }: { tone: Tone; children: React.ReactNode }) => (
  <span
    className={cn(
      "inline-flex items-center px-2.5 py-0.5 rounded-full text-[11px] font-medium border whitespace-nowrap",
      TONES[tone],
    )}
  >
    {children}
  </span>
);

// every status the API uses, in the words the dashboard shows
const STATUSES: Record<string, [Tone, string]> = {
  active: ["green", "Active"],
  approved: ["green", "Approved"],
  verified: ["green", "Verified"],
  sent: ["green", "Sent"],
  resolved: ["green", "Resolved"],
  pending: ["yellow", "Pending"],
  sending: ["yellow", "Sending"],
  scheduled: ["yellow", "Scheduled"],
  unread: ["yellow", "Unread"],
  suspended: ["red", "Suspended"],
  rejected: ["red", "Rejected"],
  delete: ["red", "Rejected"],
  expired: ["red", "Expired"],
  cancelled: ["gray", "Cancelled"],
  dismissed: ["gray", "Dismissed"],
  inactive: ["gray", "Inactive"],
  unverified: ["gray", "Unverified"],
  read: ["gray", "Read"],
  closed: ["gray", "Completed"],
  none: ["gray", "None"],
};
export const StatusBadge = ({ status, label }: { status: string; label?: string }) => {
  const [tone, text] = STATUSES[status] ?? ["gray", status];
  return <Badge tone={tone}>{label ?? text}</Badge>;
};

export const TypeBadge = ({ type }: { type?: string }) =>
  type === "future" ? (
    <Badge tone="blue">Future User</Badge>
  ) : type === "pioneer" ? (
    <Badge tone="gold">Pioneer</Badge>
  ) : (
    <Badge tone="green">Active User</Badge>
  );

// ---------------------------------------------------------------- buttons
const BUTTONS = {
  primary:
    "font-bold text-black bg-[#FFC800] hover:bg-[#F5BF00] border border-transparent shadow-[0_2px_12px_rgba(255,200,0,0.25)]",
  plain:
    "font-medium text-gray-200 hover:text-white bg-white/[0.05] border border-white/[0.08] hover:border-white/20 hover:bg-white/[0.09]",
  danger:
    "font-semibold text-red-400 bg-red-500/10 border border-red-500/20 hover:border-red-500/40 hover:bg-red-500/15",
  success:
    "font-semibold text-[#10B981] bg-green-500/5 border border-green-500/30 hover:bg-green-500/10",
} as const;

export const buttonClass = (kind: keyof typeof BUTTONS = "plain", small = false) =>
  cn(
    "inline-flex items-center justify-center gap-1.5 rounded-lg text-xs cursor-pointer active:scale-95 whitespace-nowrap disabled:opacity-50 disabled:pointer-events-none",
    small ? "px-3 py-1" : "px-4 py-2",
    BUTTONS[kind],
  );

export const Button = ({
  kind,
  small,
  className,
  type = "button",
  ...props
}: React.ButtonHTMLAttributes<HTMLButtonElement> & {
  kind?: keyof typeof BUTTONS;
  small?: boolean;
}) => <button type={type} className={cn(buttonClass(kind, small), className)} {...props} />;

export const ViewLink = ({ href, children = "View" }: { href: string; children?: React.ReactNode }) => (
  <Link href={href} className="text-gray-400 hover:text-[#FFC800] text-xs font-medium">
    {children}
  </Link>
);

export const BackLink = ({ href, children }: { href: string; children: React.ReactNode }) => (
  <Link
    href={href}
    className="inline-flex items-center gap-2 text-xs text-gray-400 hover:text-white group"
  >
    <ArrowLeft className="w-3.5 h-3.5 transition-transform group-hover:-translate-x-0.5" />
    <span>{children}</span>
  </Link>
);

// ---------------------------------------------------------------- cards
export const Card = ({
  title,
  children,
  className,
}: {
  title?: React.ReactNode;
  children: React.ReactNode;
  className?: string;
}) => (
  <section className={cn("card-depth rounded-xl p-5 md:p-6 space-y-4 overflow-hidden", className)}>
    <span className="absolute inset-x-0 top-0 h-px bg-gradient-to-r from-transparent via-white/10 to-transparent pointer-events-none" />
    {title && <h2 className="text-sm font-semibold text-white tracking-wide">{title}</h2>}
    {children}
  </section>
);

export const Info = ({ label, children }: { label: string; children?: React.ReactNode }) => (
  <div>
    <p className="text-xs text-gray-500 font-medium">{label}</p>
    <div className="text-sm font-medium text-gray-200 mt-0.5 leading-relaxed whitespace-pre-line break-words">
      {children || "—"}
    </div>
  </div>
);

export const Avatar = ({
  name,
  image,
  size = "sm",
}: {
  name?: string | null;
  image?: string | null;
  size?: "sm" | "lg";
}) => {
  const [broken, setBroken] = useState(false);
  const src = fileUrl(image);
  return (
    <div
      className={cn(
        "flex items-center justify-center font-bold shrink-0 select-none overflow-hidden bg-[#FFC800]/15 text-[#FFC800] border border-[#FFC800]/30",
        size === "sm" ? "w-8 h-8 rounded-full text-xs" : "w-14 h-14 rounded-2xl text-lg",
      )}
    >
      {src && !broken ? (
        <img src={src} alt="" className="w-full h-full object-cover" onError={() => setBroken(true)} />
      ) : (
        initialsOf(name)
      )}
    </div>
  );
};

export const Person = ({
  name,
  detail,
  image,
}: {
  name?: string | null;
  detail?: string | null;
  image?: string | null;
}) => (
  <div className="flex items-center gap-3">
    <Avatar name={name} image={image} />
    <div className="min-w-0">
      <p className="font-semibold text-white tracking-tight text-xs sm:text-sm truncate max-w-56">
        {name ?? "Deleted user"}
      </p>
      {detail && <p className="text-[11px] text-gray-500 truncate max-w-56">{detail}</p>}
    </div>
  </div>
);

export const Photo = ({ src, className }: { src?: string | null; className?: string }) => {
  const url = fileUrl(src);
  return url ? (
    <img src={url} alt="" className={cn("object-cover", className)} />
  ) : (
    <div className={cn("flex items-center justify-center bg-[#0D0E12]/80", className)}>
      <div className="w-2/5 max-w-10 aspect-square border-2 border-[#FFC800]/60 rotate-45 rounded-sm" />
    </div>
  );
};

// ---------------------------------------------------------------- states
export const Problem = ({ message, onRetry }: { message: string; onRetry?: () => void }) => (
  <div className="py-8 text-center space-y-3" role="alert">
    <p className="text-xs text-red-400">{message}</p>
    {onRetry && (
      <Button small onClick={onRetry}>
        Try again
      </Button>
    )}
  </div>
);

export const Loading = () => (
  <div className="py-10 flex justify-center" role="status" aria-label="Loading">
    <span className="w-5 h-5 border-2 border-white/10 border-t-[#FFC800] rounded-full animate-spin" />
  </div>
);

// one record: shows it, or why it can't
export function Loaded<T>({
  query,
  children,
}: {
  query: { data?: T; error?: string; loading: boolean; reload: () => void };
  children: (data: T) => React.ReactNode;
}) {
  if (query.error) {
    return (
      <Card>
        <Problem message={query.error} onRetry={query.reload} />
      </Card>
    );
  }
  if (query.loading || query.data === undefined) return <Loading />;
  return <>{children(query.data)}</>;
}

// ---------------------------------------------------------------- lists
export type Column<T> = { head: string; cell: (row: T) => React.ReactNode; className?: string };

export function DataTable<T extends { _id: string }>({
  list,
  columns,
  entity,
  empty,
}: {
  list: List<T>;
  columns: Column<T>[];
  entity: string;
  empty?: string;
}) {
  const { rows, loading, error, reload } = list;
  const message = error ? (
    <Problem message={error} onRetry={reload} />
  ) : loading ? (
    <Loading />
  ) : rows.length === 0 ? (
    <p className="py-8 text-center text-gray-500">{empty ?? `No ${entity} found.`}</p>
  ) : null;
  return (
    <>
      <div className="table-depth">
        <div className="overflow-x-auto">
          <table className="w-full text-left text-xs whitespace-nowrap">
            <thead>
              <tr className="border-b border-white/[0.06] bg-white/[0.02] text-[11px] font-semibold text-gray-400 uppercase tracking-wider">
                {columns.map((column) => (
                  <th key={column.head} className="py-3.5 px-4 first:pl-5 last:pr-5">
                    {column.head}
                  </th>
                ))}
              </tr>
            </thead>
            <tbody className="divide-y divide-white/[0.04]">
              {message ? (
                <tr>
                  <td colSpan={columns.length}>{message}</td>
                </tr>
              ) : (
                rows.map((row) => (
                  <tr key={row._id} className="hover:bg-white/[0.025]">
                    {columns.map((column) => (
                      <td
                        key={column.head}
                        className={cn(
                          "py-3.5 px-4 first:pl-5 last:pr-5 text-gray-300",
                          column.className,
                        )}
                      >
                        {column.cell(row)}
                      </td>
                    ))}
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      </div>
      <Pager list={list} entity={entity} />
    </>
  );
}

export function Pager<T>({ list, entity }: { list: List<T>; entity: string }) {
  const { pagination, page, setPage } = list;
  if (!pagination) return null;
  return (
    <Pagination
      currentPage={page}
      totalPages={Math.max(1, pagination.totalPage)}
      totalItems={pagination.total}
      itemsPerPage={pagination.limit}
      onPageChange={setPage}
      entityName={entity}
    />
  );
}

export function Tabs<T extends string>({
  tabs,
  value,
  onChange,
}: {
  tabs: readonly { value: T; label: string; count?: number }[];
  value: T;
  onChange: (value: T) => void;
}) {
  return (
    <div className="tab-depth rounded-xl p-1.5 flex flex-wrap gap-1.5 w-fit" role="tablist">
      {tabs.map((tab) => {
        const active = tab.value === value;
        return (
          <button
            key={tab.value}
            type="button"
            role="tab"
            aria-selected={active}
            onClick={() => onChange(tab.value)}
            className={cn(
              "flex items-center gap-2 px-4 py-1.5 rounded-lg text-xs font-semibold cursor-pointer select-none active:scale-95",
              active
                ? "bg-[#FFC800] text-black shadow-[0_2px_10px_rgba(255,200,0,0.3)] font-bold"
                : "text-gray-400 hover:text-white hover:bg-white/[0.04]",
            )}
          >
            {tab.label}
            {tab.count !== undefined && (
              <span
                className={cn(
                  "min-w-5 h-5 px-1 flex items-center justify-center rounded-full text-[10px] font-bold",
                  active ? "bg-black/20 text-black" : "bg-white/10 text-gray-400",
                )}
              >
                {tab.count}
              </span>
            )}
          </button>
        );
      })}
    </div>
  );
}

export const SearchBox = ({
  value,
  onChange,
  placeholder,
}: {
  value: string;
  onChange: (value: string) => void;
  placeholder: string;
}) => (
  <div className="relative w-64">
    <Search className="w-3.5 h-3.5 text-gray-500 absolute left-3 top-1/2 -translate-y-1/2" />
    <input
      type="search"
      value={value}
      onChange={(e) => onChange(e.target.value)}
      placeholder={placeholder}
      aria-label={placeholder}
      className="w-full input-depth text-gray-200 placeholder-gray-500 rounded-lg pl-9 pr-3 py-2 text-xs focus:outline-none"
    />
  </div>
);

export type Option = readonly [value: string, label: string];

export const FilterSelect = ({
  label,
  value,
  onChange,
  options,
}: {
  label: string;
  value: string;
  onChange: (value: string) => void;
  options: readonly Option[];
}) => (
  <div className="relative">
    <select
      value={value}
      aria-label={label}
      onChange={(e) => onChange(e.target.value)}
      className="appearance-none input-depth text-gray-300 rounded-lg pl-3.5 pr-8 py-2 text-xs focus:outline-none cursor-pointer max-w-52"
    >
      <option value="">{label}</option>
      {options.map(([id, text]) => (
        <option key={id} value={id}>
          {text}
        </option>
      ))}
    </select>
    <ChevronDown className="w-3.5 h-3.5 text-gray-500 absolute right-2.5 top-1/2 -translate-y-1/2 pointer-events-none" />
  </div>
);

// ---------------------------------------------------------------- forms
const INPUT =
  "w-full input-depth text-gray-200 placeholder-gray-500 rounded-lg px-3.5 py-2.5 text-xs focus:outline-none disabled:opacity-60";

type FieldProps = {
  label: string;
  hint?: string;
  options?: readonly Option[];
  rows?: number;
  onValue?: (value: string) => void;
} & Omit<React.InputHTMLAttributes<HTMLInputElement>, "onChange">;

// an input, a select (with `options`) or a text area (with `rows`)
export function Field({ label, hint, options, rows, onValue, ...props }: FieldProps) {
  const id = useId();
  const onChange = onValue
    ? (e: { target: { value: string } }) => onValue(e.target.value)
    : undefined;
  const { required, name, defaultValue, value, disabled, placeholder, maxLength, minLength } = props;
  const shared = { id, required, name, defaultValue, value, disabled, onChange };
  return (
    <div>
      <label htmlFor={id} className="block text-xs font-medium text-gray-400 mb-1.5">
        {label}
      </label>
      {options ? (
        <div className="relative">
          <select {...shared} className={cn(INPUT, "appearance-none pr-9 cursor-pointer")}>
            {options.map(([key, text]) => (
              <option key={key} value={key}>
                {text}
              </option>
            ))}
          </select>
          <ChevronDown className="w-4 h-4 text-gray-400 absolute right-3 top-1/2 -translate-y-1/2 pointer-events-none" />
        </div>
      ) : rows ? (
        <textarea
          {...shared}
          rows={rows}
          placeholder={placeholder}
          maxLength={maxLength}
          minLength={minLength}
          className={cn(INPUT, "resize-none")}
        />
      ) : (
        <input {...props} id={id} onChange={onChange} className={INPUT} />
      )}
      {hint && <p className="text-[11px] text-gray-500 mt-1">{hint}</p>}
    </div>
  );
}

// text values of a form, trimmed
export const formValues = (form: HTMLFormElement) => {
  const values: Record<string, string> = {};
  new FormData(form).forEach((value, key) => {
    if (typeof value === "string") values[key] = value.trim();
  });
  return values;
};

// drops what was left empty, for optional fields
export const filled = (values: Record<string, string>) =>
  Object.fromEntries(Object.entries(values).filter(([, value]) => value !== ""));

// "2026-01-02T10:00" is the admin's local time; the API wants an instant
export const toInstant = (local?: string) => (local ? new Date(local).toISOString() : undefined);

export function FileBox({
  label,
  accept,
  multiple,
  max = 1,
  files,
  onFiles,
}: {
  label: string;
  accept: string;
  multiple?: boolean;
  max?: number;
  files: File[];
  onFiles: (files: File[]) => void;
}) {
  const input = useRef<HTMLInputElement>(null);
  return (
    <div className="space-y-2">
      <button
        type="button"
        onClick={() => input.current?.click()}
        className="w-full border border-dashed border-white/[0.1] hover:border-white/20 rounded-xl p-6 flex flex-col items-center gap-2.5 bg-[#0D0E12]/60 cursor-pointer group"
      >
        <span className="w-6 h-6 border border-white/20 group-hover:border-[#FFC800] rotate-45" />
        <span className="text-xs text-gray-500 group-hover:text-gray-300 pt-1">{label}</span>
      </button>
      <input
        ref={input}
        type="file"
        aria-label={label}
        accept={accept}
        multiple={multiple}
        className="hidden"
        onChange={(e) => {
          onFiles([...(e.target.files ?? [])].slice(0, max));
          e.target.value = "";
        }}
      />
      {files.length > 0 && (
        <div className="flex items-center justify-between gap-3 text-[11px] text-gray-400">
          <span className="truncate">{files.map((file) => file.name).join(", ")}</span>
          <button
            type="button"
            className="text-red-400 hover:text-red-300 cursor-pointer shrink-0"
            onClick={() => onFiles([])}
          >
            Clear
          </button>
        </div>
      )}
    </div>
  );
}

// ---------------------------------------------------------------- dialogs
export function Modal({
  title,
  wide,
  onClose,
  children,
}: {
  title: string;
  wide?: boolean;
  onClose: () => void;
  children: React.ReactNode;
}) {
  const box = useRef<HTMLDivElement>(null);
  useEffect(() => {
    const before = document.activeElement as HTMLElement | null;
    box.current?.querySelector<HTMLElement>("input,select,textarea,button")?.focus();
    return () => before?.focus();
  }, []);
  useEffect(() => {
    const onKey = (e: KeyboardEvent) => e.key === "Escape" && onClose();
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [onClose]);
  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/80 backdrop-blur-xs animate-in fade-in duration-150">
      <div
        ref={box}
        role="dialog"
        aria-modal="true"
        aria-label={title}
        className={cn(
          "w-full max-h-[90vh] flex flex-col bg-[#131418] border border-[#20222B] rounded-2xl shadow-2xl overflow-hidden",
          wide ? "max-w-3xl" : "max-w-lg",
        )}
      >
        <div className="flex items-center justify-between px-6 py-4 border-b border-[#20222B] shrink-0">
          <h3 className="text-sm font-semibold text-white tracking-wide truncate">{title}</h3>
          <button
            type="button"
            onClick={onClose}
            className="text-gray-400 hover:text-white p-1 rounded-lg hover:bg-white/5 cursor-pointer order-last"
            aria-label="Close"
          >
            <X className="w-4 h-4" />
          </button>
        </div>
        <div className="p-6 overflow-y-auto">{children}</div>
      </div>
    </div>
  );
}

// a dialog with one form; closes when `onSubmit` returns true
export function FormModal({
  title,
  submit,
  danger,
  busy,
  onClose,
  onSubmit,
  children,
}: {
  title: string;
  submit: string;
  danger?: boolean;
  busy: boolean;
  onClose: () => void;
  onSubmit: (values: Record<string, string>) => Promise<boolean>;
  children: React.ReactNode;
}) {
  return (
    <Modal title={title} onClose={onClose}>
      <form
        className="space-y-4"
        onSubmit={async (e) => {
          e.preventDefault();
          if (busy) return;
          if (await onSubmit(formValues(e.currentTarget))) onClose();
        }}
      >
        {children}
        <div className="flex items-center justify-end gap-3 pt-2">
          <Button onClick={onClose}>Cancel</Button>
          <Button type="submit" kind={danger ? "danger" : "primary"} disabled={busy}>
            {busy ? "Please wait…" : submit}
          </Button>
        </div>
      </form>
    </Modal>
  );
}

// asks before something that can't be undone; `reason` is kept in the history
export function ConfirmModal({
  title,
  text,
  submit,
  reason,
  busy,
  onClose,
  onConfirm,
}: {
  title: string;
  text: string;
  submit: string;
  reason?: string;
  busy: boolean;
  onClose: () => void;
  onConfirm: (reason: string) => Promise<boolean>;
}) {
  return (
    <FormModal
      title={title}
      submit={submit}
      danger
      busy={busy}
      onClose={onClose}
      onSubmit={(values) => onConfirm(values.reason ?? "")}
    >
      <p className="text-xs text-gray-400 leading-relaxed">{text}</p>
      {reason && (
        <Field label={reason} name="reason" rows={3} required minLength={3} maxLength={500} />
      )}
    </FormModal>
  );
}

export const PageBar = ({ children }: { children: React.ReactNode }) => (
  <div className="flex flex-wrap items-center gap-3">{children}</div>
);
