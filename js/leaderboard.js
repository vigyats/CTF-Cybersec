// leaderboard.js — Simulated leaderboard using localStorage

const Leaderboard = (() => {
  const FAKE_PLAYERS = [
    { name: 'n3xus_h4ck3r', xp: 3850, solved: 10, rank: 'AI Whisperer' },
    { name: 'ghost_0x1337', xp: 3200, solved: 10, rank: 'AI Whisperer' },
    { name: 'cipher_queen', xp: 2750, solved: 9, rank: 'Cyber Ninja' },
    { name: 'b1n4ry_wolf', xp: 2100, solved: 8, rank: 'Elite Hacker' },
    { name: 'shadow_byte', xp: 1650, solved: 7, rank: 'Shadow Operator' },
    { name: 'r3d_t3am_x', xp: 1300, solved: 6, rank: 'Shadow Operator' },
    { name: 'dark_packet', xp: 950, solved: 5, rank: 'Digital Ghost' },
    { name: 'null_ptr_ex', xp: 700, solved: 4, rank: 'Cipher Hunter' },
    { name: 'xor_master', xp: 400, solved: 3, rank: 'Code Breaker' },
    { name: 'newbie_h4x', xp: 150, solved: 2, rank: 'Explorer' },
  ];

  function getAll() {
    const user = {
      name: Store.get('username', 'You'),
      xp: Store.get('xp', 0),
      solved: Store.get('solved', []).length,
      rank: getRank(Store.get('xp', 0)).title,
      isUser: true,
    };
    const all = [...FAKE_PLAYERS, user];
    all.sort((a, b) => b.xp - a.xp);
    return all;
  }

  function render(tableId) {
    const tbody = document.querySelector(`#${tableId} tbody`);
    if (!tbody) return;
    const players = getAll();
    tbody.innerHTML = '';
    players.forEach((p, i) => {
      const rankClass = i === 0 ? 'gold' : i === 1 ? 'silver' : i === 2 ? 'bronze' : '';
      const tr = document.createElement('tr');
      if (p.isUser) tr.style.background = 'rgba(0,255,65,0.06)';
      tr.innerHTML = `
        <td><span class="lb-rank ${rankClass}">#${i + 1}</span></td>
        <td style="color:${p.isUser ? 'var(--green)' : 'var(--text)'}">
          ${p.isUser ? '▶ ' : ''}${p.name}
        </td>
        <td><span class="xp-badge">${p.xp} XP</span></td>
        <td style="color:var(--text-dim)">${p.solved}/10</td>
        <td style="color:var(--cyan);font-size:0.75rem">${p.rank}</td>
      `;
      tbody.appendChild(tr);
    });
  }

  return { render, getAll };
})();
