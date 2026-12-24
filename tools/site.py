"""Stamps the shared site header and footer into every page. Run: python3 tools/site.py"""
import re, pathlib
ROOT = pathlib.Path(__file__).resolve().parent.parent
LINKS = [('index.html', 'home', 'Home'), ('guide.html', 'guide', 'Fixing tips'), ('store.html', 'store', 'Store'), ('handymen.html', 'handymen', 'Find a handyman')]
PAGE = {'index.html': 'home', 'guide.html': 'guide', 'store.html': 'store', 'handymen.html': 'handymen',
        'visualise.html': 'tools', 'ar.html': 'tools', 'photo.html': 'tools'}
MARK = '<svg viewBox="0 0 40 40" aria-hidden="true"><path class="mark-house" d="M6 19 20 7l14 12v14H6z" fill="none" stroke-width="3" stroke-linejoin="round"/><path class="mark-tick" d="m13 22 5 5 10-11" fill="none" stroke-width="4" stroke-linecap="round" stroke-linejoin="round"/></svg>'

def head(p):
    links = ''.join(f'<a href="{h}"{" class=\"cta\"" if k == "handymen" else ""}{" aria-current=\"page\"" if k == PAGE[p] else ""}>{t}</a>' for h, k, t in LINKS)
    direct = '<a class="direct" data-contact="phone" hidden>Call us</a>'
    return (f'<!--site-head--><a class="skip" href="#main">Skip to content</a>\n<header class="top site">\n  <a class="brand" href="index.html">{MARK}<div><b>I<i>.</i>Fixify</b><small>Handyman · Singapore</small></div></a>\n'
            f'  <a class="help" href="handymen.html#job">Get help</a><button class="lang" type="button" id="lang" lang="zh-Hans">中文</button><button class="menu-btn" type="button" aria-expanded="false" aria-controls="site-menu"><span>Menu</span></button>\n'
            f'  <nav id="site-menu" class="site-nav" aria-label="Main">{links}{direct}</nav>\n</header><!--/site-head-->')

FOOT = ('<!--site-foot--><footer class="foot site-foot">\n  <div class="container foot-grid">\n'
        '    <p class="foot-mark"><b>I<i>.</i>Fixify</b> Handyman repairs and renovation across Singapore.</p>\n'
        '    <nav aria-label="Site"><h2>I.Fixify</h2><a href="guide.html">Fixing tips</a><a href="store.html">Store</a><a href="handymen.html">Find a handyman</a><a data-contact="whatsapp" hidden>WhatsApp</a><a data-contact="phone" hidden>Call us</a><a data-contact="email" hidden>Email us</a></nav>\n'
        '    <nav aria-label="Free tools"><h2>Free tools</h2><a href="visualise.html">AR visualiser</a><a href="photo.html">Room photo</a></nav>\n'
        '    <p class="note">Store and most tip photos were made with Higgsfield AI. 3D models by <a href="https://polyhaven.com">Poly Haven</a>, CC0. Other photos on <a href="https://unsplash.com">Unsplash</a> by Julie Molliver, Emmanuel Ikwuegbu, Barney Goodman, 99.films, Andrew Itaga, WE DO Interior Design &amp; Fit Out, Nha Chill, Franco Debartolo, Valentina Giarre, Kelly Sikkema, Markus Spiske, Saemi Kim, Bermix Studio, Jakob Owens, POOJAN THANEKAR, Sasun Bughdaryan and Lotus Design N Print.</p>\n'
        '  </div>\n</footer><!--/site-foot-->')

for p in PAGE:
    f = ROOT / p
    if not f.exists(): continue
    s = f.read_text()
    s = re.sub(r'<!--site-head-->.*?<!--/site-head-->|<header class="top">.*?</header>', head(p), s, count=1, flags=re.S)
    s = s.replace('<body class="hasnav">', '<body>')
    if '<!--site-foot-->' in s or '<footer class="foot">' in s:
        s = re.sub(r'<!--site-foot-->.*?<!--/site-foot-->|<footer class="foot">.*?</footer>', FOOT, s, count=1, flags=re.S)
    if 'id="main"' not in s: s = s.replace('<main', '<main id="main"', 1)
    if 'site.js' not in s: s = s.replace('</body>', '<script src="site.js" defer></script>\n</body>')
    if 'site.css' not in s and 'main.css' not in s: s = s.replace('<link rel="stylesheet" href="style.css">', '<link rel="stylesheet" href="style.css">\n<link rel="stylesheet" href="site.css">')
    f.write_text(s)
    print('stamped', p)
