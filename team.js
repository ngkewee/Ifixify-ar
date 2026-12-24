// I.Fixify team list for "Find a handyman". Add one entry per handyman; the section shows itself once there is one.
// traits: weekend, licensed, mandarin, malay, tamil, seniors
// Example: { name: 'Ahmad', photo: 'assets/team/ahmad.jpg', trades: ['Plumbing', 'Tiling'], traits: ['weekend', 'malay'], areas: 'East and North-East', note: '12 years fixing leaks in HDB flats.' }
const TEAM = [];

if (TEAM.length) (() => {
  const $ = id => document.getElementById(id), on = new Set(), names = {};
  document.querySelectorAll('[name=care]').forEach(i => { names[i.dataset.k] = i.value; });
  const el = (tag, text, cls) => { const e = document.createElement(tag); if (text) e.textContent = text; if (cls) e.className = cls; return e; };
  function draw() {
    const hits = TEAM.filter(p => [...on].every(t => p.traits.includes(t)));
    $('teamList').replaceChildren(...hits.map(p => {
      const li = el('li'), pic = el('img'), d = el('div'); pic.src = p.photo; pic.alt = p.name; pic.width = 600; pic.height = 750; pic.loading = 'lazy';
      d.append(el('h3', p.name), el('p', [...p.trades, ...p.traits.map(t => names[t] || t)].join(', ')));
      if (p.areas) d.append(el('p', p.areas)); if (p.note) d.append(el('p', p.note));
      li.append(pic, d); return li;
    }));
    $('teamNone').hidden = hits.length > 0;
  }
  Object.keys(names).filter(t => TEAM.some(p => p.traits.includes(t))).forEach(t => {
    const b = el('button', names[t]); b.type = 'button'; b.setAttribute('aria-pressed', false);
    b.addEventListener('click', () => { on.has(t) ? on.delete(t) : on.add(t); b.setAttribute('aria-pressed', on.has(t)); draw(); });
    $('teamFilter').append(b);
  });
  $('team').hidden = false; draw();
})();
