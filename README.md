# Multi-User Notes Hub (GitHub Pages + Cloudflare Workers + D1)

A simple multi-user registration, login, and personal notes app with salted PBKDF2 password hashing on the server (Cloudflare D1) and a static frontend ready for GitHub Pages.

## Project Structure
- `backend/`: Cloudflare Worker API (`wrangler.toml`, `schema.sql`, `src/index.js`, `src/utils/crypto.js`, `src/routes/auth.js`, `src/routes/notes.js`)
- `frontend/`: Static UI (`index.html`, `login.html`, `register.html`, `css/style.css`, `js/config.js`, `js/api.js`, `js/register.js`, `js/login.js`, `js/app.js`)

## Quick Setup
1. Set a signing secret in `backend/`: `npx wrangler secret put SESSION_SECRET`
2. Create a D1 database: `npx wrangler d1 create multi_user_notes_db` and paste its `database_id` into `backend/wrangler.toml`.
3. Initialize tables: `npm run db:init` inside `backend/`.
4. Deploy Worker: `npm run deploy` inside `backend/`, then set `apiBaseUrl` in `frontend/js/config.js`.
5. Host `frontend/` via GitHub Pages.
