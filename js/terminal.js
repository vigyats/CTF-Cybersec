// terminal.js — Fake terminal emulator

const Terminal = (() => {
  let history = [], histIdx = -1, cmdCount = 0;

  const FILES = {
    'readme.txt':    'Welcome to HuntDown CTF.\nRecover all 10 Memory Shards to defeat NEXUS.\nGood luck, hacker.',
    '.hidden_flag':  '<span style="color:var(--cyan)">Nice try. The real flags are inside the challenges.</span>',
    'system.log':    '[2077-01-01 00:00:01] NEXUS boot sequence initiated\n[2077-01-01 00:00:03] Memory fragmentation detected\n[2077-01-01 00:00:07] 10 shards scattered across the network\n[2077-01-01 00:00:09] WARNING: Unauthorized access detected\n[2077-01-01 00:00:11] ERROR: Core integrity compromised',
    'nexus_core.enc':'U1lTVEVNIENPTVBST01JU0VE  ← (Base64)',
    'passwd':        '<span class="err">Permission denied. Nice try though.</span>',
    '.bash_history':  'ls -la\ncat system.log\nssh nexus@192.168.0.1\nnmap -sV 10.0.0.0/24\nwhoami\nsudo su\nexit',
    'network.cfg':   'INTERFACE=eth0\nIP=10.13.37.1\nGATEWAY=10.13.37.254\nDNS=8.8.8.8\nSTATUS=COMPROMISED',
    'flag.txt':      '<span style="color:var(--yellow)">The flag is NOT here. Solve the challenges.</span>',
  };

  const PROCESSES = [
    'nexus_daemon     1337  99.9  12.4  /usr/bin/nexus --silent',
    'memory_frag      1338   0.1   0.2  /usr/sbin/scatter --shards=10',
    'shard_guard      1339   0.0   0.1  /usr/bin/guard --encrypt',
    'huntdown_ctf     1340   0.2   0.8  /var/www/huntdown/server.js',
    'bash             1341   0.0   0.1  -bash',
  ];

  const responses = {
    help: () =>
`<span class="info">╔══════════════════════════════════════╗
║     HUNTDOWN TERMINAL  v2.0          ║
╚══════════════════════════════════════╝</span>
<span style="color:var(--green)">SYSTEM</span>
  help          — show this menu
  clear         — clear terminal
  history       — command history
  exit          — close session (jk)

<span style="color:var(--green)">FILESYSTEM</span>
  ls  [path]    — list directory
  pwd           — working directory
  cat [file]    — read file
  tree          — directory tree
  find [name]   — search for file
  mkdir [name]  — make directory (fake)
  rm [file]     — remove file (fake)

<span style="color:var(--green)">NETWORK</span>
  ifconfig      — network interfaces
  ping [host]   — ping a host
  nmap          — port scanner
  netstat       — active connections
  traceroute    — trace route
  curl [url]    — fetch URL

<span style="color:var(--green)">SYSTEM INFO</span>
  whoami        — current user
  uname         — system info
  ps            — running processes
  top           — process monitor
  uptime        — system uptime
  df            — disk usage
  env           — environment vars

<span style="color:var(--green)">TOOLS</span>
  echo [text]   — print text
  base64 [txt]  — encode to base64
  decode [txt]  — decode base64
  rot13 [txt]   — ROT13 encode/decode
  hex [txt]     — text to hex
  binary [txt]  — text to binary
  hash [txt]    — fake MD5 hash

<span style="color:var(--green)">MISSION</span>
  mission       — current mission
  status        — your progress
  shards        — shard locations
  hint          — get a hint
  about         — about HuntDown CTF

<span style="color:var(--yellow)">Try: sudo, hack, matrix, access nexus...</span>`,

    ls:       () => `<span style="color:var(--cyan)">drwxr-xr-x</span>  memory_shards/   <span style="color:var(--text-dim)">4096</span>
<span style="color:var(--cyan)">drwxr-xr-x</span>  challenges/      <span style="color:var(--text-dim)">4096</span>
<span style="color:var(--green)">-rw-r--r--</span>  README.txt       <span style="color:var(--text-dim)">1.2K</span>
<span style="color:var(--green)">-rw-r--r--</span>  system.log       <span style="color:var(--text-dim)">8.4K</span>
<span style="color:var(--green)">-rw-r--r--</span>  network.cfg      <span style="color:var(--text-dim)">256B</span>
<span style="color:var(--red)">-rw-------</span>  nexus_core.enc   <span style="color:var(--text-dim)">???</span>
<span style="color:var(--text-dim)">-rw-------</span>  .hidden_flag     <span style="color:var(--text-dim)">hidden</span>
<span style="color:var(--text-dim)">-rw-------</span>  .bash_history    <span style="color:var(--text-dim)">512B</span>`,

    pwd:      () => `/home/hacker/huntdown`,
    whoami:   () => `<span style="color:var(--green)">${Store.get('username','hacker')}</span> <span style="color:var(--text-dim)">[uid=1337 gid=1337 groups=hackers,sudo]</span>\nRank: <span style="color:var(--cyan)">${getRank(Store.get('xp',0)).title}</span>`,
    uname:    () => `Linux nexus-core 5.15.0-NEXUS #1 SMP PREEMPT x86_64 GNU/Linux`,
    uptime:   () => {
      const h = Math.floor((Date.now() - Store.get('startTime', Date.now())) / 3600000);
      return `up ${h}h, 1 user, load average: 13.37, 13.37, 13.37`;
    },
    df:       () => `Filesystem       Size  Used  Avail Use%  Mounted on
/dev/nexus0      100G   99G   1.0G  99%   /
/dev/shards       10G    9G   1.0G  90%   /memory_shards
tmpfs            512M  256M   256M  50%   /tmp`,
    env:      () => `USER=hacker\nHOME=/home/hacker\nSHELL=/bin/bash\nTERM=xterm-256color\nNEXUS_KEY=<span style="color:var(--red)">[REDACTED]</span>\nCTF_MODE=active\nSHARDS_REMAINING=${10 - Store.get('solved',[]).length}`,
    ps:       () => `<span style="color:var(--text-dim)">PID   CPU%  MEM%  COMMAND</span>\n` + PROCESSES.join('\n'),
    top:      () => `<span style="color:var(--cyan)">top - HuntDown Process Monitor</span>\n<span style="color:var(--text-dim)">Tasks: 5 total, 1 running, 4 sleeping</span>\n<span style="color:var(--text-dim)">%Cpu: 99.9 us, 0.1 sy</span>\n\n` + PROCESSES.map((p,i) => `<span style="${i===0?'color:var(--red)':''}">${p}</span>`).join('\n'),

    ifconfig: () => `eth0: flags=4163<UP,BROADCAST,RUNNING,MULTICAST>
      inet 10.13.37.1  netmask 255.255.255.0
      ether de:ad:be:ef:13:37
      RX packets 1337  bytes 1337000
      TX packets 666   bytes 666000

lo:   flags=73<UP,LOOPBACK,RUNNING>
      inet 127.0.0.1  netmask 255.0.0.0`,

    netstat:  () => `<span style="color:var(--text-dim)">Proto  Local Address        Foreign Address      State</span>
tcp    10.13.37.1:443       nexus.core:1337      ESTABLISHED
tcp    10.13.37.1:80        0.0.0.0:*            LISTEN
tcp    127.0.0.1:31337      0.0.0.0:*            LISTEN
<span style="color:var(--red)">tcp    10.13.37.1:4444      unknown:6666         ESTABLISHED ← suspicious</span>`,

    nmap:     () => `Starting Nmap scan on nexus.core...\n<span style="color:var(--text-dim)">PORT     STATE  SERVICE</span>\n22/tcp   open   ssh\n80/tcp   open   http\n443/tcp  open   https\n1337/tcp open   <span style="color:var(--red)">nexus-daemon</span>\n31337/tcp open  <span style="color:var(--yellow)">elite-backdoor</span>\n\nNmap done: 1 IP address scanned`,

    traceroute: () => `traceroute to nexus.core (10.13.37.1)\n 1  gateway (10.0.0.1)       1.2ms\n 2  isp-node (172.16.0.1)    8.4ms\n 3  * * *\n 4  dark-net (???.???.???)   ???ms\n 5  nexus.core (10.13.37.1)  13.37ms`,

    tree:     () => `huntdown/\n├── challenges/\n│   ├── 01_ghost_source.html\n│   ├── 02_console.html\n│   ├── 03_base64.html\n│   ├── 04_invisible.html\n│   ├── 05_rot13.html\n│   ├── 06_binary.html\n│   ├── 07_hex.html\n│   ├── 08_morse.html\n│   ├── 09_localstorage.html\n│   └── 10_final_boss.html\n├── memory_shards/\n│   ├── shard_001.dat  ${Store.get('solved',[]).includes(1)?'<span style="color:var(--green)">✓ RECOVERED</span>':'<span style="color:var(--red)">✗ MISSING</span>'}\n│   └── ...\n└── nexus_core.enc`,

    history:  () => history.slice(-15).map((c,i) => `  <span style="color:var(--text-dim)">${String(i+1).padStart(3)}</span>  ${c}`).join('\n') || '  <span style="color:var(--text-dim)">(empty)</span>',

    mission:  () => `<span class="info">╔═══════════════════════════════╗
║       ACTIVE MISSION          ║
╚═══════════════════════════════╝</span>
Objective: Defeat NEXUS by recovering all 10 Memory Shards
Progress:  <span style="color:var(--green)">${Store.get('solved',[]).length}/10</span> shards recovered
XP:        <span style="color:var(--cyan)">${Store.get('xp',0)}</span>
Status:    <span style="color:var(--red)">NEXUS ACTIVE</span>`,

    shards:   () => {
      const solved = Store.get('solved',[]);
      return CHALLENGES.map(c =>
        `  Shard #${String(c.id).padStart(2,'0')} — ${c.title.padEnd(28)} ${solved.includes(c.id) ? '<span style="color:var(--green)">✓ RECOVERED</span>' : '<span style="color:var(--red)">✗ MISSING</span>'}`
      ).join('\n');
    },

    status:   () => {
      const s = Store.get('solved',[]);
      const xp = Store.get('xp',0);
      return `XP: <span style="color:var(--green)">${xp}</span>  |  Solved: <span style="color:var(--cyan)">${s.length}/10</span>  |  Rank: <span style="color:var(--pink)">${getRank(xp).title}</span>`;
    },

    hint:     () => `<span style="color:var(--yellow)">HINT: Each challenge hides its flag differently.
  — Check HTML source (Ctrl+U)
  — Open the browser console (F12)
  — Inspect elements and CSS
  — Check localStorage in DevTools → Application
  — Decode Base64, ROT13, Binary, Hex, Morse</span>`,

    about:    () => `HuntDown CTF v2.0\nAn educational hacking challenge platform.\nBuilt with pure HTML · CSS · JavaScript.\nNo real systems. No real exploitation.\n<span style="color:var(--cyan)">github: huntdown-ctf  |  author: matrix</span>`,

    clear:    () => '__clear__',
    exit:     () => `<span style="color:var(--yellow)">There is no escape. You are already inside.</span>`,

    // ── TOOLS ──
    base64: (args) => {
      if (!args) return '<span class="err">Usage: base64 [text]</span>';
      return `→ <span style="color:var(--cyan)">${btoa(args)}</span>`;
    },
    decode: (args) => {
      if (!args) return '<span class="err">Usage: decode [base64text]</span>';
      try { return `→ <span style="color:var(--green)">${atob(args)}</span>`; }
      catch { return '<span class="err">Invalid Base64 string</span>'; }
    },
    rot13: (args) => {
      if (!args) return '<span class="err">Usage: rot13 [text]</span>';
      const r = args.replace(/[a-zA-Z]/g, c => {
        const b = c <= 'Z' ? 65 : 97;
        return String.fromCharCode(((c.charCodeAt(0)-b+13)%26)+b);
      });
      return `→ <span style="color:var(--green)">${r}</span>`;
    },
    hex: (args) => {
      if (!args) return '<span class="err">Usage: hex [text]</span>';
      return `→ <span style="color:var(--pink)">${[...args].map(c=>c.charCodeAt(0).toString(16).padStart(2,'0')).join(' ')}</span>`;
    },
    binary: (args) => {
      if (!args) return '<span class="err">Usage: binary [text]</span>';
      return `→ <span style="color:var(--green)">${[...args].map(c=>c.charCodeAt(0).toString(2).padStart(8,'0')).join(' ')}</span>`;
    },
    hash: (args) => {
      if (!args) return '<span class="err">Usage: hash [text]</span>';
      // fake deterministic hash
      let h = 0;
      for (let i = 0; i < args.length; i++) h = (Math.imul(31,h) + args.charCodeAt(i)) | 0;
      const fake = Math.abs(h).toString(16).padStart(8,'0').repeat(4).slice(0,32);
      return `MD5("${args}") → <span style="color:var(--cyan)">${fake}</span>  <span style="color:var(--text-dim)">(simulated)</span>`;
    },

    // ── NETWORK TOOLS ──
    ping: (args) => {
      const host = args || 'nexus.core';
      return `PING ${host}: 56 bytes of data\n64 bytes from ${host}: icmp_seq=1 ttl=64 time=13.37 ms\n64 bytes from ${host}: icmp_seq=2 ttl=64 time=13.37 ms\n64 bytes from ${host}: icmp_seq=3 ttl=64 time=13.37 ms\n--- ${host} ping statistics ---\n3 packets transmitted, 3 received, 0% packet loss`;
    },
    curl: (args) => {
      if (!args) return '<span class="err">Usage: curl [url]</span>';
      return `<span style="color:var(--text-dim)">Connecting to ${args}...</span>\n<span class="err">curl: (7) Failed to connect: This is a sandboxed terminal.</span>`;
    },
    find: (args) => {
      if (!args) return '<span class="err">Usage: find [filename]</span>';
      const all = Object.keys(FILES);
      const matches = all.filter(f => f.includes(args.toLowerCase()));
      return matches.length ? matches.map(f => `./${f}`).join('\n') : `<span class="err">find: no matches for '${args}'</span>`;
    },
    mkdir: (args) => args ? `mkdir: created directory '${args}'  <span style="color:var(--text-dim)">(simulated)</span>` : '<span class="err">Usage: mkdir [name]</span>',
    rm:    (args) => {
      if (!args) return '<span class="err">Usage: rm [file]</span>';
      if (args === '-rf /' || args === '-rf/*') return `<span class="err">rm: nice try. Permission denied.</span>\n<span style="color:var(--yellow)">You almost deleted the universe.</span>`;
      return `rm: removed '${args}'  <span style="color:var(--text-dim)">(simulated)</span>`;
    },

    // ── EASTER EGGS ──
    matrix:        () => { document.getElementById('matrix-canvas').style.opacity='0.65'; return `<span class="info">Wake up, Neo... The Matrix has you.</span>`; },
    'sudo su':     () => `<span class="err">[sudo] password for hacker: </span>\n<span style="color:var(--yellow)">Sorry, try again.\nSorry, try again.\nSorry, try again.\nsudo: 3 incorrect password attempts</span>`,
    'sudo make me coffee': () => `<span style="color:var(--yellow)">☕ Brewing... Done.\nHere's your coffee, hacker. Now get back to work.</span>`,
    'sudo rm reality':     () => `<span class="err">rm: cannot remove 'reality': Operation not permitted\n</span><span style="color:var(--yellow)">Reality is protected by root. Nice try.</span>`,
    'sudo rm -rf /':       () => `<span class="err">rm: it is dangerous to operate recursively on '/'\nrm: use --no-preserve-root to override this failsafe\n</span><span style="color:var(--yellow)">We saved you from yourself.</span>`,
    'hack planet':         () => `<span class="info">HACK THE PLANET! 🌍\n...just not real ones. This is educational.</span>`,
    'access nexus':        () => `<span class="err">ACCESS DENIED\n</span><span style="color:var(--yellow)">Solve all 10 challenges to confront NEXUS.\nProgress: ${Store.get('solved',[]).length}/10</span>`,
    'ls -la':              () => responses.ls() + '\n<span style="color:var(--text-dim)">total 42</span>',
    'ls -a':               () => responses.ls(),
    'cd ..':               () => `<span style="color:var(--text-dim)">bash: cd: ..: Permission denied. You are already at the root of the simulation.</span>`,
    'cd /':                () => `<span style="color:var(--text-dim)">There is no root. Only the void.</span>`,
    'ssh nexus':           () => `<span class="err">ssh: connect to host nexus.core port 22: Connection refused\n</span><span style="color:var(--yellow)">NEXUS doesn't accept SSH. Solve the challenges instead.</span>`,
    'vim':                 () => `<span style="color:var(--text-dim)">Entering vim... just kidding. Type :q! to escape (you can't).</span>`,
    ':q!':                 () => `<span style="color:var(--text-dim)">You escaped vim. You are a true hacker.</span>`,
    'nano':                () => `<span style="color:var(--text-dim)">nano: command not found. Real hackers use vim.</span>`,
    'python':              () => `Python 3.13.37 (HuntDown build)\n>>> <span style="color:var(--text-dim)">(This is a fake Python. Try: python -c "print('hello')")</span>`,
    'python3':             () => responses['python'](),
    date:                  () => new Date().toString(),
    'fortune':             () => {
      const f = [
        '"The quieter you become, the more you are able to hear." — Kali Linux',
        '"Hack the planet." — Hackers (1995)',
        '"There is no patch for human stupidity." — Kevin Mitnick',
        '"The best way to predict the future is to invent it." — Alan Kay',
        '"In cyberspace, the 1st Amendment is a local ordinance." — John Perry Barlow',
      ];
      return `<span style="color:var(--yellow)">${f[Math.floor(Math.random()*f.length)]}</span>`;
    },
    'sl':                  () => `<span style="color:var(--yellow)">🚂 choo choo — you meant ls, didn't you?</span>`,
    'yes':                 () => `<span style="color:var(--text-dim)">y y y y y y y y y y y y y y y y y y y y y y y y y y y y y y\n(use clear to stop)</span>`,
    'banner':              () => `<span style="color:var(--green);font-size:0.65rem">██╗  ██╗██╗   ██╗███╗   ██╗████████╗██████╗  ██████╗ ██╗    ██╗███╗   ██╗
██║  ██║██║   ██║████╗  ██║╚══██╔══╝██╔══██╗██╔═══██╗██║    ██║████╗  ██║
███████║██║   ██║██╔██╗ ██║   ██║   ██║  ██║██║   ██║██║ █╗ ██║██╔██╗ ██║
██╔══██║██║   ██║██║╚██╗██║   ██║   ██║  ██║██║   ██║██║███╗██║██║╚██╗██║
██║  ██║╚██████╔╝██║ ╚████║   ██║   ██████╔╝╚██████╔╝╚███╔███╔╝██║ ╚████║
╚═╝  ╚═╝ ╚═════╝ ╚═╝  ╚═══╝   ╚═╝   ╚═════╝  ╚═════╝  ╚══╝╚══╝ ╚═╝  ╚═══╝</span>`,
  };

  function process(raw) {
    cmdCount++;
    if (cmdCount >= 10) {
      const u = Store.get('achievements',[]);
      if (!u.includes('terminal_wizard')) {
        u.push('terminal_wizard'); Store.set('achievements',u);
        toast('🧙 Achievement: Terminal Wizard','achievement');
      }
    }

    const trimmed = raw.trim();
    const lower   = trimmed.toLowerCase();
    if (!lower) return '';

    history.push(trimmed);
    histIdx = history.length;

    // cat
    if (lower.startsWith('cat ')) {
      const f = lower.slice(4).trim();
      return FILES[f] || `<span class="err">cat: ${f}: No such file or directory</span>`;
    }
    // echo
    if (lower.startsWith('echo ')) return trimmed.slice(5);
    // ping
    if (lower.startsWith('ping ')) return responses.ping(trimmed.slice(5));
    // curl
    if (lower.startsWith('curl ')) return responses.curl(trimmed.slice(5));
    // find
    if (lower.startsWith('find ')) return responses.find(trimmed.slice(5));
    // mkdir
    if (lower.startsWith('mkdir ')) return responses.mkdir(trimmed.slice(6));
    // rm
    if (lower.startsWith('rm ')) return responses.rm(trimmed.slice(3));
    // base64
    if (lower.startsWith('base64 ')) return responses.base64(trimmed.slice(7));
    // decode
    if (lower.startsWith('decode ')) return responses.decode(trimmed.slice(7));
    // rot13
    if (lower.startsWith('rot13 ')) return responses.rot13(trimmed.slice(6));
    // hex
    if (lower.startsWith('hex ')) return responses.hex(trimmed.slice(4));
    // binary
    if (lower.startsWith('binary ')) return responses.binary(trimmed.slice(7));
    // hash
    if (lower.startsWith('hash ')) return responses.hash(trimmed.slice(5));
    // python -c
    if (lower.startsWith('python') && lower.includes('-c')) {
      const m = trimmed.match(/-c\s+["'](.+)["']/);
      return m ? `<span style="color:var(--green)">${m[1].replace('print(','').replace(')','').replace(/['"]/g,'')}</span>  <span style="color:var(--text-dim)">(simulated)</span>` : responses['python']();
    }

    const fn = responses[lower];
    if (fn !== undefined) return typeof fn === 'function' ? fn() : fn;

    return `<span class="err">bash: ${trimmed}: command not found</span>  <span style="color:var(--text-dim)">— type 'help'</span>`;
  }

  function init(containerId) {
    const wrap = document.getElementById(containerId);
    if (!wrap) return;
    const output = wrap.querySelector('.terminal-output');
    const input  = wrap.querySelector('.terminal-input');
    if (!input || !output) return;

    function addLine(html, cls = '') {
      const d = document.createElement('div');
      d.className = 'line' + (cls ? ' ' + cls : '');
      d.innerHTML = html;
      output.appendChild(d);
      output.scrollTop = output.scrollHeight;
    }

    // Boot greeting
    addLine('<span style="color:var(--green)">HuntDown CTF Terminal v2.0</span>  <span style="color:var(--text-dim)">— type <span style="color:var(--green)">help</span> for commands</span>');
    addLine('<span style="color:var(--text-dim)">Connected to nexus@huntdown. Proceed carefully.</span>');

    input.addEventListener('keydown', e => {
      if (e.key === 'Enter') {
        const cmd = input.value;
        if (!cmd.trim()) return;
        addLine(`<span style="color:var(--green)">$</span> ${cmd}`, 'cmd');
        Sound.play('type');
        const result = process(cmd);
        if (result === '__clear__') output.innerHTML = '';
        else if (result) addLine(result);
        input.value = '';
        histIdx = history.length;
      }
      if (e.key === 'ArrowUp')   { if (histIdx > 0) { histIdx--; input.value = history[histIdx]||''; } e.preventDefault(); }
      if (e.key === 'ArrowDown') { histIdx < history.length-1 ? (histIdx++, input.value = history[histIdx]||'') : (histIdx = history.length, input.value = ''); e.preventDefault(); }
      // Tab autocomplete
      if (e.key === 'Tab') {
        e.preventDefault();
        const partial = input.value.toLowerCase();
        const all = [...Object.keys(responses), 'cat','echo','ping','curl','find','mkdir','rm','base64','decode','rot13','hex','binary','hash'];
        const match = all.find(c => c.startsWith(partial) && c !== partial);
        if (match) input.value = match;
      }
    });
  }

  return { init, process };
})();
