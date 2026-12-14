// I.Fixify contact details: fill these in once and every button on the site uses them.
const IFIX = { whatsapp: '', phone: '', email: '' }; // whatsapp/phone: digits with country code, e.g. 65XXXXXXXX

// Site menu (phones)
const btn = document.querySelector('.menu-btn'), menu = document.getElementById('site-menu');
if (btn && menu) {
  const set = open => { btn.setAttribute('aria-expanded', open); document.body.classList.toggle('menu-open', open); btn.querySelector('span').textContent = open ? 'Close' : 'Menu'; };
  btn.addEventListener('click', () => set(btn.getAttribute('aria-expanded') !== 'true'));
  addEventListener('keydown', e => { if (e.key === 'Escape' && btn.getAttribute('aria-expanded') === 'true') { set(false); btn.focus(); } });
  menu.addEventListener('click', e => { if (e.target.closest('a')) set(false); });
}
// Headline words rise one after another (screen readers read the plain text)
document.querySelectorAll('.words').forEach(h => {
  if (h.dataset.split) return; h.dataset.split = 1; h.setAttribute('aria-label', h.textContent.trim()); let i = 0;
  const walk = n => [...n.childNodes].forEach(c => {
    if (c.nodeType === 3) { const f = document.createDocumentFragment(); c.textContent.split(/(\s+)/).forEach(t => { if (!t) return; if (/^\s+$/.test(t)) f.append(t); else { const s = document.createElement('span'); s.className = 'w'; s.style.setProperty('--i', i++); s.setAttribute('aria-hidden', 'true'); s.textContent = t; f.append(s); } }); c.replaceWith(f); }
    else if (c.nodeType === 1) walk(c);
  });
  walk(h);
});
// Contact buttons: WhatsApp with the job filled in, call, email; a plain note until the details are set
function contactLink(a) {
  const k = a.dataset.contact, job = a.dataset.job || '', v = IFIX[k];
  if (!v) { a.setAttribute('aria-disabled', 'true'); a.removeAttribute('href'); const s = a.querySelector('span'); if (s) s.textContent = s.dataset.soon || 'Details coming soon'; return; }
  a.href = k === 'whatsapp' ? `https://wa.me/${v}?text=${encodeURIComponent(a.dataset.msg || 'Hi I.Fixify, I need help with ' + (job || 'my home') + '.')}` : k === 'phone' ? `tel:+${v}` : `mailto:${v}?subject=${encodeURIComponent((job || 'Enquiry') + ' · I.Fixify')}`;
  if (k === 'whatsapp') { a.target = '_blank'; a.rel = 'noopener'; }
}
window.contactLink = contactLink;
document.querySelectorAll('[data-contact]').forEach(contactLink);
document.querySelectorAll('[data-contact-text]').forEach(e => { const v = IFIX[e.dataset.contactText]; if (v) e.textContent = e.dataset.contactText === 'email' ? v : '+' + v; });
