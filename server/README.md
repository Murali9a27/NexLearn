# Phase 1 — Auth Hardening

Drop-in code for the first roadmap phase. Slots into the `backend/` structure from the architecture doc.

## What you get

- Refresh-token JWT strategy (access token returned in JSON, refresh token in httpOnly cookie)
- Email verification flow with hashed one-time tokens (24h expiry)
- Forgot/reset password flow with hashed one-time tokens (30m expiry)
- `verifyJWT` and `requireRole(...roles)` middleware
- Joi validators on every auth route
- Rate limiting (auth: 10/15min, password reset: 5/hr, general: 300/15min)
- Centralized `ApiError`, `ApiResponse`, `asyncHandler`, global error handler
- Handlebars email templates: welcome, verify, reset

## Install

```bash
npm i express mongoose bcryptjs jsonwebtoken \
      nodemailer handlebars cookie-parser cors helmet morgan \
      express-rate-limit joi dotenv
```

## File layout

Files in this folder mirror `backend/src/`. Copy them in directly:

```
src/
├── app.js
├── config/mailer.js
├── controllers/auth.controller.js
├── middleware/{auth,role,validate,rateLimiter,errorHandler}.js
├── models/User.js
├── routes/{index,auth.routes}.js
├── services/email.service.js
├── templates/emails/{welcome,verifyEmail,resetPassword}.hbs
├── utils/{jwt,ApiError,ApiResponse,asyncHandler}.js
└── validators/auth.validator.js
```

Your existing `server.js` stays as is — it just imports `./src/app.js`. Example:

```js
require('dotenv').config();
const mongoose = require('mongoose');
const app = require('./src/app');

mongoose.connect(process.env.MONGO_URI).then(() => {
  console.log('[db] connected');
  app.listen(process.env.PORT, () =>
    console.log(`[server] listening on :${process.env.PORT}`)
  );
});
```

## Env vars

See `.env.example`. Generate strong JWT secrets:

```bash
node -e "console.log(require('crypto').randomBytes(64).toString('hex'))"
```

## Endpoint summary

| Method | Path | Notes |
|--------|------|-------|
| POST | `/api/v1/auth/register` | Creates user, sends welcome+verify email, returns access token + sets refresh cookie |
| POST | `/api/v1/auth/login` | Returns access token + sets refresh cookie |
| POST | `/api/v1/auth/logout` | Clears refresh cookie + revokes stored refresh token |
| POST | `/api/v1/auth/refresh-token` | Reads cookie, returns new access token |
| GET | `/api/v1/auth/me` | Current user |
| POST | `/api/v1/auth/verify-email/:token` | Confirms email |
| POST | `/api/v1/auth/resend-verification` | Sends a fresh verify link (auth required) |
| POST | `/api/v1/auth/forgot-password` | Always responds 200 to prevent enumeration |
| POST | `/api/v1/auth/reset-password/:token` | Sets new password, revokes refresh tokens |
| POST | `/api/v1/auth/change-password` | Logged-in password change |

## Frontend integration notes

- Send `credentials: 'include'` (or `withCredentials: true` in axios) so the refresh cookie flows.
- Store the access token in memory (Redux/Zustand/Context). Don't put it in localStorage.
- On 401 from any API call, hit `/auth/refresh-token` once; if that also fails, redirect to login.

## Quick test (after wiring)

```bash
# Register
curl -X POST http://localhost:5000/api/v1/auth/register \
  -H "Content-Type: application/json" \
  -d '{"name":"Test","email":"t@example.com","password":"Test1234"}'

# Login
curl -X POST http://localhost:5000/api/v1/auth/login \
  -H "Content-Type: application/json" \
  -c cookies.txt \
  -d '{"email":"t@example.com","password":"Test1234"}'

# Me (use the accessToken from login response)
curl http://localhost:5000/api/v1/auth/me \
  -H "Authorization: Bearer <accessToken>"
```

## What's intentionally not included

- Social login (Google/GitHub) — add via Passport once base flow is stable.
- Account lockout after N failed logins — rate limiter covers the common case; lockout adds complexity worth deferring to post-MVP.
- 2FA — Phase 12 polish.
