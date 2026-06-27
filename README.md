# Learning Platform — Phase 1

Full-stack scaffold for a learning platform. Phase 1 covers the auth-hardening phase of the roadmap.

## Stack (June 2026, latest versions)

**Server**
- Node 20+ · Express 5 · Mongoose 9 · MongoDB
- JWT (jsonwebtoken 9) · bcryptjs 3 · Helmet 8
- Joi 18 · express-rate-limit 8 · Nodemailer 9 · Handlebars 4

**Client**
- Next.js 16 (App Router, Turbopack) · React 19
- Tailwind CSS 4 (CSS-first config via `@theme`)
- Zustand 5 · React Hook Form 7 · Zod 4 · Axios 1.18

## Structure

```
learning-platform/
├── server/         Express + MongoDB + JWT (refresh-token strategy)
└── client/         Next.js 16 + Tailwind 4
```

## Quick start

### 1. Server

```bash
cd server
cp .env.example .env
# edit .env — set MONGO_URI, generate JWT secrets, add SMTP creds
npm install
npm run dev        # http://localhost:5000
```

Generate JWT secrets:
```bash
node -e "console.log(require('crypto').randomBytes(64).toString('hex'))"
```

### 2. Client

```bash
cd client
cp .env.example .env.local
npm install
npm run dev        # http://localhost:3000
```
### 3. Verify they connect

In `server/.env`:
```
CLIENT_URL=http://localhost:3000
```

In `client/.env.local`:
```
NEXT_PUBLIC_API_URL=http://localhost:5000/api/v1
```

Both running, open `http://localhost:3000` → sign up → check email → verify → log in.

## Key version-change notes

**Tailwind v4 (vs v3):**
- No `tailwind.config.js` needed; config lives in CSS via `@theme { ... }`
- PostCSS plugin is now `@tailwindcss/postcss` (not `tailwindcss`)
- `@apply` inside `@layer components` can only reference built-in utilities, not other custom classes. We use `@utility` directive instead for component classes (`btn`, `card`, etc.)

**Express v5 (vs v4):**
- Async handler errors propagate automatically — `asyncHandler` is now belt-and-braces but still useful for clarity
- `req.query` is a null-prototype object
- Removed APIs: `app.del()`, `req.param()`

**Next.js 16 (vs 14):**
- Turbopack is default for `next dev` and `next build`
- `useSearchParams()` must be wrapped in `<Suspense>` (see `login/page.jsx`)
- Dynamic route `params` are async in Server Components (we use them in Client Components via `useParams()`, which is unchanged)

**React 19:** `forwardRef` still works; could refactor `Input` to take `ref` as a prop later.

**Zod 4:** error shape changed slightly but `@hookform/resolvers/zod` handles it.

## What's in this phase

**Server (`/server`):**
- User model with verification + reset + refresh token fields
- JWT access (15m) + refresh (7d httpOnly cookie)
- Joi validators on every auth route
- Rate limiters (auth: 10/15min, password reset: 5/hr)
- Centralized error handler, ApiError, ApiResponse, asyncHandler
- Email service with 3 Handlebars templates
- 10 auth endpoints (register, login, logout, refresh, me, verify-email, resend-verification, forgot-password, reset-password, change-password)

**Client (`/client`):**
- Axios instance with refresh-on-401 interceptor + concurrent-request queue
- Zustand auth store (access token in memory, never localStorage)
- AuthProvider that hydrates state on first load
- RequireAuth client guard with role support
- 5 auth pages (login, register, forgot, reset, verify) + dashboard
- Zod schemas mirroring server Joi rules

## Verified working

This scaffold was tested with:
- `npm install` clean on both projects
- Server boots and responds to: `GET /api/v1/health`, `POST /api/v1/auth/login` (validation), 404 handler
- Client builds successfully: `next build` produces all 7 pages

## Next phases

- Phase 2: profiles + Cloudinary avatar upload + admin user management
- Phase 3: course CRUD + catalogue (server components for SEO)
- Phase 4+: enrollment, video, progress, quizzes, certificates, payments

See `server/README.md` and `client/README.md` for phase-specific notes.
