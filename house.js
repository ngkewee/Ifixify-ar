// Home page: tap a problem, the camera moves to it and the answer takes the place of the list
(() => {
  const F = window.FAULTS, keys = Object.keys(F), $ = id => document.getElementById(id);
  const hero = $('home'), house = $('house'), cam = house.querySelector('.cam'), pic = cam.querySelector('img'), answer = $('answer'), pick = $('pick');
  let now = null, from = null, sharp = false;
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
  function show(k, focus = true) {
    now = k; const f = F[k]; sharpen(); aim();
    $('aName').textContent = f.n; $('aCheck').textContent = f.c; $('aWait').textContent = f.w; $('aWho').textContent = f.who;
    $('aAsk').href = `handymen.html#job-${k}`;
    hero.classList.add('is-open'); pick.hidden = true; answer.hidden = false;
    answer.classList.remove('in'); void answer.offsetWidth; answer.classList.add('in');
    house.querySelectorAll('.spot').forEach(s => s.classList.toggle('on', s.dataset.f === k));
    const top = house.getBoundingClientRect().top;
    if (top < 60 || top > innerHeight * .5) scrollTo({ top: Math.max(0, scrollY + top - 76), behavior: matchMedia('(prefers-reduced-motion: reduce)').matches ? 'auto' : 'smooth' });
    if (focus) $('aName').focus({ preventScroll: true });
  }
  function shut() {
    now = null; aim(); hero.classList.remove('is-open'); pick.hidden = false; answer.hidden = true;
    house.querySelectorAll('.on').forEach(s => s.classList.remove('on'));
    if (from) from.focus({ preventScroll: true });
  }
  hero.addEventListener('click', e => { const b = e.target.closest('[data-f]'); if (b) { from = b; show(b.dataset.f); } else if (now && e.target.closest('#house')) shut(); });
  $('back').addEventListener('click', shut);
  $('aNext').addEventListener('click', () => show(keys[(keys.indexOf(now) + 1) % keys.length]));
  addEventListener('keydown', e => { if (e.key === 'Escape' && now) shut(); });
  addEventListener('resize', aim);

  // What we fix: the photo follows the job you point at
  const pics = document.querySelectorAll('.swap img');
  document.querySelectorAll('.services li').forEach((li, i) => ['pointerenter', 'focusin'].forEach(t => li.addEventListener(t, () => pics.forEach((p, j) => p.classList.toggle('on', i === j)))));
})();
