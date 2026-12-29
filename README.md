# GENB Admin Dashboard

Next.js admin portal for the GENB app. All data comes from `../Stalios_backend` (API reference: its `docs/api.md`).

## Run

1. Copy `.env.example` to `.env.local` and set `API_URL`.
2. Start the backend, then `npm run dev` and open http://localhost:3000.
3. Sign in with an account whose role is `ADMIN` or `SUPER_ADMIN`.

## Structure

| Path | Does |
|---|---|
| `app/(auth)`, `app/(dashboard)` | pages |
| `app/api/auth` | sign in, sign out, password; keeps the token in an HttpOnly cookie |
| `app/api/backend` | forwards `admin/*`, `user/profile` and `meta/options` with that token |
| `app/files` | public photos and videos |
| `proxy.ts` | sends signed-out visitors to `/login` |
| `lib/api.ts` | `useApi`, `useList`, `useAction`; pages never call `fetch` |
| `components/ui/kit.tsx` | table, modal, form and badge components |

A page never sees the token. A finished `api.post/patch/delete` refreshes every list on screen.
