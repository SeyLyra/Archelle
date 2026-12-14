# Running Archelle with Docker

Use this if you'd rather run Archelle on your own server (a VPS such as DigitalOcean, Hetzner or a home
server) instead of Vercel. **Vercel is still the easiest option**: see `DEPLOY.md`.

Docker runs three pieces for you:

| Piece | What it does |
|---|---|
| `db` | A Postgres database, saved in a Docker volume so it survives restarts |
| `migrate` | Runs once on every start: creates or updates the database tables, then stops |
| `web` | The Archelle website, pages and backend together, on port 3000 |

## 1. Install Docker

Install **Docker** (Docker Desktop on Mac/Windows, Docker Engine on a Linux server).

## 2. Fill in your settings

All commands run in the `web` folder:

```bash
cd web
```

```bash
cp .env.example .env
```

Open `.env` and fill in at least:

| Setting | What to put |
|---|---|
| `POSTGRES_PASSWORD` | A long random password for the database 🔑 |
| `OPENROUTER_API_KEY` | Your OpenRouter key 🔑 |
| `SITE_URL` | Your real address, e.g. `https://archelle.com` (on your own computer: `http://localhost:3000`) |

Recommended: `RESEND_API_KEY`, `EMAIL_FROM`, `CONTACT_EMAIL` (see `DEPLOY.md`, step 6).

**Make your admin account** once the site is running. It asks for your email and password (hidden while you type):

```bash
docker compose run --rm migrate npm run seed
```

Run it again any time to change your password. Then sign in at `/admin`.

After your first sign-in, turn on two-step sign-in: `/admin` → **Settings → Two-step sign-in** gives you a key;
put it in `.env` as `ADMIN_TOTP_SECRET=…`, then run `docker compose up -d` again.

Leave `DATABASE_URL` empty: Docker connects the database for you. Keep `ARCHELLE_FAKE_SERVICES=0`
on a real server (1 is free practice mode, with sample results instead of real AI).

`.env` is never uploaded to GitHub and never copied into the image.

## 3. Start it

```bash
docker compose up --build -d
```

The first build takes a few minutes. Then open **http://localhost:3000** (admin: **/admin**).

To use another port, add `PORT=8080` to `.env`.

## Everyday commands

See what's running:

```bash
docker compose ps
```

See the website's log:

```bash
docker compose logs -f web
```

Stop everything (your data is kept):

```bash
docker compose down
```

Update after pulling new code from GitHub (rebuilds and updates the tables):

```bash
docker compose up --build -d
```

After changing `SITE_URL`, rebuild with the same command: it's built into share previews and the sitemap.

## Back up the database

```bash
docker compose exec db pg_dump -U archelle archelle > archelle-backup.sql
```

⚠️ `docker compose down -v` **deletes the database**. Don't add `-v` unless you mean it.

## Putting it online on your own server

The container serves plain `http` on port 3000. For a real site you also need:

1. A domain pointing to your server (an A record to its IP address).
2. **HTTPS** in front of it. The simplest is **Caddy**, which gets certificates by itself. A `Caddyfile`
   with these two lines is enough:

   ```
   archelle.com {
     reverse_proxy localhost:3000
   }
   ```

3. `SITE_URL=https://archelle.com` in `.env`, then rebuild.
4. Keep the server updated, and back up the database regularly.

## Using a hosted database instead (optional)

To use Neon or another Postgres instead of the one in Docker, run only the website and point it at
your database:

```bash
docker build -t archelle --build-arg SITE_URL=https://archelle.com .
```

```bash
docker run -d -p 3000:3000 --env-file .env -e DATABASE_URL="your-database-address" archelle
```

Set up the tables once (and after each update) from your computer with `DATABASE_URL` in `.env.local`:

```bash
npx prisma migrate deploy
```
