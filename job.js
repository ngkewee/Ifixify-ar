// Find a handyman: turns the form into one message, with the photos sent after it
(() => {
  const form = document.getElementById('jobForm'), out = document.getElementById('jobText'), bar = document.getElementById('jobBar'), MAX = 6;
  const shots = document.getElementById('shots'), picker = document.getElementById('photos'), note = document.getElementById('photoNote'), hint = note.textContent;
  let files = [];
  const all = n => [...form.querySelectorAll(`[name=${n}]:checked`)].map(i => i.value);

  // The next seven days, between "urgent" and "any day"
  const days = document.getElementById('days'), any = days.lastElementChild;
  for (let i = 1; i <= 7; i++) {
    const d = new Date(); d.setDate(d.getDate() + i);
    const c = any.cloneNode(true), text = d.toLocaleDateString('en-SG', { weekday: 'short', day: 'numeric', month: 'short' }).replace(',', '');
    c.querySelector('input').value = text; delete c.querySelector('input').dataset.k; c.querySelector('span').textContent = text; any.before(c);
  }
  // A date beyond those seven, for keys, holidays or a planned job
  const later = form.later, iso = d => new Date(d - d.getTimezoneOffset() * 6e4).toISOString().slice(0, 10), ahead = n => { const d = new Date(); d.setDate(d.getDate() + n); return iso(d); };
  later.min = ahead(1); later.max = ahead(365);
  const laterText = () => { if (!later.value || !later.validity.valid) return ''; const [y, m, d] = later.value.split('-'); return new Date(y, m - 1, d).toLocaleDateString('en-SG', { weekday: 'short', day: 'numeric', month: 'short', year: 'numeric' }).replace(',', ''); };
  later.addEventListener('change', () => { if (laterText()) days.querySelectorAll('[data-k]').forEach(i => { i.checked = false; }); });
  days.addEventListener('change', e => { // urgent and any day each stand alone
    const alone = i => !!i.dataset.k; if (!e.target.checked) return; if (alone(e.target)) later.value = '';
    days.querySelectorAll('input').forEach(i => { if (i !== e.target && (alone(i) || alone(e.target))) i.checked = false; });
  });

  function write() {
    const jobs = all('job'), home = [all('home')[0], form.town.value.trim()].filter(Boolean).join(', '), care = all('care'), text = form.note.value.trim(), n = files.length;
    const when = [[...all('day'), laterText()].filter(Boolean).join(' or '), all('time').join(' or ').toLowerCase()].filter(Boolean).join(', ');
    const who = form.querySelector('[name=door]:checked'), other = who && !who.dataset.k, person = other ? form.contact.value.trim() : '', access = form.access.value.trim();
    document.getElementById('contact').hidden = !other;
    document.getElementById('laterNote').textContent = later.value && !later.validity.valid ? 'Pick a date from tomorrow, up to a year ahead.' : '';
    out.textContent = [
      jobs.length ? 'Hi I.Fixify, I need help with:\n' + jobs.map(j => '• ' + j).join('\n') : 'Hi I.Fixify, I need help with something at home.',
      [home && 'Where: ' + home, when && 'When: ' + when, who && 'Opening the door: ' + (other ? who.value.toLowerCase() + (person && ', ' + person) : 'me'), access && 'Getting in: ' + access, care.length && 'Matters to me: ' + care.join(', ')].filter(Boolean).join('\n'),
      text, n ? `I’ll send ${n} photo${n === 1 ? '' : 's'} next.` : 'I’ll send photos next.'].filter(Boolean).join('\n\n');
    document.getElementById('jobCount').textContent = jobs.length ? `${jobs.length} job${jobs.length === 1 ? '' : 's'} picked` : 'Pick a job';
    try { sessionStorage.setItem('ifix-job', JSON.stringify([...new FormData(form)].filter(([, v]) => typeof v === 'string'))); } catch { /* storage blocked: the form lasts until the page closes */ }
  }

  // Photos stay on the customer's device until they share them
  // and are kept there for this visit, so reading a tip or a reload does not lose them
  const keep = (mode, act) => new Promise((ok, no) => {
    const o = indexedDB.open('ifix-photos', 1); o.onupgradeneeded = () => o.result.createObjectStore('p'); o.onerror = no;
    o.onsuccess = () => { const t = o.result.transaction('p', mode), q = act(t.objectStore('p')); t.oncomplete = () => { o.result.close(); ok(q.result); }; t.onerror = t.onabort = no; };
  });
  const savePhotos = () => { try { sessionStorage.setItem('ifix-photos', files.length); keep('readwrite', p => p.put(files, 'files')).catch(() => {}); } catch { /* storage blocked: photos last until the page closes */ } };
  const loadPhotos = async () => { try {
    if (!sessionStorage.getItem('ifix-photos')) return await keep('readwrite', p => p.delete('files')); // a new visit starts empty
    const old = await keep('readonly', p => p.get('files')); if (old && !files.length) { files = old; drawShots(); }
  } catch { /* as above */ } };
  function drawShots() {
    shots.querySelectorAll('img').forEach(i => URL.revokeObjectURL(i.src));
    shots.replaceChildren(...files.map((f, i) => {
      const li = document.createElement('li'), pic = document.createElement('img'), x = document.createElement('button');
      pic.src = URL.createObjectURL(f); pic.alt = `Photo ${i + 1}`; pic.onerror = () => { pic.replaceWith(Object.assign(document.createElement('span'), { textContent: f.name })); };
      x.type = 'button'; x.textContent = '×'; x.setAttribute('aria-label', `Remove photo ${i + 1}`);
      x.addEventListener('click', () => { files.splice(i, 1); note.textContent = hint; drawShots(); savePhotos(); picker.focus(); });
      li.append(pic, x); return li;
    }));
    picker.closest('.file').hidden = files.length >= MAX;
    write(); document.dispatchEvent(new CustomEvent('ifix-photos', { detail: files }));
  }
  picker.addEventListener('change', () => {
    const fresh = [...picker.files].filter(f => f.type.startsWith('image/')), room = MAX - files.length;
    note.textContent = fresh.length > room ? `Six photos is the most, so ${fresh.length - room} ${fresh.length - room === 1 ? 'was' : 'were'} left out.` : hint;
    files = files.concat(fresh.slice(0, room)); picker.value = ''; drawShots(); savePhotos();
  });

  // Put back what was filled in earlier in this visit
  try { (JSON.parse(sessionStorage.getItem('ifix-job')) || []).forEach(([n, v]) => { const c = [...form.querySelectorAll(`[name=${n}]`)].find(i => i.value === v && /radio|checkbox/.test(i.type)); if (c) c.checked = true; else if (/town|note|later|contact|access/.test(n)) form[n].value = v; }); } catch { /* as above */ }
  // Jobs taken off the list on the home page come off here too, and the other way round
  const keys = [...form.job];
  try { const off = (sessionStorage.getItem('ifix-off') || '').split('-'); keys.forEach(i => { if (off.includes(i.dataset.k)) i.checked = false; }); sessionStorage.removeItem('ifix-off'); } catch { /* as above */ }
  form.addEventListener('change', () => { try { const l = JSON.parse(sessionStorage.getItem('ifix-list')) || []; sessionStorage.setItem('ifix-list', JSON.stringify(l.filter(k => keys.some(i => i.checked && i.dataset.k === k)))); } catch { /* as above */ } });
  // Links such as handymen.html#job-tap-door arrive with those jobs picked
  const fromLink = () => { const want = location.hash.slice(1).split('-'); if (want.shift() !== 'job') return; [...form.job].forEach(i => { if (want.includes(i.dataset.k)) i.checked = true; }); write(); };
  addEventListener('hashchange', fromLink); fromLink();
  form.addEventListener('input', write); form.addEventListener('change', write); form.addEventListener('submit', e => e.preventDefault()); write(); addEventListener('load', loadPhotos);
  new IntersectionObserver(([e]) => bar.classList.toggle('away', e.isIntersecting || e.boundingClientRect.top < 0)).observe(document.querySelector('.msg'));
})();
