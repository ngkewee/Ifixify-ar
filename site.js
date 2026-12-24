// I.Fixify contact details: fill these in once and the whole site uses them.
const IFIX = { whatsapp: '', phone: '', email: '' }; // whatsapp/phone: digits with country code, e.g. 65XXXXXXXX

// Site menu (phones)
const btn = document.querySelector('.menu-btn'), menu = document.getElementById('site-menu');
if (btn && menu) {
  const set = open => { btn.setAttribute('aria-expanded', open); document.body.classList.toggle('menu-open', open); btn.querySelector('span').textContent = open ? 'Close' : 'Menu'; };
  btn.addEventListener('click', () => set(btn.getAttribute('aria-expanded') !== 'true'));
  addEventListener('keydown', e => { if (e.key === 'Escape' && btn.getAttribute('aria-expanded') === 'true') { set(false); btn.focus(); } });
  menu.addEventListener('click', e => { if (e.target.closest('a')) set(false); });
}

// Direct contact links stay hidden until their detail is filled in above
document.querySelectorAll('[data-contact]').forEach(a => {
  const k = a.dataset.contact, v = IFIX[k];
  if (!v) return;
  a.href = k === 'whatsapp' ? `https://wa.me/${v}` : k === 'phone' ? `tel:+${v}` : `mailto:${v}`;
  a.hidden = false;
});

// Send buttons for a written message (job list, store order): WhatsApp, email, or copy until a detail is set
document.querySelectorAll('[data-send]').forEach(box => {
  const text = () => document.getElementById(box.dataset.send).textContent;
  const add = (label, cls, run) => { const b = document.createElement('button'); b.type = 'button'; b.className = cls; b.textContent = label; b.addEventListener('click', () => run(b)); box.append(b); return b; };
  const note = document.createElement('p'); note.setAttribute('role', 'status');
  const copy = async b => {
    try { await navigator.clipboard.writeText(text()); note.textContent = 'Copied.'; }
    catch { const r = document.createRange(); r.selectNodeContents(document.getElementById(box.dataset.send)); const s = getSelection(); s.removeAllRanges(); s.addRange(r); note.textContent = 'Your message is selected. Copy it from here.'; }
  };
  if (IFIX.whatsapp) add('Send on WhatsApp', 'btn yel', () => open(`https://wa.me/${IFIX.whatsapp}?text=${encodeURIComponent(text())}`, '_blank', 'noopener'));
  if (IFIX.email) add('Send by email', IFIX.whatsapp ? 'btn line' : 'btn yel', () => { location.href = `mailto:${IFIX.email}?subject=${encodeURIComponent('Job for I.Fixify')}&body=${encodeURIComponent(text())}`; });
  add('Copy message', IFIX.whatsapp || IFIX.email ? 'btn line' : 'btn yel', copy);
  if (!IFIX.whatsapp && !IFIX.email) note.textContent = 'Our WhatsApp line opens soon. Copy your message to keep it ready.';
  box.append(note);
  // Photos cannot travel inside a WhatsApp or email link, so they go second: the phone's share sheet, or by hand
  if (box.dataset.send !== 'jobText') return;
  let files = [];
  const share = add('Then send the photos', 'btn line', async () => { try { await navigator.share({ files }); } catch (e) { if (e.name !== 'AbortError') note.textContent = 'Your phone could not share them. Add the photos in the chat instead.'; } });
  box.append(note); share.hidden = true;
  document.addEventListener('ifix-photos', e => {
    files = e.detail; const can = files.length && navigator.canShare && navigator.canShare({ files });
    share.hidden = !(can && (IFIX.whatsapp || IFIX.email));
    if (IFIX.whatsapp || IFIX.email) note.textContent = !files.length ? '' : can ? 'Send the message first. Then send the photos to the same chat.' : 'Send the message first, then add your photos in the chat.';
  });
});
