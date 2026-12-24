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

// The list picked in the 3D home follows the customer to every page
const count = list => { const n = list.length; document.querySelectorAll('.help, .site-nav .cta').forEach(a => {
  a.querySelector('.count')?.remove(); a.href = 'handymen.html#job' + list.map(k => '-' + k).join('');
  if (n) { const s = document.createElement('span'); s.className = 'count'; s.textContent = n; s.setAttribute('aria-label', `${n} on your list`); s.setAttribute('role', 'img'); a.append(s); }
}); };
document.addEventListener('ifix-list', e => count(e.detail));
try { count(JSON.parse(sessionStorage.getItem('ifix-list')) || []); } catch { /* storage blocked: the count shows on the home page only */ }

// Chinese: zh.js holds the words and loads only when someone asks for it
const lang = document.getElementById('lang');
if (lang && document.querySelector('link[href="main.css"]')) {
  const load = () => new Promise(ok => { if (window.IfixZh) return ok(); const s = document.createElement('script'); s.src = 'zh.js'; s.onload = ok; document.head.append(s); });
  const speak = async zh => { await load(); IfixZh(zh); lang.textContent = zh ? 'English' : '中文'; lang.lang = zh ? 'en' : 'zh-Hans'; };
  lang.addEventListener('click', () => { const zh = document.documentElement.lang !== 'zh-Hans'; speak(zh); try { localStorage.setItem('ifix-lang', zh ? 'zh' : 'en'); } catch { /* storage blocked: the choice lasts for this page */ } });
  try { if (localStorage.getItem('ifix-lang') === 'zh') addEventListener('DOMContentLoaded', () => speak(true)); } catch { /* as above */ }
} else if (lang) lang.hidden = true;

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
  if (navigator.share) add('Show someone first', 'btn line', () => navigator.share({ text: text() }).catch(() => {}));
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
