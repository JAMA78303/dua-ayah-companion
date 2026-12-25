# Auth & OAuth setup (BUG-013)

Configure **exact** redirect URLs in both places below.

## Supabase Auth

In the Supabase dashboard → **Authentication** → **URL configuration**, add:

- `http://localhost:3000/auth/callback`
- `https://<your-production-domain>/auth/callback`

Legacy `/callback` is forwarded to `/auth/callback` for older redirect URLs, but new projects should use **`/auth/callback`** only.

### Password reset email

In **Authentication → Emails → Reset password**, point the link at the app, so it works in any browser or device
(the default link only works in the browser that asked for it, which breaks when the app is on the Home Screen):

```html
<a href="{{ .SiteURL }}/reset-password?token_hash={{ .TokenHash }}">Choose a new password</a>
```

Supabase's built-in email is for testing only. Add your own SMTP provider before launch.

## Reminders

Supabase calls `/api/cron/reminders` every hour (migration `028_reminder_schedule.sql`). Once the app is live, run this
in the SQL editor with your own values. The second must match `CRON_SECRET` in Vercel:

```sql
SELECT vault.create_secret('https://your-domain', 'companion_site_url');
SELECT vault.create_secret('your CRON_SECRET', 'companion_cron_secret');
```

To check it, run `SELECT private.send_reminders();`, wait a few seconds, then
`SELECT status_code, content FROM net._http_response ORDER BY created DESC LIMIT 1;`. You should see 200.

## Google Cloud Console

The Google button is hidden until `NEXT_PUBLIC_GOOGLE_SIGN_IN=on` is set. Turn on the provider in Supabase first.

OAuth client **Authorised redirect URIs** must include Supabase’s Google handler (from Supabase docs) **and** your site callback if required by your flow. Also add **JavaScript origins** for:

- `http://localhost:3000`
- `https://<your-production-domain>`

Match the Supabase **Site URL** and **Redirect URLs** to your deployed origin.

## PWA icons

Run `node scripts/generate-pwa-icons.mjs` after `npm install` to generate `public/icon-192.png` and `public/icon-512.png` (requires `sharp`). Replace with final branded artwork before store / marketing submission.
