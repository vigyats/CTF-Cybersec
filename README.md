# HuntDown CTF — Matrix's CTF Platform

An educational Capture The Flag platform built with **pure HTML, CSS, and JavaScript**. No frameworks, no backend, no build step. Deploy anywhere static files are served.

[![Deploy with Vercel](https://vercel.com/button)](https://vercel.com/new/clone?repository-url=https://github.com/YOUR_USERNAME/YOUR_REPO)

---

## 🚀 Deploy to Vercel (1 minute)

1. Push this repo to GitHub (see below)
2. Go to [vercel.com](https://vercel.com) → **Add New Project**
3. Import your GitHub repo
4. Leave all settings as default — Vercel auto-detects static sites
5. Click **Deploy**

That's it. `vercel.json` is already configured with clean URLs, security headers, and asset caching.

---

## 🐙 Push to GitHub

```bash
cd BrainStorm-CTF
git init
git add .
git commit -m "Initial commit — HuntDown CTF"
git branch -M main
git remote add origin https://github.com/YOUR_USERNAME/YOUR_REPO.git
git push -u origin main
```

---

## 💻 Run Locally

```bash
# Option 1 — Python (no install needed)
python -m http.server 8080
# then open http://localhost:8080

# Option 2 — Node
npx serve .

# Option 3 — VS Code
# Install "Live Server" extension → right-click index.html → Open with Live Server
```

> ⚠️ Opening `index.html` directly as a `file://` URL works but some browsers block localStorage on file:// — use a local server for best results.

---

## 📁 Project Structure

```
BrainStorm-CTF/
├── index.html          # Landing page + boot sequence + terminal
├── dashboard.html      # XP stats, challenge grid, achievements
├── profile.html        # User profile, avatar picker, solved list
├── settings.html       # Audio, display toggles, easter eggs
├── solutions.html      # Instructor reference — all flags & walkthroughs
├── 404.html            # Custom error page (served by Vercel)
├── vercel.json         # Vercel config: clean URLs, headers, caching
├── .gitignore
├── css/
│   └── style.css       # All styles — neon, glassmorphism, matrix theme
├── js/
│   ├── app.js          # Core: storage, XP, ranks, achievements, sound
│   ├── matrix.js       # Matrix rain canvas animation
│   ├── terminal.js     # Fake terminal — 40+ commands, tab autocomplete
│   └── leaderboard.js  # Simulated leaderboard data
└── challenges/
    ├── 01.html         # Ghost in the Source — HTML comment
    ├── 02.html         # Console Knows All — DevTools console
    ├── 03.html         # Follow the White Rabbit — Base64
    ├── 04.html         # Invisible Ink — CSS hidden text
    ├── 05.html         # Caesar's Secret — ROT13
    ├── 06.html         # Binary Whisper — Binary to ASCII
    ├── 07.html         # Hex Maze — Hex to ASCII
    ├── 08.html         # Morse Transmission — Morse code
    ├── 09.html         # Local Memory — localStorage inspection
    └── 10.html         # The Final Cipher — 3-layer multi-step
```

---

## 🏁 Challenges & Flags

| # | Title | Difficulty | XP | Flag |
|---|-------|-----------|-----|------|
| 01 | Ghost in the Source | Easy | 50 | `brainstorm{ghost_in_the_source}` |
| 02 | Console Knows All | Easy | 50 | `brainstorm{console_knows_all}` |
| 03 | Follow the White Rabbit | Easy | 75 | `brainstorm{follow_the_white_rabbit}` |
| 04 | Invisible Ink | Easy | 75 | `brainstorm{invisible_ink_revealed}` |
| 05 | Caesar's Secret | Easy | 75 | `brainstorm{caesar_never_dies}` |
| 06 | Binary Whisper | Medium | 100 | `brainstorm{binary_speaks_truth}` |
| 07 | Hex Maze | Medium | 100 | `brainstorm{hex_is_beautiful}` |
| 08 | Morse Transmission | Medium | 100 | `brainstorm{dots_and_dashes}` |
| 09 | Local Memory | Medium | 125 | `brainstorm{storage_never_forgets}` |
| 10 | The Final Cipher | Hard | 200 | `brainstorm{nexus_defeated_at_last}` |

**Total XP possible: 950**

Full walkthroughs → `solutions.html`

---

## 🎖 XP Ranks

| XP | Rank |
|----|------|
| 0 | Script Kiddie |
| 100 | Explorer |
| 250 | Code Breaker |
| 500 | Cipher Hunter |
| 800 | Digital Ghost |
| 1200 | Shadow Operator |
| 1700 | Elite Hacker |
| 2300 | Cyber Ninja |
| 3000 | AI Whisperer |
| 4000 | BrainStorm Legend |

---

## 🏆 Achievements

| Achievement | How to Unlock |
|-------------|---------------|
| First Blood 🩸 | Solve your first challenge |
| Hat Trick 🎩 | Solve 3 challenges |
| Halfway There ⚡ | Solve 5 challenges |
| Completionist 🏆 | Solve all 10 challenges |
| Speed Runner 💨 | Solve a challenge in under 60s |
| Console Explorer 🖥 | Open the developer console |
| Night Owl 🦉 | Play between midnight and 4am |
| XP Grinder 💎 | Earn 500 XP |
| Power User 🔥 | Earn 1000 XP |
| Terminal Wizard 🧙 | Use the terminal 10 times |

---

## 🖥 Terminal Commands

Type `help` in the terminal on the landing page. Highlights:

```
ls / pwd / whoami / cat <file> / tree / echo / history
ifconfig / nmap / netstat / ping / traceroute
base64 decode <str> / rot13 <str> / hex <str> / binary <str>
ps / top / df / env / uname
mission / status / hint / about / matrix / clear
```

Easter eggs: `sudo make me coffee`, `sudo rm reality`, `hack planet`, `access nexus`

---

## 🔧 Customization

- **Colors** — edit CSS variables in `css/style.css` (`:root` block)
- **Matrix speed** — change `setInterval(draw, 50)` in `js/matrix.js`
- **Ranks** — edit the `RANKS` array in `js/app.js`
- **Add a challenge** — copy any challenge HTML, update `CHALLENGE_ID`, `CORRECT_FLAG`, `XP_REWARD`, add metadata to `CHALLENGES` array in `js/app.js`

---

## 📝 Notes

- All progress is saved in `localStorage` — clearing browser data resets progress
- No data is sent anywhere — 100% client-side
- Educational purposes only — no real exploitation involved
- Browser compatibility: Chrome, Firefox, Edge, Safari (modern versions)
