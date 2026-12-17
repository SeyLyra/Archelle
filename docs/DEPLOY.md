# Launching Archelle: step by step

A plain-English guide to putting Archelle online, setting up the admin, and checking that everything works.
Do the steps in order; most take a few minutes.

> Never paste keys or passwords into chat, code, screenshots or the database. They only go into
> your hosting settings (Vercel → Environment Variables).

> Prefer your own server instead of Vercel? See [`DOCKER.md`](DOCKER.md): one command runs the site and its database.
> On a Hetzner server, follow [`HETZNER.md`](HETZNER.md) (with automatic updates from GitHub).

---

## What you'll need

| Service | What it's for | Cost |
|---|---|---|
| **GitHub** | Where the code lives (you already have it: `SeyLyra/Archelle`) | Free |
| **Vercel** | Runs the website | Free plan to start |
| **Neon** (Postgres database) | Saves prices, sales, discount codes, shop links, report links | Free plan to start |
| **OpenRouter** | Runs the AI (photo reading and AI pictures) | Pay as you go: roughly $0.55–1.25 per report |
| **Resend** | Emails shoppers the link to their report | Free plan for small volume |
| **A domain** (e.g. from Namecheap, Cloudflare or Porkbun) | Your address, like `archelle.com` | About $10–15 a year |

Prices change, so check each site when you sign up.

---

## Step 1. Put the site on Vercel

1. Go to **vercel.com** and sign up **with your GitHub account**.
2. Click **Add New… → Project**, find **Archelle** and click **Import**.
3. ⚠️ **Root Directory: click Edit and choose `web`.** The app lives in the `web` folder. This is the most
   common mistake.
4. Framework is found automatically (**Next.js**). Leave the build settings as they are.
5. Don't deploy yet: open **Environment Variables** first (step 3). You can also deploy now and add them
   after; then redeploy.

## Step 2. Create the database (Neon)

The easiest way is from inside Vercel:

1. In your Vercel project, open **Storage → Create Database → Neon (Postgres)** and follow the steps.
2. Connect it to your project. Vercel adds **`DATABASE_URL`** (and a direct one, `DATABASE_URL_UNPOOLED`)
   for you automatically.

The tables are created by themselves every time the site builds. You don't need to run anything.

(If you make the database on neon.tech yourself instead: copy the connection string into `DATABASE_URL`,
and the **direct** connection string (without `-pooler` in its address) into `DIRECT_URL`.)

## Step 3. Add your settings (Environment Variables)

In Vercel: **Project → Settings → Environment Variables**. Add each one for **Production** (and Preview
if you like). After changing any of them, **redeploy** (Deployments → ⋯ → Redeploy).

### Required

| Name | What to put | Where to get it |
|---|---|---|
| `OPENROUTER_API_KEY` | Your OpenRouter key 🔑 | openrouter.ai → Keys. Add some credit first. |
| `DATABASE_URL` | Your database address 🔑 | Added for you in step 2 |
| `SITE_URL` | Your real address, e.g. `https://archelle.com` (no `/` at the end) | Your domain (step 5). Until then, your `….vercel.app` address |

### Recommended

| Name | What to put | Notes |
|---|---|---|
| `RESEND_API_KEY` | Your Resend key 🔑 | resend.com → API Keys (step 6) |
| `EMAIL_FROM` | e.g. `Archelle <hello@archelle.com>` | Must use the domain you verified in Resend |
| `CONTACT_EMAIL` | Your support email | You can also set it in /admin → Settings instead |

### Optional

| Name | What it does |
|---|---|
| `PREVIEW_CODE` | Invite-only mode: only people who open `yoursite.com/?preview=YOURCODE` can make reports. Keep it set until payments exist. With it empty the live site is locked, unless `OPEN_TO_PUBLIC=1`. |
| `OPEN_TO_PUBLIC` | Set to `1` only once payments guard the reports: it lets anyone make reports without a code. |
| `AI_DAILY_ANALYSES`, `AI_DAILY_IMAGES` | The whole site's AI budget per 24 hours (default 30 and 100). |
| `GLAM_MODEL`, `OUTFIT_MODEL` | Change the AI picture model (see `web/.env.example`) |

🔑 = secret. Never share these.

**Never set `ARCHELLE_FAKE_SERVICES` on Vercel.** It is a free practice mode for your own computer only
(and it's ignored on Vercel anyway).

## Step 4. Deploy

Click **Deploy** (or Redeploy). It takes a few minutes. When it's green, open your `….vercel.app` address.

From now on, **every push to the `main` branch on GitHub deploys the site automatically.**

## Step 5. Connect your domain

1. Vercel → **Project → Settings → Domains → Add** your domain (e.g. `archelle.com`).
2. Vercel shows one or two DNS records. Add them where you bought the domain.
3. Wait until Vercel shows ✅ (minutes to a few hours).
4. Set **`SITE_URL`** to `https://yourdomain.com` and **redeploy**. Links in emails, the sitemap and Google
   all use it.

## Step 6. Email (Resend)

1. Sign up at **resend.com**.
2. **Domains → Add Domain**: your domain. Resend shows a few DNS records; add them where you bought the
   domain. Wait until it says **Verified**.
3. **API Keys → Create**: copy the key into `RESEND_API_KEY` on Vercel.
4. Set `EMAIL_FROM` to an address on that domain, e.g. `Archelle <hello@yourdomain.com>`.
5. Redeploy.

## Step 7. Set up the admin

### 7a. Make your admin account (on your computer, once)

You make the account by typing your email and password into a terminal. Your password never goes into
Vercel, the code or a chat, and the database only keeps a scrambled copy of it.

1. In Neon (or Vercel → Storage → your database), copy the **connection string** (the `DATABASE_URL`).
2. Open a terminal in the `web` folder and run (paste your address between the quotes):

   ```bash
   DATABASE_URL="postgresql://…your address…" npm run seed
   ```

3. It asks for your **email**, then your **password** twice (at least 12 characters; nothing shows while you
   type, that's normal 🙈). You'll see `✓ Admin account made`.

Run the same command again any time to **change your password** (it signs out open admin sessions) or to add a
second admin with another email.

> No terminal handy? As a backup you can set `ADMIN_EMAIL` and `ADMIN_PASSWORD` (12+ characters) in Vercel →
> Environment Variables and redeploy. They only work until an account is made with `npm run seed`.

### 7b. Sign in and finish setup

Go to **`yoursite.com/admin`** and sign in with your email and password.

1. **Settings → Two-step sign-in (do this first!).** Scan the QR code with an authenticator app on your phone
   (Google Authenticator, Microsoft Authenticator, 1Password or Authy), type a code to check it works, then add
   `ADMIN_TOTP_SECRET` with the key shown there in Vercel → Environment Variables and redeploy. From then on,
   sign-in asks for the 6-digit code from your phone too. 🔑
2. **Settings → Setup check.** Every line should show ✓. A ✗ tells you exactly which setting is missing.
3. **Settings → Contact email.** Add your support email and Save.
4. **Prices & sale.** Check the two plans' names, prices and "What's included". Start a sale if you want
   one (name, start, end, sale prices). It shows to everyone at the same moment.
5. **Discount codes** (optional). Make codes like `WELCOME10`. Tick **"Offer it to returning customers"** on
   one code to show it on the last page of every report.
6. **Shop links** (optional). Add real product links for the shade list: pick the row, season, price level
   (Drugstore / Mid-range / High-end) and market. Clicks are counted on the Overview.

### What the admin pages do

| Page | What you can do |
|---|---|
| **Overview** | Today's prices; reports made (24 h / 7 days / 30 days / all time, Signature, links emailed); AI use and estimated AI cost; top shop links |
| **Prices & sale** | Plan names, prices, what's included; start, schedule or end a sale |
| **Discount codes** | Make, edit, switch off or delete codes; % or $ off; one plan or both; start/end dates; max uses; returning-customer code |
| **Shop links** | Product links per shade row, season, price level and market; turn links on or off; see clicks |
| **Settings** | Setup check; two-step sign-in; contact email |

### Admin safety

- Sign-in lasts 7 days on that browser. **Sign out** on shared computers.
- Sign-in needs your email, your password and (once you turn it on) the 6-digit code from your phone.
- After **5 wrong tries in 15 minutes from one device or network**, sign-in pauses there for 15 minutes.
  It only pauses for that visitor, so a stranger guessing can't lock *you* out.
- A wrong try never says which part was wrong, and each 6-digit code works only once.
- Passwords are saved scrambled (scrypt), never as the real password.
- **Changing your password** with `npm run seed`, or changing `ADMIN_TOTP_SECRET` (and redeploying), signs out
  open admin sessions.
- **Forgot your password?** Just run `npm run seed` again with the same email and pick a new one.
- **Lost your phone?** Remove `ADMIN_TOTP_SECRET` on your host and redeploy, sign in with email and password,
  then set two-step up again on your new phone.
- The admin is hidden from Google.

## Step 8. Test it yourself (before telling anyone)

Use your phone, in a normal (not private) browser tab.

- [ ] The home page, quiz and a result page open and look right.
- [ ] `/report/sample` opens.
- [ ] Make a **real report** with a good selfie (this costs a little AI credit).
- [ ] The report opens at its own link, `yoursite.com/r/…`, and shows your makeover pictures.
- [ ] **Email me the link** arrives (check spam the first time).
- [ ] Open that link on another device: the report shows, with a note that photos stay on your phone.
- [ ] **Download PDF** works.
- [ ] In /admin → Overview, the report and AI use are counted.
- [ ] Share the site link in WhatsApp or X: a preview picture appears.
- [ ] Delete your test report (bottom of the report) if you want.

## Step 9. Tell Google

1. Go to **Google Search Console** (search.google.com/search-console) → **Add property** → your domain.
   Follow its steps to verify (usually one DNS record).
2. **Sitemaps → add `sitemap.xml`** and submit.
3. Optional: do the same in **Bing Webmaster Tools** (it can import from Google).

## Step 10. Launch 🎉

- Only once payments are built: empty `PREVIEW_CODE` and set `OPEN_TO_PUBLIC=1` (Setup check shows "Open to everyone").
- Keep an eye on **Overview → AI use** and your **OpenRouter credit** for the first days.
- Set a credit limit on your OpenRouter key (OpenRouter → Keys).

---

## Later: payments

Payments are not switched on yet. The plan (see `docs/ideas-for-later.md`):

1. Apply to **Lemon Squeezy** (it handles worldwide tax, receipts and refunds). Have your live site, Terms,
   Privacy and **Refunds** pages ready; they already exist.
2. Once approved, the checkout gets connected: the price comes from the admin (sale and codes included),
   the report unlocks after payment, codes are counted, and the receipt can carry the report link.

---

## If something goes wrong

| What you see | What to do |
|---|---|
| Build fails with "Database setup failed" | `DATABASE_URL` is wrong or the database is asleep. Check it in Vercel → Storage, then redeploy. |
| `/admin` says "Admin is switched off" | No admin account yet. Run `npm run seed` (step 7a). |
| Admin says "No database" | `DATABASE_URL` isn't set for Production. Add it and redeploy. |
| Making a report says the service isn't set up | `OPENROUTER_API_KEY` is missing, wrong, or the OpenRouter account has no credit. |
| "Email isn't switched on yet" | `RESEND_API_KEY` or `EMAIL_FROM` is missing, or the domain isn't verified in Resend. |
| Emails go to spam | Finish all of Resend's DNS records for your domain (including DMARC if it suggests one). |
| Shared links show the wrong address or no picture | `SITE_URL` is missing or wrong. Fix it and redeploy. |
| A setting change didn't show | You must **redeploy** after changing Environment Variables. Admin changes (prices, codes, links) show within a minute, no redeploy needed. |
| Only some people can make reports | `PREVIEW_CODE` is set (the right choice until payments exist). |
| No one can make reports | `PREVIEW_CODE` is empty and `OPEN_TO_PUBLIC` is not `1`: the site is locked to protect your AI credit. |

## Running it on your own computer (optional)

```bash
cd web
cp .env.example .env.local
```

Fill in `.env.local` (set `ARCHELLE_FAKE_SERVICES=1` to practise for free without AI costs), then:

```bash
npm install
```

```bash
npm run dev
```

Open http://localhost:3000.
