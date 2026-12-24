# RailNext V3
Independent demo. Use fictional nicknames. No live rail services or transactions.
Open index.html for local guest use or deploy the folder root to Vercel as a static site with Node functions. Install package.json dependencies. No build step. Use HTTPS for the PWA. Update the cache version in sw.js for each release.

## Optional integrations
Create a Google web OAuth client and authorize the deployed origin. Set GOOGLE_CLIENT_ID on the server. Sign-in lasts for this page session. Local data stays on the device after sign-out, so avoid shared computers.
Use PostgreSQL with verified TLS and a private database user. Run schema.sql as the application role. Set DATABASE_URL privately. ADMIN_EMAIL must match a verified Google email. Cloud backups are manual replace operations, limited to 200 demo orders. Profile lists and alerts remain local. Admin displays aggregate backup counts only.
For optional journey explanations set AI_URL to a trusted HTTPS chat completions endpoint, AI_MODEL, AI_KEY and AI_USERS (comma-separated verified emails). Only route options are submitted for explanation. Set provider spending limits before enabling. Route ranking works offline.
Never commit credentials. Test authentication, database isolation, provider limits and PWA updates in staging before public release. Add rate limits and a data deletion policy before accepting real users.

## Scope
12 route pairs. Single-passenger fictional bookings, simulated tracking and refunds. Text tickets. Hindi coverage is partial. Connections are illustrative and transfer times are not checked. No cross-device seat locking. Font selection requires Google Fonts access for custom typefaces.

## RailRadar timetable
Set RAILRADAR_API_KEY only in server environment variables and redeploy. The public /api/trains endpoint uses the independent RailRadar schedule API. Configure host rate limits and provider quota before enabling. No real booking, tracking, availability, PNR or fares.
