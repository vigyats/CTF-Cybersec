// app.js — Core: storage, XP, achievements, cursor, toast, loading

// ===== STORAGE =====
const Store = {
  get: (k, def = null) => { try { const v = localStorage.getItem('bs_' + k); return v ? JSON.parse(v) : def; } catch { return def; } },
  set: (k, v) => localStorage.setItem('bs_' + k, JSON.stringify(v)),
  defaults() {
    if (!this.get('init')) {
      this.set('xp', 0);
      this.set('solved', []);
      this.set('achievements', []);
      this.set('username', 'Hacker');
      this.set('mute', false);
      this.set('startTime', Date.now());
      this.set('init', true);
    }
  }
};

// ===== XP & RANKS =====
const RANKS = [
  { title: 'Script Kiddie', min: 0 },
  { title: 'Explorer', min: 100 },
  { title: 'Code Breaker', min: 250 },
  { title: 'Cipher Hunter', min: 500 },
  { title: 'Digital Ghost', min: 800 },
  { title: 'Shadow Operator', min: 1200 },
  { title: 'Elite Hacker', min: 1700 },
  { title: 'Cyber Ninja', min: 2300 },
  { title: 'AI Whisperer', min: 3000 },
  { title: 'BrainStorm Legend', min: 4000 },
];

function getRank(xp) {
  let rank = RANKS[0];
  for (const r of RANKS) { if (xp >= r.min) rank = r; }
  return rank;
}

function addXP(amount) {
  const prev = Store.get('xp', 0);
  const next = prev + amount;
  Store.set('xp', next);
  const prevRank = getRank(prev);
  const nextRank = getRank(next);
  if (prevRank.title !== nextRank.title) {
    toast(`🎖 RANK UP: ${nextRank.title}`, 'achievement');
    Sound.play('levelup');
  }
  return next;
}

// ===== CHALLENGES META =====
const CHALLENGES = [
  { id: 1, title: 'Ghost in the Source', diff: 'easy', xp: 50, flag: 'brainstorm{ghost_in_the_source}', desc: 'Secrets hide in plain sight. Inspect the page.' },
  { id: 2, title: 'Console Knows All', diff: 'easy', xp: 50, flag: 'brainstorm{console_knows_all}', desc: 'Open the developer console. Something is waiting.' },
  { id: 3, title: 'Follow the White Rabbit', diff: 'easy', xp: 75, flag: 'brainstorm{follow_the_white_rabbit}', desc: 'Encoded messages are everywhere. Decode the Base64.' },
  { id: 4, title: 'Invisible Ink', diff: 'easy', xp: 75, flag: 'brainstorm{invisible_ink_revealed}', desc: 'Some text is hidden with CSS. Can you reveal it?' },
  { id: 5, title: 'Caesar\'s Secret', diff: 'easy', xp: 75, flag: 'brainstorm{caesar_never_dies}', desc: 'ROT13 was used by Roman generals. Decode the message.' },
  { id: 6, title: 'Binary Whisper', diff: 'medium', xp: 100, flag: 'brainstorm{binary_speaks_truth}', desc: 'Machines speak in 1s and 0s. Translate the binary.' },
  { id: 7, title: 'Hex Maze', diff: 'medium', xp: 100, flag: 'brainstorm{hex_is_beautiful}', desc: 'Hexadecimal hides the flag. Convert and conquer.' },
  { id: 8, title: 'Morse Transmission', diff: 'medium', xp: 100, flag: 'brainstorm{dots_and_dashes}', desc: 'An old transmission was intercepted. Decode the Morse.' },
  { id: 9, title: 'Local Memory', diff: 'medium', xp: 125, flag: 'brainstorm{storage_never_forgets}', desc: 'The browser remembers everything. Check localStorage.' },
  { id: 10, title: 'The Final Cipher', diff: 'hard', xp: 200, flag: 'brainstorm{nexus_defeated_at_last}', desc: 'NEXUS left a multi-layered cipher. Crack all layers.' },
];

// ===== ACHIEVEMENTS =====
const ACHIEVEMENTS = [
  { id: 'first_blood', name: 'First Blood', icon: '🩸', desc: 'Solve your first challenge' },
  { id: 'trio', name: 'Hat Trick', icon: '🎩', desc: 'Solve 3 challenges' },
  { id: 'halfway', name: 'Halfway There', icon: '⚡', desc: 'Solve 5 challenges' },
  { id: 'completionist', name: 'Completionist', icon: '🏆', desc: 'Solve all 10 challenges' },
  { id: 'speed_run', name: 'Speed Runner', icon: '💨', desc: 'Solve a challenge in under 60s' },
  { id: 'console_explorer', name: 'Console Explorer', icon: '🖥', desc: 'Open the developer console' },
  { id: 'night_owl', name: 'Night Owl', icon: '🦉', desc: 'Play between midnight and 4am' },
  { id: 'xp500', name: 'XP Grinder', icon: '💎', desc: 'Earn 500 XP' },
  { id: 'xp1000', name: 'Power User', icon: '🔥', desc: 'Earn 1000 XP' },
  { id: 'terminal_wizard', name: 'Terminal Wizard', icon: '🧙', desc: 'Use the terminal 10 times' },
];

function checkAchievements() {
  const solved = Store.get('solved', []);
  const xp = Store.get('xp', 0);
  const unlocked = Store.get('achievements', []);
  const grant = (id) => {
    if (!unlocked.includes(id)) {
      unlocked.push(id);
      Store.set('achievements', unlocked);
      const ach = ACHIEVEMENTS.find(a => a.id === id);
      if (ach) { toast(`${ach.icon} Achievement: ${ach.name}`, 'achievement'); Sound.play('achievement'); }
    }
  };
  if (solved.length >= 1) grant('first_blood');
  if (solved.length >= 3) grant('trio');
  if (solved.length >= 5) grant('halfway');
  if (solved.length >= 10) grant('completionist');
  if (xp >= 500) grant('xp500');
  if (xp >= 1000) grant('xp1000');
  const h = new Date().getHours();
  if (h >= 0 && h < 4) grant('night_owl');
}

// ===== SOUND =====
const Sound = {
  ctx: null,
  muted: false,
  init() { this.muted = Store.get('mute', false); },
  getCtx() {
    if (!this.ctx) this.ctx = new (window.AudioContext || window.webkitAudioContext)();
    return this.ctx;
  },
  play(type) {
    if (this.muted) return;
    try {
      const ctx = this.getCtx();
      const o = ctx.createOscillator();
      const g = ctx.createGain();
      o.connect(g); g.connect(ctx.destination);
      const configs = {
        click:   { freq: 800,  dur: 0.05, wave: 'square',   vol: 0.1 },
        success: { freq: 523,  dur: 0.3,  wave: 'sine',     vol: 0.2 },
        error:   { freq: 150,  dur: 0.2,  wave: 'sawtooth', vol: 0.15 },
        achievement: { freq: 659, dur: 0.4, wave: 'sine',   vol: 0.2 },
        levelup: { freq: 784,  dur: 0.5,  wave: 'sine',     vol: 0.2 },
        type:    { freq: 600,  dur: 0.03, wave: 'square',   vol: 0.05 },
      };
      const c = configs[type] || configs.click;
      o.type = c.wave;
      o.frequency.setValueAtTime(c.freq, ctx.currentTime);
      if (type === 'success') o.frequency.linearRampToValueAtTime(c.freq * 1.5, ctx.currentTime + c.dur);
      if (type === 'levelup') o.frequency.linearRampToValueAtTime(c.freq * 2, ctx.currentTime + c.dur);
      g.gain.setValueAtTime(c.vol, ctx.currentTime);
      g.gain.exponentialRampToValueAtTime(0.001, ctx.currentTime + c.dur);
      o.start(); o.stop(ctx.currentTime + c.dur);
    } catch {}
  }
};

// ===== TOAST =====
function toast(msg, type = 'info') {
  let container = document.getElementById('toast-container');
  if (!container) {
    container = document.createElement('div');
    container.id = 'toast-container';
    document.body.appendChild(container);
  }
  const t = document.createElement('div');
  t.className = `toast ${type === 'error' ? 'error' : type === 'achievement' ? 'achievement' : ''}`;
  t.textContent = msg;
  container.appendChild(t);
  setTimeout(() => t.remove(), 3200);
}

// ===== CURSOR =====
function initCursor() {
  const el = document.getElementById('cursor');
  if (!el) return;
  document.addEventListener('mousemove', e => {
    el.style.left = e.clientX + 'px';
    el.style.top = e.clientY + 'px';
  });
  document.addEventListener('mousedown', () => { el.classList.add('click'); Sound.play('click'); });
  document.addEventListener('mouseup', () => el.classList.remove('click'));
}

// ===== LOADING SCREEN =====
function initLoading(cb) {
  if (window._loadingHandled) { cb && cb(); return; }
  const screen = document.getElementById('loading-screen');
  if (!screen) { cb && cb(); return; }
  const bar = screen.querySelector('.loading-bar');
  const txt = screen.querySelector('.loading-text');
  if (!bar) { cb && cb(); return; }
  const msgs = ['INITIALIZING...', 'LOADING MODULES...', 'CONNECTING TO NEXUS...', 'READY'];
  let pct = 0;
  const iv = setInterval(() => {
    pct += Math.random() * 15 + 5;
    if (pct >= 100) { pct = 100; clearInterval(iv); }
    bar.style.width = pct + '%';
    txt.textContent = msgs[Math.floor(pct / 26)] || msgs[3];
    if (pct >= 100) setTimeout(() => { screen.classList.add('hidden'); cb && cb(); }, 400);
  }, 80);
}

// ===== TYPING ANIMATION =====
function typeText(el, text, speed = 40, cb) {
  el.textContent = '';
  let i = 0;
  const iv = setInterval(() => {
    el.textContent += text[i++];
    if (i >= text.length) { clearInterval(iv); cb && cb(); }
  }, speed);
}

// ===== INIT =====
document.addEventListener('DOMContentLoaded', () => {
  Store.defaults();
  Sound.init();
  initCursor();
  initLoading();

  // hamburger nav (mobile)
  const ham = document.getElementById('nav-hamburger');
  const navLinks = document.getElementById('nav-links');
  if (ham && navLinks) {
    ham.addEventListener('click', () => {
      ham.classList.toggle('open');
      navLinks.classList.toggle('open');
    });
    navLinks.querySelectorAll('a').forEach(a => {
      a.addEventListener('click', () => {
        ham.classList.remove('open');
        navLinks.classList.remove('open');
      });
    });
  }

  // Console easter egg
  console.log('%c BRAINSTORM CTF ', 'background:#00ff41;color:#000;font-size:20px;font-weight:bold;padding:8px 16px;');
  console.log('%c Welcome, hacker. The flag is NOT here... or is it?', 'color:#00ff41;font-size:12px;');
  console.log('%c brainstorm{console_knows_all}', 'color:#00ffff;font-size:14px;font-weight:bold;');
  Store.get('achievements', []).includes('console_explorer') || (() => {
    const obs = new MutationObserver(() => {});
    // Grant on devtools open heuristic
  })();
});
