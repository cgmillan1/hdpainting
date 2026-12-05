# HD Painting app: setup

Pages: `admin.html` (team: admin, manager, contractor) and `proyecto.html?t=TOKEN` (client portal, no login).
Demo without a database: `admin.html?demo`, `admin.html?demo=manager`, `admin.html?demo=contractor`, `proyecto.html?demo`.

## 1. Supabase (free tier is enough)
1. Create a project. Copy the Project URL and the **publishable** key (Settings > API Keys).
2. SQL Editor: run the files in `supabase/schema/` in order (01 to 08).
3. Run `select code from setup_code;` and keep that one-time code for the first admin.
4. Edge Functions: deploy `team`, `notify`, `lead-alert`, `receipt`, `client-files` and `cleanup` from `supabase/functions/`
   (`client-files` gives the client portal short-lived links to its private photos and documents; `cleanup` removes quote photos that never became a lead; deploy both with verify_jwt off).
   Set function secrets in the dashboard (never in the app files):
   - `RESEND_API_KEY`, `NOTIFY_TO` (lead emails), `APP_NAME`="HD Painting", `ADMIN_URL` (your admin.html URL)
   - `VAPID_PUBLIC_KEY`, `VAPID_PRIVATE_KEY`, `VAPID_SUBJECT` (push; make keys with the pwa-kit `vapid_keys.py`)
   - `ANTHROPIC_API_KEY` or similar only if you use AI receipt reading
5. Auth > URL Configuration: add your site URL; enable Google sign-in if wanted.
6. Put the URL and publishable key in `config.js` (or rerun new_app.py with `--supabase-url` and `--key`).

## 2. Publish on GitHub Pages
Push this folder to a repo, Settings > Pages > Deploy from branch. Open `admin.html?first`, choose "first admin" and enter the setup code.
Photos and documents are private buckets; the app uses signed links that expire in 6 hours.
Read `privacidad.html`, `privacy.html`, `terminos.html` and `terms.html` with the client before publishing (made from brand.json: phone, email, city).

## 3. Before handing it over
- `python3 tests/rls_test.py supabase/schema` from the kit: every role sees only what it should.
- mobile-qa on admin.html and proyecto.html (phones + iPad).
- After any change to JS/CSS, rerun the kit's `scripts/restamp.py .` so phones pick up the new version.
