# Ammamma Sites

Free shop websites for village and small-town shops, made from a phone in Telugu + English.

- `/` builder: one question per screen, photos shrunk on the phone (location data removed), 4-digit PIN.
- `/s/<shop>` shop page: plain server-rendered HTML, no scripts, WhatsApp order buttons, call, directions.
- `/s/<shop>/poster` printable QR poster.
- `/edit/<shop>#k=<secret>` edit page: secret link + PIN; 5 wrong PINs lock editing for 15 minutes.

Runs on one Cloudflare Worker with D1 (shops) and R2 (photos).

## Local
    npm install
    npx wrangler d1 execute ammamma-sites --local --file=schema.sql
    npx wrangler dev

## Safety
Everything typed is stored and shown as plain text. Strict Content-Security-Policy on every page.
Daily limits per network for creating sites, uploading photos and PIN tries. Scam words are refused.
Optional Cloudflare Turnstile human check (set TURNSTILE_SITEKEY and the TURNSTILE_SECRET secret).
Admin takedown with the ADMIN_TOKEN secret: POST /admin/takedown {"slug": "..."}.
