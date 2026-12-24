// Home page: tap a problem, the camera moves to it and the answer takes the place of the list
(() => {
  const F = window.FAULTS, keys = Object.keys(F), $ = id => document.getElementById(id);
  const hero = $('home'), house = $('house'), cam = house.querySelector('.cam'), pic = cam.querySelector('img'), answer = $('answer'), pick = $('pick');
  let now = null, from = null, sharp = false, list = [];
  try { list = (JSON.parse(sessionStorage.getItem('ifix-list')) || []).filter(k => F[k]); } catch { /* storage blocked: the list lasts until the page closes */ }
  function aim() {
    if (!now) { cam.style.transform = ''; house.style.setProperty('--z', 1); return; }
    const { x, y, z } = F[now], w = house.clientWidth, h = house.clientHeight, fit = (c, s) => Math.min(0, Math.max(s - s * z, s / 2 - c / 100 * s * z));
    cam.style.transform = `translate(${fit(x, w)}px, ${fit(y, h)}px) scale(${z})`; house.style.setProperty('--z', z);
  }
  function sharpen() { // the large picture loads only once someone looks closer
    if (sharp) return; sharp = true;
    const big = new Image(); big.src = 'assets/home/home-3200.webp'; big.alt = ''; big.className = 'big';
    big.decode().then(() => pic.after(big), () => { sharp = false; });
  }
  // The list: several problems picked in the home become one request (handymen.html#job-tap-door)
  function drawList() {
    const all = now && !list.includes(now) ? [...list, now] : list, n = list.length, tray = $('tray'), on = list.includes(now);
    $('aAsk').href = 'handymen.html#job-' + all.join('-'); $('aAsk').textContent = all.length === 2 ? 'Ask us to fix both' : all.length > 2 ? `Ask us to fix all ${all.length}` : 'Ask us to fix it';
    $('aAdd').setAttribute('aria-pressed', on); $('aAdd').textContent = on ? 'On my list' : 'Add to my list';
    tray.hidden = !n || !!now; tray.href = 'handymen.html#job-' + list.join('-'); tray.textContent = n === 1 ? 'Ask us to fix 1 thing' : `Ask us to fix ${n} things`;
    hero.querySelectorAll('[data-f]').forEach(b => { const p = list.includes(b.dataset.f); b.classList.toggle('picked', p); const t = b.querySelector('.vh') || b; t.dataset.name ||= t.textContent; t.textContent = t.dataset.name; if (p && t !== b) t.textContent += ', on your list'; });
    try { sessionStorage.setItem('ifix-list', JSON.stringify(list)); } catch { /* as above */ }
    document.dispatchEvent(new CustomEvent('ifix-list', { detail: list }));
  }
  function show(k) {
    if (location.hash !== '#' + k) history[now ? 'replaceState' : 'pushState'](null, '', '#' + k); // so the phone's back button returns to the whole home
    now = k; const f = F[k]; sharpen(); aim();
    $('aName').textContent = f.n; $('aCheck').textContent = f.c; $('aWait').textContent = f.w; $('aWho').textContent = f.who;
    drawList();
    hero.classList.add('is-open'); pick.hidden = true; answer.hidden = false;
    answer.classList.remove('in'); void answer.offsetWidth; answer.classList.add('in');
    house.querySelectorAll('.spot').forEach(s => s.classList.toggle('on', s.dataset.f === k));
    const top = house.getBoundingClientRect().top;
    if (top < 60 || top > innerHeight * .5) scrollTo({ top: Math.max(0, scrollY + top - 76), behavior: matchMedia('(prefers-reduced-motion: reduce)').matches ? 'auto' : 'smooth' });
    $('aName').focus({ preventScroll: true });
  }
  const leave = () => { history.replaceState(null, '', location.pathname); shut(); };
  function shut() {
    now = null; aim(); hero.classList.remove('is-open'); pick.hidden = false; answer.hidden = true; drawList();
    house.querySelectorAll('.on').forEach(s => s.classList.remove('on'));
    if (from) from.focus({ preventScroll: true });
  }
  hero.addEventListener('click', e => { const b = e.target.closest('[data-f]'); if (b) { from = b; show(b.dataset.f); } else if (now && e.target.closest('#house')) leave(); });
  $('back').addEventListener('click', leave);
  $('aNext').addEventListener('click', () => show(keys[(keys.indexOf(now) + 1) % keys.length]));
  addEventListener('keydown', e => { if (e.key === 'Escape' && now) leave(); });
  $('aAdd').addEventListener('click', () => { if (list.includes(now)) try { sessionStorage.setItem('ifix-off', [sessionStorage.getItem('ifix-off'), now].filter(Boolean).join('-')); } catch { /* as above */ } list = list.includes(now) ? list.filter(k => k !== now) : [...list, now]; drawList(); });
  drawList();
  const fromLink = () => { const k = location.hash.slice(1); if (F[k]) { if (k !== now) show(k); } else if (now) shut(); };
  addEventListener('popstate', fromLink); addEventListener('hashchange', fromLink); fromLink();
  addEventListener('resize', aim);

  // What we fix: the photo follows the job you point at
  const pics = document.querySelectorAll('.swap img');
  document.querySelectorAll('.services li').forEach((li, i) => ['pointerenter', 'focusin'].forEach(t => li.addEventListener(t, () => pics.forEach((p, j) => p.classList.toggle('on', i === j)))));
})();
