// Fixing tips: open the tip in the address (guide.html#tap) and remember ticked renovation steps
const openTip = () => { const d = document.getElementById(location.hash.slice(1)); if (d && d.tagName === 'DETAILS') { d.open = true; d.scrollIntoView(); } };
addEventListener('hashchange', openTip); openTip();
let ticks = {}; try { ticks = JSON.parse(localStorage.getItem('ifix-ticks')) || {}; } catch { /* storage blocked: ticks last for this visit */ }
document.querySelectorAll('[data-tick]').forEach(c => {
  c.checked = !!ticks[c.dataset.tick];
  c.addEventListener('change', () => { ticks[c.dataset.tick] = c.checked; try { localStorage.setItem('ifix-ticks', JSON.stringify(ticks)); } catch { /* as above */ } });
});
