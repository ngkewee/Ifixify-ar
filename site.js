// Site menu (phones) and the one-time hero entrance
const btn = document.querySelector('.menu-btn'), menu = document.getElementById('site-menu');
if (btn && menu) {
  const set = open => { btn.setAttribute('aria-expanded', open); document.body.classList.toggle('menu-open', open); btn.querySelector('span').textContent = open ? 'Close' : 'Menu'; };
  btn.addEventListener('click', () => set(btn.getAttribute('aria-expanded') !== 'true'));
  addEventListener('keydown', e => { if (e.key === 'Escape' && btn.getAttribute('aria-expanded') === 'true') { set(false); btn.focus(); } });
  menu.addEventListener('click', e => { if (e.target.closest('a')) set(false); });
}
