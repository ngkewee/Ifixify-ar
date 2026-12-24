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
  }
  // Links such as handymen.html#job-tap arrive with that job picked
  const fromLink = () => { const i = [...form.job].find(x => 'job-' + x.dataset.k === location.hash.slice(1)); if (i) { i.checked = true; write(); } };
  addEventListener('hashchange', fromLink); fromLink();
  form.addEventListener('input', write); form.addEventListener('submit', e => e.preventDefault()); write();
})();
