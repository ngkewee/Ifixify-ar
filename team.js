// I.Fixify team list for "Find a handyman". Add one entry per handyman; the page builds the cards and filters.
// trades: handyman, plumbing, electrical, aircon, tiling, carpentry, painting, renovation
// traits: weekend, sameday, licensed, mandarin, malay, tamil, seniors
// Example: { name: 'Ahmad', photo: 'assets/team/ahmad.jpg', trades: ['plumbing', 'tiling'], traits: ['weekend', 'malay'], areas: 'East and North-East', note: '12 years fixing leaks in HDB flats.' }
const TEAM = [];

(() => {
  const list = document.getElementById('team'), empty = document.getElementById('teamEmpty'), ask = document.getElementById('askMatch');
  const label = b => b.textContent.trim();
  const state = { trade: 'all', trait: new Set() };
  const names = {};
  document.querySelectorAll('.finder [data-v]').forEach(b => names[b.dataset.v] = label(b));
  const esc = t => String(t).replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));
  function render() {
    const hits = TEAM.filter(p => (state.trade === 'all' || p.trades.includes(state.trade)) && [...state.trait].every(t => p.traits.includes(t)));
    list.innerHTML = hits.map(p => `<li><figure class="frame"><img src="${esc(p.photo)}" alt="${esc(p.name)}" width="600" height="750" loading="lazy"></figure><h3>${esc(p.name)}</h3><p class="tags">${[...p.trades, ...p.traits].map(t => `<span>${esc(names[t] || t)}</span>`).join('')}</p>${p.areas ? `<p>${esc(p.areas)}</p>` : ''}${p.note ? `<p>${esc(p.note)}</p>` : ''}<a class="pill ghost" data-contact="whatsapp" data-msg="Hi I.Fixify, I would like ${esc(p.name)} to help with my home."><span data-soon="Coming soon">Ask for ${esc(p.name)}</span></a></li>`).join('');
    list.querySelectorAll('[data-contact]').forEach(a => window.contactLink && window.contactLink(a));
    empty.hidden = hits.length > 0 && TEAM.length > 0;
    const job = state.trade === 'all' ? 'a job at home' : names[state.trade].toLowerCase();
    const must = [...state.trait].map(t => names[t]);
    ask.dataset.msg = `Hi I.Fixify, I need help with ${job}.` + (must.length ? ` Important to me: ${must.join(', ')}.` : '');
    if (window.contactLink) window.contactLink(ask);
    if (TEAM.length && !hits.length) { empty.hidden = false; empty.querySelector('h2').textContent = 'No one matches all of that yet'; }
  }
  document.querySelectorAll('.finder [data-group]').forEach(g => g.addEventListener('click', e => {
    const b = e.target.closest('button'); if (!b) return;
    if (g.dataset.group === 'trade') { state.trade = b.dataset.v; g.querySelectorAll('button').forEach(x => x.setAttribute('aria-pressed', x === b)); }
    else { const on = b.getAttribute('aria-pressed') !== 'true'; b.setAttribute('aria-pressed', on); on ? state.trait.add(b.dataset.v) : state.trait.delete(b.dataset.v); }
    document.startViewTransition ? document.startViewTransition(render) : render();
  }));
  render();
})();
