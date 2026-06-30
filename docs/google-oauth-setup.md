# Google OAuth, Calendar & Meet Setup

This guide walks through configuring Google Cloud for sign-in, Calendar sync, and automatic Google Meet links.

## Prerequisites

- A Google account
- Access to [Google Cloud Console](https://console.cloud.google.com/)
- Backend running at `http://localhost:5000`
- Frontend running at `http://localhost:3000`

## 1. Create a Google Cloud Project

1. Open [Google Cloud Console](https://console.cloud.google.com/).
2. Click **Select a project** → **New Project**.
3. Name it (e.g. `Teacher Meeting Scheduler`) and create it.

## 2. Configure OAuth Consent Screen

1. Go to **APIs & Services** → **OAuth consent screen**.
2. Choose **External** (or **Internal** for Google Workspace org-only).
3. Fill in app name, user support email, and developer contact.
4. Add scopes:
   - `openid`
   - `.../auth/userinfo.email`
   - `.../auth/userinfo.profile`
   - `.../auth/calendar.events`
5. Add test users if the app is in **Testing** mode.

## 3. Enable Google Calendar API

1. Go to **APIs & Services** → **Library**.
2. Search for **Google Calendar API**.
3. Click **Enable**.

## 4. Create OAuth 2.0 Credentials

1. Go to **APIs & Services** → **Credentials**.
2. Click **Create Credentials** → **OAuth client ID**.
3. Application type: **Web application**.
4. Name: e.g. `TMS Local Dev`.
5. **Authorized JavaScript origins**:
   - `http://localhost:3000`
   - `http://localhost:5000`
6. **Authorized redirect URIs**:
   - `http://localhost:5000/api/auth/google/callback`
7. Save and copy the **Client ID** and **Client secret**.

## 5. Backend Environment Variables

Add to `backend/.env`:

```env
GOOGLE_CLIENT_ID=your_client_id.apps.googleusercontent.com
GOOGLE_CLIENT_SECRET=your_client_secret
GOOGLE_REDIRECT_URI=http://localhost:5000/api/auth/google/callback
GOOGLE_FRONTEND_URL=http://localhost:3000
```

Restart the backend after updating `.env`.

## 6. Frontend Environment Variables

Ensure `frontend/.env.local` includes:

```env
NEXT_PUBLIC_API_URL=http://localhost:5000/api
```

## 7. Production Notes

For production, update:

| Variable | Example |
| -------- | ------- |
| `GOOGLE_REDIRECT_URI` | `https://api.yourdomain.com/api/auth/google/callback` |
| `GOOGLE_FRONTEND_URL` | `https://app.yourdomain.com` |
| `CORS_ORIGIN` | `https://app.yourdomain.com` |

Add matching origins and redirect URIs in Google Cloud Console.

Publish the OAuth consent screen when moving out of testing.

## How It Works

### Google Sign-In

1. User clicks **Continue with Google** on the login page.
2. Browser redirects to `GET /api/auth/google`.
3. User consents on Google; Google redirects to `/api/auth/google/callback`.
4. Backend creates or links the user, stores a refresh token, issues a JWT.
5. User is redirected to `/auth/google/callback` with the token; frontend stores auth and opens the dashboard.

### Calendar & Meet

When a teacher who signed in with Google creates a meeting:

1. A Google Calendar event is created on their primary calendar.
2. A Google Meet link is generated via `conferenceData`.
3. `meetLink` and `googleCalendarEventId` are saved on the meeting.

Updates sync to Calendar; cancellation or deletion removes the Calendar event.

**Note:** Teachers must sign in with Google (not email/password only) so the app can store a refresh token for Calendar API access.

## Troubleshooting

| Issue | Fix |
| ----- | --- |
| `redirect_uri_mismatch` | Redirect URI in Google Console must exactly match `GOOGLE_REDIRECT_URI`. |
| No Meet link on meetings | Sign in with Google; ensure Calendar API is enabled. |
| `access_denied` on consent | Add your Google account as a test user while app is in Testing. |
| Calendar sync skipped | User has no `googleRefreshToken`; re-authenticate with `prompt=consent`. |
