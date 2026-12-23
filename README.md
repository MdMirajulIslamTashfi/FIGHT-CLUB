<p align="center">
  <img src="public/img/logo.webp" alt="FIGHT CLUB" width="480">
</p>

# FIGHT CLUB · Game site and playtest survey

A small website for FIGHT CLUB (ফাইট ক্লাব) plus an anonymous playtest survey. It runs on
Node.js with a PostgreSQL database, **on your own computer** or **on Vercel**.

| Page | Address | Who uses it |
|---|---|---|
| Home | `/` | Everyone. Fighters, stages, features, intro video and controls, with **Play online** and **Download for Windows** buttons. |
| Survey | `/survey` | Testers. No sign-in, no email, about 5 minutes. |
| Community results | `/results` | Testers see the totals after they answer (no written answers). |
| Admin dashboard | `/admin` | You. Charts for every question, every written answer, each response, CSV download, delete. |

Every page has a **Light / Dark / System** theme switch. System follows the device's own
setting, and each visitor's choice is remembered in their browser.

**What is anonymous:** the database stores only the answers and the time they were sent.
No name (unless a tester types a nickname), no email, no IP address, no account.

---

## A. Run it on your computer

### 1. What you need

- **Node.js 18 or newer**: <https://nodejs.org> (the LTS version)
- **PostgreSQL**, for example with DBeaver to manage it

### 2. Create the database

In DBeaver, connected as `postgres`, run:

```sql
CREATE DATABASE fightclubsurvey;
```

The app creates its table (`survey_responses`) by itself.

### 3. Fill in `.env`

Copy `.env.example` to a new file named `.env` and fill it in:

```ini
DB_HOST=localhost
DB_PORT=5432
DB_NAME=fightclubsurvey
DB_USER=postgres
DB_PASSWORD="your-database-password"

ADMIN_PASSWORD=your-admin-password
SESSION_SECRET=paste-the-code-here
PORT=3000
```

- The five `DB_` lines are the same details you type into DBeaver. Keep the quote marks
  around the password.
- `ADMIN_PASSWORD` opens the admin dashboard (at least 8 characters).
- For `SESSION_SECRET`, run `npm run secret` and paste what it prints.

### 4. Run it

```bash
npm install
node check-db.js     # optional: tests the database settings
npm start
```

It prints the address of every page. Open `http://localhost:3000`.

**Testers on the same Wi-Fi** can open `http://YOUR-PC-IP:3000` (find the IP with
`ipconfig`; allow Node.js through Windows Firewall when it asks).

---

## B. Put it on Vercel

Vercel runs the site for you on the internet, with HTTPS, so testers can reach it from
anywhere. Your computer doesn't need to stay on.

> **The database must be online too.** Vercel can't reach the PostgreSQL on your own
> computer, so the site needs a hosted PostgreSQL database. Option 1 below is the easiest.

### 1. Put the project on GitHub

Create a new repository on your other account and upload this whole folder, **except**
`node_modules` and `.env` (both are already in `.gitignore`).

The Windows installer in `public/downloads/` (about 71 MB) is included. GitHub shows a
warning for files over 50 MB but accepts them. If you'd rather not upload it, see
"The Windows download" below.

### 2. Import it on Vercel

1. Sign in to Vercel with your other account and click **Add New → Project**.
2. Pick the GitHub repository. Vercel detects **Express** by itself: leave the build
   settings as they are.
3. Click **Deploy**. The first deploy can't save survey answers yet, because there is no
   database. That's fixed in the next step.

### 3. Add a database

**Option 1: through Vercel (easiest).** In your project, open **Storage → Create Database**,
choose **Neon (Postgres)**, pick the free plan and a region near Bangladesh (for example
Singapore), and connect it to the project. Vercel adds the connection setting
(`DATABASE_URL`) for you. Don't add any `DB_` settings in this case.

**Option 2: any other hosted PostgreSQL.** Create a database with your provider, then add
its details as settings in step 4:
`DB_HOST`, `DB_PORT`, `DB_NAME`, `DB_USER` and `DB_PASSWORD`. SSL is turned on for you on
Vercel. If your provider doesn't use SSL, also add `DB_SSL=false`.

### 4. Add the settings

In your project, open **Settings → Environment Variables** and add:

| Name | Value |
|---|---|
| `ADMIN_PASSWORD` | Your admin password (at least 8 characters) |
| `SESSION_SECRET` | A long random code (run `npm run secret` on your computer and copy it) |
| `DB_HOST`, `DB_PORT`, `DB_NAME`, `DB_USER`, `DB_PASSWORD` | Only for database Option 2 |

Then open **Deployments**, click the **⋯** menu on the latest one and choose **Redeploy**, so
the new settings take effect.

### 5. Check it

- Open your Vercel address (for example `https://your-project.vercel.app`).
- Open `/api/health`. It should show `{"ok":true}`, which means the database is connected
  and the table has been created.
- Open `/admin`, sign in, and send yourself a test survey answer.

Every time you push a change to GitHub, Vercel deploys it automatically.

---

## The Windows download

The home page reads `public/downloads/info.json` to show the **Download for Windows** button
and its size. `npm start` rebuilds that file from what's in `public/downloads/`, so after you
change the installer, run `npm start` once on your computer before you push to GitHub.

- **Normal way:** put the installer in `public/downloads/` (any name ending in `.exe`). For a
  new build, replace the file.
- **Host it somewhere else** (for example a GitHub Release, which takes much bigger files):
  add `DOWNLOAD_URL` (the file's `https://` link) and `DOWNLOAD_SIZE_MB` (its size, optional)
  to your `.env`, delete the `.exe` from `public/downloads/`, run `npm start` once, then push.
  On Vercel, add the same two settings under **Environment Variables** too.

With no `.exe` and no `DOWNLOAD_URL`, the button is hidden.

---

## The admin dashboard

- **Filters** (version played, language, dates) apply to everything on the page and to the CSV.
- **Summary**: a chart for every question, section by section, and headline numbers: average
  fun, controls, "would play again", crash rate and controller trouble.
- **Written answers**: every text answer, newest first, with a search box.
- **All responses**: one row per tester. Click a row to see all their answers, or delete one.
- **Download CSV** opens in Excel or Google Sheets, with one column per question (and per
  fighter or difficulty for the grid questions). Bangla text shows correctly.

## Changing the game details or questions

- **Questions, the GX.games link and the version** live in `public/shared/questions.js`.
  The survey page, the server's checks and both dashboards read that one file.
  - `gameLink` is the online version's address, and `gameVersion` the version shown on the site.
  - Keep each question's `id` the same, or old answers stop matching it.
  - **For the next beta**, change `id: 'fightclub-beta-0.1.8'` at the top (for example to
    `fightclub-beta-0.1.9`). New answers are then counted separately; the old ones stay.
- **The home page text** is in `public/index.html`.
- **The logo and icons** are `public/img/logo.webp`, `public/img/logo-header.webp`,
  `public/favicon.ico`, `public/icon-192.png`, `public/icon-512.png` and
  `public/apple-touch-icon.png`.

## Backups

From your computer, with the database details from your `.env` or your provider:

```bash
pg_dump -h HOST -U USER -d DATABASE -t survey_responses > survey-backup.sql
```

On Neon, you can also download a backup from its dashboard.

---

## Optional settings

Add any of these to `.env` (on your computer) or to Vercel's Environment Variables.
Without them, the defaults are used.

| Setting | Default | What it does |
|---|---|---|
| `DB_SSL` | on for hosted databases on Vercel, off on your computer | `true` or `false` to choose yourself. |
| `DOWNLOAD_URL` | (none) | An `https://` link to the installer, instead of the file in `public/downloads/` (see above). |
| `DOWNLOAD_SIZE_MB` | (none) | The installer's size, shown on the button when using `DOWNLOAD_URL`. |
| `PUBLIC_RESULTS` | `true` | `false` hides the community results page. |
| `PUBLIC_RESULTS_MIN` | `3` | Answers needed before results show. |
| `ADMIN_SESSION_HOURS` | `12` | How long an admin sign-in lasts. |
| `HOST` | `0.0.0.0` | On your computer: `127.0.0.1` allows only this computer. |
| `TRUST_PROXY` | (off) | On your computer behind a tunnel or proxy: `true`. (Automatic on Vercel.) |
| `COOKIE_SECURE` | `false` | On your computer over HTTPS: `true`. (Automatic on Vercel.) |

---

## Files

```
fightclub-survey/
├── .env.example             settings to copy into .env
├── vercel.json              Vercel settings: clean page addresses and security headers
├── check-db.js              tests the database settings
├── scripts/
│   └── build-download-info.js   writes public/downloads/info.json
├── src/
│   ├── server.js            web server and API (Vercel runs this as one function)
│   ├── db.js                PostgreSQL connection, the table, and queries
│   ├── validate.js          checks each submission against the questions
│   ├── stats.js             totals for the dashboards
│   ├── csv.js               CSV export
│   └── auth.js              admin password and sign-in cookie
├── db/schema.sql            the table, for reference (the app creates it itself)
└── public/                  everything the browser loads (Vercel serves this folder directly)
    ├── index.html, home.js          home page
    ├── survey.html, survey.js       the survey
    ├── results.html, results.js     community results
    ├── admin/                       admin dashboard
    ├── shared/questions.js          every question, the game link and version
    ├── downloads/                   the Windows installer and info.json
    ├── img/, video/                 logo, fighter sprites, stages, title art, intro videos
    ├── favicon.ico, icon-*.png, apple-touch-icon.png, manifest.webmanifest
    ├── theme.js                     Light / Dark / System switch
    ├── common.js                    shared charts and helpers
    └── style.css
```

## Security notes

- Each answer is checked against `public/shared/questions.js`. Unknown fields, invalid
  choices and answers to hidden questions are dropped, and text is limited in length.
- The admin sign-in is an HttpOnly, SameSite=Strict cookie signed with `SESSION_SECRET`.
  Sign-in attempts are limited to 10 per 15 minutes.
- Every page runs under a strict Content Security Policy (set in `vercel.json` on Vercel,
  and by the server on your computer), and every answer is shown as plain text.
- A hidden field catches simple spam bots; submissions are limited to 30 per 10 minutes from
  one network.
- The CSV export guards against spreadsheet formula injection.
- Never share or commit `.env`.
