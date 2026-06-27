# Phase 2 — Profiles, Avatars, Admin

Builds on top of Phase 1. Adds:
- Profile editing (name, bio, phone)
- Avatar upload via Cloudinary
- Admin user management (list, search, change role, deactivate)

## What's new — file list

This is **additive to Phase 1** — most files are new, a few are modified. If you've customized Phase 1, only replace what's listed here.

### Server — new files

| Path | What it does |
|---|---|
| `src/config/cloudinary.js` | Cloudinary SDK setup |
| `src/services/cloudinary.service.js` | Upload/delete helpers with face-crop transformation |
| `src/middleware/upload.js` | Multer memory storage + file type/size validation |
| `src/validators/user.validator.js` | Joi schemas for profile + admin endpoints |
| `src/controllers/user.controller.js` | 8 user endpoints |
| `src/routes/user.routes.js` | Routes wired to controllers with auth + role guards |
| `scripts/promote-admin.js` | One-time admin promotion via CLI |

### Server — modified files

| Path | What changed |
|---|---|
| `src/routes/index.js` | Mounts `/users` routes |
| `package.json` | Adds `cloudinary` ^2.10.0 and `multer` ^2.2.0 |
| `.env.example` | Adds `CLOUDINARY_*` vars |

### Client — new files

| Path | What it does |
|---|---|
| `src/lib/user-api.js` | User API endpoint wrappers |
| `src/components/Avatar.jsx` | Avatar with initials fallback |
| `src/components/AvatarUpload.jsx` | File picker, preview, upload |
| `src/app/(dashboard)/profile/page.jsx` | Profile edit page (`/profile`) |
| `src/app/(dashboard)/admin/users/page.jsx` | Admin user list (`/admin/users`) |

### Client — modified files

| Path | What changed |
|---|---|
| `src/lib/validators.js` | Adds `profileSchema` |
| `src/components/Navbar.jsx` | Replaced with avatar dropdown menu |
| `src/app/(dashboard)/dashboard/page.jsx` | Adds profile + admin quick links |

`next.config.js` already had Cloudinary's image domain whitelisted in Phase 1.

## Setup

### 1. Cloudinary account (free)

1. Sign up at **https://cloudinary.com/users/register/free** (Google login works)
2. After signup, you land on the **Dashboard**
3. Find your credentials at the top:
   - **Cloud Name** (looks like `dxxxx`)
   - **API Key** (a long number)
   - **API Secret** (click "Reveal" to see it)
4. Copy all three

Free tier: 25GB storage + 25GB bandwidth/month. Way more than you need.

### 2. Update `server/.env`

Add these three lines:

```
CLOUDINARY_CLOUD_NAME=your_cloud_name
CLOUDINARY_API_KEY=123456789012345
CLOUDINARY_API_SECRET=AbCdEfGhIjKlMnOpQrStUvWxYz
```

### 3. Install new server dependencies

```bash
cd server
npm install
# adds cloudinary and multer
```

### 4. Promote yourself to admin

After Phase 1, your account has role `student`. To access `/admin/users`:

```bash
cd server
node scripts/promote-admin.js murali27a@gmail.com
```

You should see:
```
✓ Promoted murali27a@gmail.com to admin
  Log out and log back in to refresh your JWT.
```

**Log out and log back in** — your JWT was issued with `role: 'student'` and needs to be reissued.

### 5. Client — nothing to install

The client doesn't need new dependencies. The new files use libraries already in Phase 1 (`react-hook-form`, `zod`, `axios`, `lucide-react`).

Restart `npm run dev` on the client so it picks up the new pages.

## API endpoints added

| Method | Path | Auth | Description |
|---|---|---|---|
| PATCH | `/users/me` | user | Update name, phone, bio |
| PATCH | `/users/me/avatar` | user | Multipart upload, 2MB max |
| DELETE | `/users/me/avatar` | user | Remove avatar |
| GET | `/users` | admin | List with search, role filter, pagination |
| GET | `/users/:id` | admin | Single user |
| PATCH | `/users/:id/role` | admin | Change role |
| PATCH | `/users/:id/deactivate` | admin | Soft delete (revokes refresh token too) |
| PATCH | `/users/:id/activate` | admin | Re-enable |

Self-protection: you can't change your own role or deactivate yourself.

## Test flow

1. Log in as your admin account
2. Click your avatar (top right) → **Profile**
3. Upload an avatar — should resize/crop to 400×400 with face detection
4. Update your name, bio, phone → click Save
5. Click avatar → **User management**
6. Search by name/email, filter by role
7. Change another user's role with the dropdown
8. Deactivate a test user — try logging in as them, should fail with "User not found or inactive"

## How avatar upload works

```
Browser picks file
   ↓
   POST /users/me/avatar  (multipart/form-data)
   ↓
   multer parses into req.file.buffer (memory only, never written to disk)
   ↓
   uploadAvatar() streams buffer to Cloudinary
   ↓
   Cloudinary applies face-crop + 400×400 + auto quality
   ↓
   Returns secure_url + public_id
   ↓
   Saved to user.avatar in MongoDB
   ↓
   Updated user sent back to frontend
   ↓
   Zustand store updated → Navbar avatar refreshes everywhere
```

Files are uploaded into Cloudinary folder `learning-platform/avatars/` with `public_id = user_<userId>`. Same user re-uploading **overwrites** the old asset (Cloudinary handles cleanup automatically).

## Common issues

| Symptom | Cause | Fix |
|---|---|---|
| `Cloudinary upload failed: Invalid API key` | Wrong creds in `.env` | Re-copy from dashboard, no quotes around values |
| Avatar uploads but doesn't display | Domain not whitelisted | Check `next.config.js` has `res.cloudinary.com` |
| 403 on `/admin/users` | You're not admin | Run `promote-admin.js` then log out/in |
| 400 "File too large" | Image > 2MB | Resize or change `MAX_IMAGE_SIZE` in `upload.js` |
| Multer error on upload | Wrong field name | Form field must be `avatar` (matches `imageUpload.single('avatar')`) |

## Verified working

This phase was built and tested with:
- `npm install` clean on both projects
- Server boots, all routes mount, 401s for protected routes
- Client builds successfully: `next build` produces all 9 pages
- No breaking changes to Phase 1 — login, register, etc. all still work

