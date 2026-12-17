# Archelle on your Hetzner server

Step by step, from an empty Hetzner Cloud server to `https://www.archelle.beauty`.
Everything (website, database, HTTPS) runs on that one server with Docker.
More detail on each part: [`DOCKER.md`](DOCKER.md).

> Keys and passwords only go in the server's `.env` file. Never in chat, code or screenshots. 🔑

---

## What you need

- A Hetzner Cloud server with **Ubuntu 24.04** and **at least 4 GB of memory** (e.g. CX22 or bigger).
  Building the site needs about 2–3 GB. With 2 GB, add swap (step 2).
- Your domain `archelle.beauty`.
- Your OpenRouter key, and a Resend key (for emails).

## Step 1. Firewall (Hetzner Console)

Hetzner Console → **Firewalls** → **Create Firewall**. Inbound rules:

| Protocol | Port | Why |
|---|---|---|
| TCP | 22 | So you can log in (SSH) |
| TCP | 80 | Web (sends visitors on to https) |
| TCP | 443 | Web (https) |
| UDP | 443 | Faster https (HTTP/3) |

Apply it to your server. Nothing else needs to be open: the database stays inside the server.

## Step 2. Log in and install Docker

On your computer:

```bash
ssh root@YOUR-SERVER-IP
```

On the server, install Docker and git:

```bash
curl -fsSL https://get.docker.com | sh
```

```bash
apt-get install -y git
```

Only if your server has 2 GB of memory, add 4 GB of swap so the build doesn't run out:

```bash
fallocate -l 4G /swapfile && chmod 600 /swapfile && mkswap /swapfile && swapon /swapfile && echo '/swapfile none swap sw 0 0' >> /etc/fstab
```

## Step 3. Get the code

Your repository is private, so the server needs its own key to read it:

```bash
ssh-keygen -t ed25519 -N "" -f ~/.ssh/id_ed25519
```

```bash
cat ~/.ssh/id_ed25519.pub
```

Copy the line it shows. On GitHub: your repository → **Settings → Deploy keys → Add deploy key**, paste it,
leave "Allow write access" **off**, save. Then:

```bash
git clone git@github.com:SeyLyra/Archelle.git /opt/archelle
```

```bash
cd /opt/archelle/web
```

## Step 4. Settings

```bash
cp .env.example .env
```

```bash
nano .env
```

Fill in at least these, then save (Ctrl+O, Enter, Ctrl+X):

| Setting | What to put |
|---|---|
| `POSTGRES_PASSWORD` | A long random password (make one with `openssl rand -base64 24`) |
| `OPENROUTER_API_KEY` | Your OpenRouter key 🔑 |
| `SITE_URL` | `https://www.archelle.beauty` |
| `RESEND_API_KEY` | Your Resend key 🔑 |
| `EMAIL_FROM` | `Archelle <hello@archelle.beauty>` |
| `ARCHELLE_FAKE_SERVICES` | `0` |
| `PREVIEW_CODE` | A secret word for your testers (they open `https://www.archelle.beauty/?preview=THEWORD` once). **Keep it set until payments exist.** |

🛡️ **Your AI credit is protected.** Without payments, the live site never lets strangers use the AI:
- With `PREVIEW_CODE` set, only people with your secret link can make reports.
- With `PREVIEW_CODE` empty, no one can (the site stays locked unless you add `OPEN_TO_PUBLIC=1`, which you should only do once payments are built).
- On top of that: 6 analyses and 10 pictures per visitor per hour, and a daily budget for the whole site: `AI_DAILY_ANALYSES` (default 30) and `AI_DAILY_IMAGES` (default 100). Add them to `.env` to change them.
- Last safety net: in OpenRouter → **Keys**, give your key a **credit limit** (for example $20). Then even a bug can never spend more than that.

Leave `DATABASE_URL` empty (Docker connects the database for you).

## Step 5. Point the domain at the server

In your domain's DNS settings, add (your server's IPv4 address is in the Hetzner Console):

| Type | Name | Value |
|---|---|---|
| A | `@` | your server's IPv4 |
| A | `www` | your server's IPv4 |
| A | `admin` | your server's IPv4 |

Optional, for IPv6: the same three names as **AAAA** records with the server's IPv6 address (the Console shows
a range like `2a01:4f8:…::/64`; use that address ending in `::1`).

Don't touch your email records (MX, and Resend's). Wait until `www.archelle.beauty` points at the server:

```bash
getent hosts www.archelle.beauty
```

It should print your server's IP.

## Step 6. Start it 🚀

```bash
docker compose --profile https up --build -d
```

The first build takes a few minutes. Then check everything is running:

```bash
docker compose --profile https ps
```

`db`, `web` and `caddy` should be "Up" (`migrate` shows "Exited (0)": that's normal, it only sets up the tables).

Open **https://www.archelle.beauty** 🎉

## Step 7. Your admin account

```bash
docker compose run --rm migrate npm run seed
```

Type your email, then your password twice (nothing shows while you type). Then go to
**https://admin.archelle.beauty**, sign in, and follow [`DEPLOY.md`](DEPLOY.md) step 7b: turn on two-step
sign-in first. Put the key it gives you in `.env` as `ADMIN_TOTP_SECRET=…`, then run the start command from
step 6 again.

## Updating the site later

By hand, on the server:

```bash
bash /opt/archelle/web/scripts/server-deploy.sh
```

Or let GitHub do it for you: see the next section.

## Automatic updates (CI/CD) 🤖

Every time new code reaches `main` on GitHub, GitHub:
1. **checks it** (types, lint and a full build), and
2. if all is green, **updates your server** with `web/scripts/server-deploy.sh`.

If a check fails, nothing reaches your server, so a broken change can't take the site down.
Until you do the setup below, GitHub only runs the checks. Do steps 1–7 above first.

**1. Make a key just for GitHub (on the server).** It can only run the update, nothing else:

```bash
ssh-keygen -t ed25519 -N "" -C github-actions -f ~/.ssh/github_actions
```

```bash
echo "command=\"bash /opt/archelle/web/scripts/server-deploy.sh\",no-port-forwarding,no-X11-forwarding,no-agent-forwarding,no-pty $(cat ~/.ssh/github_actions.pub)" >> ~/.ssh/authorized_keys
```

**2. Copy two things for GitHub (on the server).** First the private key:

```bash
cat ~/.ssh/github_actions
```

Then the server's fingerprint, so GitHub knows it's really your server (change the IP to yours):

```bash
echo "YOUR-SERVER-IP $(cut -d' ' -f1,2 /etc/ssh/ssh_host_ed25519_key.pub)"
```

**3. Add three secrets on GitHub.** Your repository → **Settings → Secrets and variables → Actions →
New repository secret**:

| Name | Value |
|---|---|
| `HETZNER_HOST` | Your server's IP address |
| `HETZNER_SSH_KEY` | Everything `cat ~/.ssh/github_actions` showed, from `-----BEGIN` to `-----END…-----` 🔑 |
| `HETZNER_KNOWN_HOSTS` | The line from the `echo` command (starts with your IP) |

Then remove the private key from the server (GitHub has its copy now):

```bash
rm ~/.ssh/github_actions
```

**4. Try it.** GitHub → your repository → **Actions** → **Check and deploy** → **Run workflow**.
Both steps should turn green ✓, and the "Update the server" step ends with `✓ Live:`.

From now on, every push to `main` goes live by itself in a few minutes. Changes in a pull request are
checked but not put live until they're merged.

Good to know:
- Your `.env` and the database are never touched by updates.
- To stop automatic updates for a while, delete the `HETZNER_HOST` secret (add it back to restart).
- If a deploy fails, the **Actions** tab shows what happened, and the site keeps running the last version
  that started fine.

## Backups 💾

- **Easiest:** Hetzner Console → your server → **Backups** → enable (a small extra cost, daily, automatic).
- **Database only**, whenever you like:

```bash
cd /opt/archelle/web && docker compose exec db pg_dump -U archelle archelle > ~/archelle-$(date +%F).sql
```

Copy that file somewhere off the server now and then.

⚠️ Never run `docker compose down -v` on the server: `-v` deletes the database.

## Good to know

- **Email works fine on Hetzner.** Hetzner blocks the old email port (25) on new servers, but Archelle sends
  through Resend over normal https, so nothing to unblock.
- **Logs**, if something looks wrong:

  ```bash
  docker compose --profile https logs --tail 100 web caddy
  ```

- **No https after starting?** Almost always the DNS isn't pointing at the server yet, or ports 80/443 aren't
  open in the Hetzner firewall. Fix it and run the start command again; Caddy retries by itself.
- Keep Ubuntu updated every month or so:

  ```bash
  apt-get update && apt-get upgrade -y
  ```
