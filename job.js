// Find a handyman: turns the form into one message
(() => {
  const form = document.getElementById('jobForm'), out = document.getElementById('jobText');
  const all = n => [...form.querySelectorAll(`[name=${n}]:checked`)].map(i => i.value);
  function write() {
    const jobs = all('job'), home = [all('home')[0], form.town.value.trim()].filter(Boolean).join(', '), when = all('when')[0], care = all('care'), note = form.note.value.trim();
    out.textContent = [
      jobs.length ? 'Hi I.Fixify, I need help with:\n' + jobs.map(j => '• ' + j).join('\n') : 'Hi I.Fixify, I need help with something at home.',
      [home && 'Home: ' + home, when && 'When: ' + when, care.length && 'Matters to me: ' + care.join(', ')].filter(Boolean).join('\n'),
      note, 'I’ll send photos next.'].filter(Boolean).join('\n\n');
    document.getElementById('jobCount').textContent = jobs.length ? `${jobs.length} job${jobs.length === 1 ? '' : 's'} picked` : 'Pick a job';
    try { sessionStorage.setItem('ifix-job', JSON.stringify([...new FormData(form)])); } catch { /* storage blocked: the form lasts until the page closes */ }
  }
  // Put back what was filled in earlier in this visit
  try { (JSON.parse(sessionStorage.getItem('ifix-job')) || []).forEach(([n, v]) => { const c = [...form.querySelectorAll(`[name=${n}]`)].find(i => i.value === v && /radio|checkbox/.test(i.type)); if (c) c.checked = true; else if (/town|note/.test(n)) form[n].value = v; }); } catch { /* as above */ }
  const bar = document.getElementById('jobBar');
  new IntersectionObserver(([e]) => bar.classList.toggle('away', e.isIntersecting || e.boundingClientRect.top < 0)).observe(document.querySelector('.msg'));
  // Links such as handymen.html#job-tap arrive with that job picked
  const fromLink = () => { const i = [...form.job].find(x => 'job-' + x.dataset.k === location.hash.slice(1)); if (i) { i.checked = true; write(); } };
  addEventListener('hashchange', fromLink); fromLink();
  form.addEventListener('input', write); form.addEventListener('submit', e => e.preventDefault()); write();
})();
