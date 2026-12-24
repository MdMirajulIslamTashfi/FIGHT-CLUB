<p align="center">
  <img src="public/img/logo.webp" alt="FIGHT CLUB" width="560">
</p>

<p align="center"><b>A 2D pixel-art fighting game set in Bangladesh, made in GameMaker.</b></p>

Three fighters, three Bangladeshi stages, a CPU opponent that fights through emotions, and the whole game playable in **English or Bangla**.

> **Status:** Beta 0.1.8, a private beta for friends and testers.

This repository holds the game's **website**: a home page about the game, an anonymous playtest survey, a public results page and an admin dashboard. See [The website](#the-website) at the end.

---

## Get the game

- **▶ [Play online on GX.games](https://gx.games/games/fq16tb/fight-club/)**: runs in a Chromium-based browser (Opera GX, Chrome, Edge). Controllers work after you press any button on them.
- **⬇ Windows:** download the installer from the [Releases page](https://github.com/MdMirajulIslamTashfi/FIGHT-CLUB/releases). Windows may show "Windows protected your PC" because the beta isn't signed yet: click **More info**, then **Run anyway**.
- **Feedback:** after playing, please fill in the playtest survey on the website. It takes about 5 minutes and is fully anonymous.

---

## Contents

- [Features](#features)
- [Fighters](#fighters)
- [Stages](#stages)
- [How a match works](#how-a-match-works)
- [Combat rules](#combat-rules)
- [Controls](#controls)
- [The CPU opponent](#the-cpu-opponent)
- [Languages](#languages)
- [Settings](#settings)
- [The website](#the-website)
- [Credits and asset notes](#credits-and-asset-notes)

---

## Features

- **Two game modes:** Arcade (you against the CPU) and VS Player (two players on one PC).
- **Three fighters** with different reach, speed and damage.
- **Three stages:** Sundarban, Puran Dhaka and Bandarban, or Random, which loads a different stage every round.
- **Best-of-three rounds**, with a 99-second timer or unlimited time.
- **A CPU that fights through emotions** (happiness, anger, fear, anxiety), with Easy, Medium and Hard levels.
- **Full Bangla version:** menus, fight banners, announcer voice and intro video. Switch language any time in Settings.
- **Keyboard or controller** for each player. Xbox (XInput) and most other USB pads (DirectInput) work, and so do pads in the browser.
- **Fully rebindable controls** for both keyboard and controller.
- **Pause menu** with Resume, Settings, Return to Title and Quit to Desktop.
- **Fighting-game feel:** frame data, hitstop on impact, pushback, an input buffer, attack cooldowns and a guard break.
- **Its own sounds per fighter:** each character has their own attack swings and hit impacts.

---

## Fighters

| Fighter | Style | Reach | Speed | Damage (Attack 1 / 2 / 3) |
|---|---|---|---|---|
| **Champa**, the Samurai | Long sword, spacing fighter | Longest (51) | Slowest | 2 / 3 / 4 |
| **Rubel**, the Fighter | Fists, the hard hitter (breaks guards 40% faster) | Shortest (≈26) | Fastest | 2 / 3 / 4 |
| **Jashim**, the Shinobi | Quick blade, in-between | Medium (≈46) | Fast | 2 / 3 / 4 |

Every fighter has **100 health** and three attacks:

| Attack | Kind | Speed | Damage |
|---|---|---|---|
| Attack 1 | Light | Fast (3–5 frame start-up) | 2 |
| Attack 2 | Medium | Medium (6–9 frames) | 3 |
| Attack 3 | Heavy | Slow (11–15 frames) | 4 |

Attacks can be chained as quickly as their animations allow; there is only a tiny gap (4 / 8 / 16 frames) before the next attack can start.

Reach and speed are traded against each other on purpose. Champa controls space from far away, Jashim is the quick one, and Rubel has to get close but hits hardest.

---

## Stages

| Sundarban | Puran Dhaka | Bandarban |
|---|---|---|
| <img src="public/img/stage-sundarban.jpg" alt="Sundarban stage" width="260"> | <img src="public/img/stage-puran-dhaka.jpg" alt="Puran Dhaka stage" width="260"> | <img src="public/img/stage-bandarban.jpg" alt="Bandarban stage" width="260"> |

Pick a stage before the match, or choose **Random** for a different stage every round. Each stage has its own floor height and side walls.

---

## How a match works

- **Format:** best of three, so the first to win **2 rounds** wins the match.
- **Round start:** "Round 1 / Round 2 / Final Round", then "Fight!".
- **K.O.:** a fighter's health reaches zero.
- **Time out:** the fighter with the higher **health percentage** wins the round.
- **Draw:** equal health percentage. **Both** fighters get a point.
- After every K.O. or Time Out the announcer rates the round winner, in English or Bangla:
  - **Perfect:** no health lost.
  - **Excellent:** 10% or more health left.
  - **Great:** a close win, **less than 10%** health left.
- **Match result:** "You Win" or "You Lose" in Arcade, "Player 1 / Player 2 Wins" in VS Player.

---

## Combat rules

- **Attack rhythm:** light attacks are fast and weak, heavies are slow and strong. Attacks can be thrown back to back; only a tiny gap (under 0.3 s) separates one from the next.
- **Blocking:**
  - Attacks 1 and 2 do **no damage** to a blocking fighter.
  - The heavy Attack 3 gets through at **50% damage**.
  - A block only works when you face the attack. Raising your guard turns you toward the opponent automatically.
- **Guard break:** a guard meter, shown under each health bar with its percentage.
  - Holding block wears it down. After about 4 seconds of holding, the guard drops.
  - Every blocked hit takes a chunk out of it (more for heavier attacks, and 40% more from Rubel).
  - A blocked hit that empties the meter **breaks the guard**: a 0.75 s stun, open to a free hit.
  - The meter refills whenever you are not blocking.
- **Hitstun and hitstop:** a clean hit stuns the defender, and both fighters freeze for a few frames to sell the impact.
- **Pushback:** every hit or block pushes the two fighters apart, so nobody gets stuck to the other. In the corner, the attacker is pushed back instead.
- **Jumps:** the direction you hold when you jump decides the arc, and you can't steer in the air. Attacks work in the air too.

---

## Controls

Each player picks **Keyboard** or **Controller** in **Settings → Key Bindings**. Both default to keyboard. Every binding can be changed there.

### Keyboard (defaults)

| Action | Player 1 | Player 2 |
|---|---|---|
| Move left / right | A / D | ← / → |
| Jump | W | ↑ |
| Block (hold) | S | ↓ |
| Attack 1 / 2 / 3 | J / K / L | Num 1 / Num 2 / Num 3 |
| Select / confirm | Space | Num 0 |

Player 2's attacks are on the number pad. On a laptop without one, player 2 is best on a controller.

### Controller (defaults, Xbox names)

| Action | Button |
|---|---|
| Move | D-pad or left stick ← / → |
| Jump | D-pad or left stick ↑ |
| Block (hold) | D-pad or left stick ↓ |
| Attack 1 / 2 / 3 | X / Y / B |
| Select / Enter | A |
| Pause | START (cannot be rebound) |

### Menus and system keys

| Key | What it does |
|---|---|
| Either player's move / jump / block keys, D-pad or stick | Move through every menu (fighter select, stage select, settings, pause). They follow your key bindings. |
| Enter, a player's Select key, or A on a pad | Choose |
| Esc, or B on a pad | Go back |
| Esc or START in a match | Pause menu |
| F1 | Debug view: hitboxes, CPU state, FPS |
| F9 | Screenshot of the whole game window, saved as `FightClub_<date>_<time>.png` in `%LOCALAPPDATA%\fightclub\Screenshots` |

If both players choose Controller, Player 1 gets the first pad connected and Player 2 the second.

---

## The CPU opponent

The CPU is built on **EmoBT**, an emotional behaviour tree from a 2023 research report. It keeps four emotions that change as the fight goes on:

| Emotion | Rises when it… |
|---|---|
| Happiness | lands hits or is winning |
| Anger | gets hit while still healthy, or falls behind |
| Fear | gets hit while badly hurt, or is cornered |
| Anxiety | gets blocked, misses, or is cornered |

Every decision is made by an **emotional selector** over four groups of actions:

- **Attack:** a light, quick or heavy attack.
- **Punish:** hit the opponent while they are open.
- **Defend:** block, dodge or back off.
- **Spacing:** walk in, step in or out, jump in, or hold position.

Each option is scored on **risk, time and planning**, weighted by how the CPU feels right now. An angry CPU takes more risks, and a frightened one keeps its distance. Each fighter also weighs those three things in its own way.

**Reading the opponent:** the CPU judges your attack cooldown by timing. It expects a swing when you're ready and in range, and attacks while you can't swing back. It also keeps its guard up between its own decisions when you're a threat. This is what stops simple button-mashing from beating it.

### Difficulty levels

| Level | How it plays |
|---|---|
| **Easy** | Keeps coming at you (about 30 attacks a minute), but is slow to react, hits softer (60% damage), never strings attacks and never punishes. Good for beginners. |
| **Medium** | Heavy pressure (about 50 attacks a minute): takes the openings it gets, keeps its range, blocks what it sees coming, jumps in and punishes. |
| **Hard** | Relentless (about 70 attacks a minute). Reacts fast, reads you well, punishes openings and attacks from the air. Blocks what it sees coming instead of turtling. |

The CPU follows the same rules as a player: the same cooldowns, the same guard meter and the same frame data.

---

## Languages

The whole game runs in **English or বাংলা**. Switch any time in **Settings → Language**, including from the pause menu. The choice is saved.

| Part | English | Bangla |
|---|---|---|
| Menus, HUD and banners | English text | Bangla text, Bangla digits |
| Announcer voice | English clips | Bangla clips |
| Title screen | FIGHT CLUB art | ফাইট ক্লাব art |
| Window title | FIGHT CLUB - Beta x.y.z | ফাইট ক্লাব - Beta x.y.z |
| Intro video | `intro.mp4` (ends on the FIGHT CLUB title) | `intro_bn.mp4` (ends on the ফাইট ক্লাব title) |

GameMaker can't shape Bangla text on its own, so every Bangla string is pre-rendered with proper shaping into sprites, and the game swaps them in when Bangla is selected.

---

## Settings

| Setting | Options |
|---|---|
| Music volume | 0–100% |
| Fight SFX volume | 0–100% (also affects menu sounds and the announcer) |
| CPU difficulty | Easy / Medium / Hard |
| Round time | Limited (99) / Unlimited (∞) |
| Window mode | Windowed 1920×1080 / Fullscreen (borderless, so Alt+Tab and screenshot tools don't minimise it) |
| Key bindings | Keyboard or controller per player, rebind every action |
| Language | English / বাংলা |
| Reset to defaults | Everything except the language |

Settings are saved to `settings.ini`.

---

## The website

The website is a small Node.js (Express) app with a PostgreSQL database. It runs on your own computer or on Vercel.

| Page | Address | What it's for |
|---|---|---|
| Home | `/` | The fighters (with their idle animations), stages, features, intro video in English and Bangla, and controls, with **Play online** and **Download for Windows** buttons. |
| Survey | `/survey` | Short sections on the play session, fighters, fighting feel, problems and overall fun, plus two sections on the CPU and its emotions for Arcade players. No sign-in, no email, and no IP addresses stored. |
| Results | `/results` | Totals that testers see after answering. Written answers stay private. |
| Admin | `/admin` | Charts for every question, every written answer, each response, filters and a CSV download. Password-protected. |

Every page has a **Light / Dark / System** theme switch.

### Run it on your computer

1. Install [Node.js](https://nodejs.org) (LTS) and PostgreSQL, and create a database (for example `fightclubsurvey`).
2. Copy `.env.example` to `.env` and fill in the five `DB_` settings, `ADMIN_PASSWORD`, and `SESSION_SECRET` (make one with `npm run secret`).
3. Run:

   ```bash
   npm install
   node check-db.js   # optional: tests the database settings
   npm start
   ```

4. Open <http://localhost:3000>. The app creates its table by itself.

### Put it on Vercel

1. Import this repository at [vercel.com/new](https://vercel.com/new). Vercel detects Express, so leave the build settings as they are.
2. Add a hosted PostgreSQL database. The easiest is the project's **Storage** tab (Neon), which connects itself. Your own computer's database can't be reached from Vercel.
3. Under **Settings → Environment Variables**, add `ADMIN_PASSWORD` and `SESSION_SECRET`. For the download button, also add `DOWNLOAD_URL` (the installer's link on the Releases page) and `DOWNLOAD_SIZE_MB`. Then redeploy.
4. Open `/api/health` on your site. `{"ok":true}` means the database is connected.

### Where to change things

| What | Where |
|---|---|
| Survey questions, the GX.games link (`gameLink`) and the version (`gameVersion`) | `public/shared/questions.js` |
| Start a fresh set of survey answers for a new beta | change `id` at the top of `public/shared/questions.js` |
| Home page text | `public/index.html` |
| Windows download | `DOWNLOAD_URL` and `DOWNLOAD_SIZE_MB` in `.env` (and on Vercel), then run `npm start` once to update `public/downloads/info.json` |
| Logo and icons | `public/img/logo.webp`, `public/img/logo-header.webp`, `public/favicon.ico`, `public/icon-*.png` |

The installer itself isn't stored in this repository (`*.exe` files in `public/downloads/` are ignored by Git); it lives on the Releases page.

---

## Credits and asset notes

- **Design and development:** Md. Mirajul Islam Tashfi
- **Bangla announcer voice:** generated for this game with ElevenLabs.
- **Bangla UI font:** [Baloo Da 2](https://fonts.google.com/specimen/Baloo+Da+2), under the SIL Open Font License.
- **CPU design:** based on the EmoBT emotional behaviour-tree research report (2023).

> ⚠️ **Placeholder audio, not cleared for public release.** This beta uses some third-party audio for testing only:
>
> - **English announcer:** from *Tekken 8* (© Bandai Namco).
> - **Menu sounds:** from *NieR:Automata* (© Square Enix).
> - **Fight sound effects:** from free sound-effect compilations whose licences have not been confirmed.
> - **Title music (`a_music`):** source to be confirmed.
>
> All of these must be replaced or properly licensed before any public or commercial release.

---

*FIGHT CLUB: made in Bangladesh by MD. Mirajul Islam Tashfi.*