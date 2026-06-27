# Next.js Frontend — Phase 1

Pairs with the Express backend. Talks to it over HTTP, handles auth via the access-token-in-memory + refresh-cookie-in-httpOnly pattern.

## Stack

- **Next.js 14** (App Router, JavaScript)
- **Tailwind CSS**
- **Axios** with refresh-on-401 interceptor
- **Zustand** for auth state (access token in memory only)
- **React Hook Form + Zod** for forms (mirrors backend Joi rules)
- **react-hot-toast** for notifications

## Install

```bash
cd frontend
npm install
cp .env.example .env.local
# edit .env.local if your backend is on a different port
npm run dev
```

Default ports: frontend on `3000`, backend on `5000`.

## Critical backend setup

Make sure your Express `.env` has:

```
CLIENT_URL=http://localhost:3000
```

This is what the CORS allowlist uses. Without it, the browser blocks the refresh cookie.

## How auth works

1. **First page load:** `AuthProvider` calls `POST /auth/refresh-token`. If the refresh cookie is still valid, you get a fresh access token + user object → logged in. Otherwise you stay logged out.
2. **Login/register:** server sets a refresh cookie (httpOnly, sent with `credentials: 'include'`) and returns an access token in JSON. We store the access token in Zustand (memory only, NOT localStorage).
3. **Every API call:** axios interceptor attaches `Authorization: Bearer <accessToken>`.
4. **401 response:** interceptor calls `/auth/refresh-token` once, gets a new access token, replays the original request. If refresh also fails → clear state, redirect to `/login`.
5. **Logout:** server clears the refresh cookie and wipes the stored refresh token.

This means a hard refresh keeps you logged in (cookie persists), but closing the browser past the 7-day expiry logs you out.

## Why access token in memory, not localStorage

XSS attacks can read localStorage. Memory-only access tokens (combined with httpOnly refresh cookies) prevent token theft via injected scripts.

## File map

```
src/
├── app/
│   ├── layout.jsx                          # root, mounts AuthProvider + Navbar
│   ├── page.jsx                            # public landing
│   ├── globals.css                         # Tailwind + component classes
│   ├── (auth)/                             # route group: shared centered layout
│   │   ├── layout.jsx
│   │   ├── login/page.jsx
│   │   ├── register/page.jsx
│   │   ├── forgot-password/page.jsx
│   │   ├── reset-password/[token]/page.jsx
│   │   └── verify-email/[token]/page.jsx
│   └── (dashboard)/
│       └── dashboard/page.jsx              # protected with <RequireAuth>
├── components/
│   ├── AuthProvider.jsx                    # hydrates auth state on mount
│   ├── RequireAuth.jsx                     # client guard, supports roles
│   ├── Navbar.jsx
│   └── ui/{Input,Button}.jsx
├── lib/
│   ├── api.js                              # axios instance + interceptors
│   ├── auth-api.js                         # endpoint wrappers
│   └── validators.js                       # Zod schemas (mirror backend Joi)
└── store/
    └── auth-store.js                       # Zustand
```

## Protected pages — two ways

**Client-side guard (used here):** wrap with `<RequireAuth>`. Simple, works fine for SPAs and dashboards.

```jsx
<RequireAuth roles={['admin']}>
  <AdminPage />
</RequireAuth>
```

**Server-side guard (future):** if you need SEO for protected pages or want to block render before JS loads, switch to `middleware.ts` reading the refresh cookie and checking via a server-only fetch. Skip this until you actually need it — for dashboards, client guards are fine.

## SEO note

This is configured for client-rendered auth pages (correct — don't index login). When you build the **course catalogue** later, make those server components (the default in App Router) so Google can index them. They'll fetch from the Express API server-side via `fetch(url, { cache: 'no-store' })`.

## Testing the full flow

With both servers running:

1. Open `http://localhost:3000`
2. Click **Sign up** → fill form → submit
3. You're redirected to `/dashboard` and see the "verify your email" banner
4. Check your email (or your Express server logs in dev mode) for the verify link
5. Click the link → it lands on `/verify-email/<token>` → green success state
6. Test forgot password from the login page
7. Try logging out and back in
8. Open DevTools → Application → Cookies — you should see `refreshToken` as httpOnly, sent to `/api/v1/auth`

## What this doesn't include yet

- Server-side auth check in `middleware.ts` (added when SEO-sensitive protected routes appear)
- Profile/avatar pages (Phase 2)
- Course catalogue and detail (Phase 3) — these will be server components
- Social login

## Common gotchas

**CORS errors in console** → backend's `CLIENT_URL` env var doesn't match the frontend origin exactly. Check protocol, port, no trailing slash.

**Refresh cookie not being sent** → make sure `withCredentials: true` is on the axios instance (it is) AND backend has `cors({ credentials: true, origin: CLIENT_URL })` (it does, in the Phase 1 scaffold).

**Logged out on every refresh** → check that the refresh cookie is actually being set. In production, both apps need HTTPS and `sameSite: 'none'` (already configured for prod in backend).
