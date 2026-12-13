"""Writes the website pages (light magazine edition). Run: python3 tools/pages.py && python3 tools/site.py"""
import pathlib
ROOT = pathlib.Path(__file__).resolve().parent.parent
ICON = "data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 40 40'%3E%3Crect width='40' height='40' rx='8' fill='%23222428'/%3E%3Cpath d='M8 19 20 9l12 10v12H8z' fill='none' stroke='%23fff' stroke-width='3' stroke-linejoin='round'/%3E%3Cpath d='m14 22 4 4 8-9' fill='none' stroke='%23FFC72C' stroke-width='3.6' stroke-linecap='round' stroke-linejoin='round'/%3E%3C/svg%3E"
WA = '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M4 20l1.3-3.9A8 8 0 1 1 8 18.8z"/><path d="M9 9.5c0 3 2.5 5.5 5.5 5.5l1-1.6-2-1-1 .8a4 4 0 0 1-2.2-2.2l.8-1-1-2z"/></svg>'
PH = '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M5 4h4l2 5-2.5 1.5a11 11 0 0 0 5 5L15 13l5 2v4a2 2 0 0 1-2 2A16 16 0 0 1 3 6a2 2 0 0 1 2-2"/></svg>'
EM = '<svg viewBox="0 0 24 24" aria-hidden="true"><rect x="3" y="5" width="18" height="14" rx="2"/><path d="m3 7 9 6 9-6"/></svg>'
AR = '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M5 12h14M13 6l6 6-6 6"/></svg>'

def page(name, title, desc, body, script='', extra_head='', img='assets/photos/measure.jpg'):
    (ROOT / name).write_text(f'''<!DOCTYPE html>
<html lang="en-SG"><head><meta charset="utf-8">
<meta name="viewport" content="width=device-width,initial-scale=1,viewport-fit=cover">
<title>{title}</title>
<meta name="description" content="{desc}">
<meta property="og:title" content="{title}"><meta property="og:description" content="{desc}"><meta property="og:type" content="website"><meta property="og:image" content="{img}">
<meta name="theme-color" content="#fbf9f5">
<link rel="icon" href="{ICON}">
<script>document.documentElement.classList.add('js')</script>
<link rel="preconnect" href="https://api.fontshare.com" crossorigin><link rel="preconnect" href="https://fonts.googleapis.com"><link rel="preconnect" href="https://fonts.gstatic.com" crossorigin>
<link href="https://api.fontshare.com/v2/css?f[]=sentient@300,300i,400&display=swap" rel="stylesheet"><link href="https://fonts.googleapis.com/css2?family=Hanken+Grotesk:wght@400&display=swap" rel="stylesheet">
<link rel="stylesheet" href="style.css">
<link rel="stylesheet" href="site.css">{extra_head}
</head><body class="mag">
<!--site-head--><!--/site-head-->
<main id="main">
{body}
</main>
<!--site-foot--><!--/site-foot-->
{script}<script src="site.js" defer></script>
</body></html>
''')

def phero(h1, lead, img, alt, vt, extra=''):
    return f'''<section class="p-hero"><div class="container">
  <div data-enter><h1 class="words">{h1}</h1><p class="lead">{lead}</p>{extra}</div>
  <figure class="frame" style="view-transition-name:{vt}"><img src="{img}" alt="{alt}" width="720" height="900"></figure>
</div></section>'''

def rows(items): return '<ul class="rows">' + ''.join(f'<li class="reveal"><b>{a}</b><p>{b}</p></li>' for a, b in items) + '</ul>'
def split(h2, intro, inner, id=''):
    return f'<section{f" id=\"{id}\"" if id else ""}><div class="container split"><div class="reveal"><h2>{h2}</h2>{f"<p class=\"intro\">{intro}</p>" if intro else ""}</div><div>{inner}</div></div></section>'
def call(h2, label='Message us on WhatsApp', job=''):
    return f'''<section class="call"><div class="container"><h2 class="reveal">{h2}</h2>
<div class="reveal" style="display:flex;flex-wrap:wrap;gap:12px;justify-content:center"><a class="pill solid" data-contact="whatsapp" data-job="{job}">{WA}<span data-soon="WhatsApp number coming soon">{label}</span></a><a class="pill ghost" href="contact.html">See every way to reach us</a></div></div></section>'''

# ---------------- Home ----------------
P = 'assets/photos/'
FIXCARDS = [('plumbing', 'tap', 'A kitchen tap over a sink', 'Leaks and plumbing', 'Dripping taps, ceiling leaks, choked drains and running toilets. We find where the water comes from, not just where it shows.'),
            ('electrical', 'electrician', 'An electrician testing wiring', 'Power and lights', 'Power trips, dead sockets, new lights and points. New wiring is done by a licensed electrical worker.'),
            ('aircon', 'aircon', 'A technician working on an aircon unit', 'Aircon', 'Dripping units, weak cooling, servicing and new installs by a trained installer.'),
            ('handyman', 'fix-wall', 'A handyman fixing a fitting to a wall', 'Odd jobs', 'TV and shelf mounting, curtain tracks, doors, hinges and locks. The list on your fridge, done in one visit.'),
            ('tiling', 'bathroom', 'A bright bathroom with marble tiles and a glass shower', 'Tiles and waterproofing', 'Hollow or popping tiles, regrouting and wet-area leaks, fixed before they spread.'),
            ('painting', 'painting', 'A hand rolling white paint onto a wall', 'Painting and touch-ups', 'Patch and paint one wall or the whole flat, with mould treatment where it is needed.')]
SLIDES = [('hero-condo', 'A bright condo living room with a cream sofa'), ('hero-city', 'A living room with a city view'), ('hero-bright', 'A sunny living room with soft chairs')]
page('index.html', 'I.Fixify · Handyman and home repairs in Singapore', 'I.Fixify is a Singapore handyman for leaks, power trips, aircon, doors, tiles and painting, with renovation when you need it. Plus free must-know guides and 3D tools.',
f"""<section class="show" aria-label="Introduction">
  <div class="slides">{''.join(f'<img src="{P}{f}.jpg" alt="{alt}" width="2000" height="1333"{" fetchpriority=high" if i == 0 else ""} style="--n:{i}">' for i, (f, alt) in enumerate(SLIDES))}</div>
  <div class="container">
    <h1 class="words">Your home, <em>fixed</em> like it’s our own.</h1>
    <div class="row" data-enter><p class="lead">Leaks, power trips, aircon, doors, tiles and paint. Send a photo and we tell you what it needs.</p>
      <div class="acts"><a class="pill light" href="contact.html">Get it fixed {AR}</a><a class="pill clear" href="guide.html#fixes">What’s wrong? Check first</a></div></div>
  </div>
  <div class="dots" aria-hidden="true">{''.join(f'<i style="--n:{i}"></i>' for i in range(len(SLIDES)))}</div>
</section>

<section class="statement"><div class="container">
  <p class="reveal">We fix <span class="chip"><img src="{P}tap.jpg" alt="" width="96" height="48"></span> the drip, the trip <span class="chip"><img src="{P}breakers.jpg" alt="" width="96" height="48"></span> and the squeak <span class="chip"><img src="{P}hang.jpg" alt="" width="96" height="48"></span>, <span class="muted">and leave the place cleaner than we found it.</span></p>
</div></section>

<section><div class="container">
  <div class="head reveal"><h2>What we <em>fix</em></h2><p>Six kinds of job make up most of our week. Scroll through them, then send us a photo of yours.</p></div>
  <ol class="stack">{''.join(f'<li style="--i:{i}" id="fix-{k}"><article><figure class="frame"><img src="{P}{img}.jpg" alt="{alt}" width="1400" height="933" loading="lazy"></figure><div class="txt"><span class="no">0{i + 1}</span><h3>{t}</h3><p>{d}</p><a class="pill ghost" href="contact.html#{k}">Ask about {t.split(" and ")[0].lower()}</a></div></article></li>' for i, (k, img, alt, t, d) in enumerate(FIXCARDS))}</ol>
</div></section>

<section class="band" aria-labelledby="reno"><figure><img src="{P}hero-bright.jpg" alt="" width="2000" height="1333" loading="lazy"></figure>
  <div class="container"><h2 id="reno" class="reveal">When it’s time to <em>renovate</em></h2>
  <p class="reveal">The team that fixes your tap can redo the kitchen. We plan it with you in 3D first, so you see it before we start.</p>
  <p class="reveal"><a class="pill light" href="contact.html#renovation">Talk about a renovation</a><a class="pill clear" href="plan.html">Plan my flat in 3D</a></p></div>
</section>

<section><div class="container">
  <div class="pair">
    <figure class="frame unveil"><img src="{P}kitchen-island.jpg" alt="A white kitchen with a marble island and woven stools" width="933" height="1400" loading="lazy"></figure>
    <figure class="frame unveil late"><img src="{P}bedroom.jpg" alt="A calm bedroom with wood panels and soft lighting" width="1400" height="788" loading="lazy"></figure>
    <div class="reveal"><h2>Renovation, <em>start to finish</em></h2>
      <ul class="ticks"><li>New BTO and resale HDB flats, condos</li><li>Hacking, tiling and waterproofing</li><li>Carpentry, kitchens and wardrobes</li><li>Lighting and electrical points</li></ul></div>
  </div>
</div></section>

<section><div class="container">
  <div class="head reveal"><h2>The <em>must-know</em> guide</h2><p>What to check before you call anyone, and six steps for a renovation that goes to plan.</p></div>
  <ol class="index">
    <li class="reveal"><a href="guide.html#fixes"><b>Leaks, mould and damp</b><i aria-hidden="true"></i></a></li>
    <li class="reveal"><a href="guide.html#fixes"><b>Power trips and aircon trouble</b><i aria-hidden="true"></i></a></li>
    <li class="reveal"><a href="guide.html#rules"><b>The HDB rules that matter</b><i aria-hidden="true"></i></a></li>
    <li class="reveal"><a href="guide.html#hire"><b>Hiring and paying a contractor</b><i aria-hidden="true"></i></a></li>
    <li class="reveal"><a href="guide.html#plan"><b>Plan before you hack</b><i aria-hidden="true"></i></a></li>
  </ol>
</div></section>

<section><div class="container">
  <div class="head reveal"><h2>See it <em>before</em> it’s built</h2><p>Free tools that run in your phone’s browser. No app to install.</p></div>
  <ul class="tiles3">
    <li class="reveal"><a href="visualise.html"><figure class="frame" style="view-transition-name:vt-ar"><img src="{P}living-modern.jpg" alt="A bright living room with a sofa and armchair" width="933" height="1400" loading="lazy"></figure><b>AR visualiser</b><span>Place a sofa, a fridge or a floor of tiles in your room at real size.</span></a></li>
    <li class="reveal"><a href="plan.html"><figure class="frame"><img src="assets/plan-3d.jpg" alt="3D floor plan of a flat" width="720" height="900" loading="lazy"></figure><b>Floor plan</b><span>Upload your plan, furnish it, measure the gaps and walk through it.</span></a></li>
    <li class="reveal"><a href="guide.html#fixes"><figure class="frame" style="view-transition-name:vt-guide"><img src="{P}plaster.jpg" alt="Hands smoothing plaster on a wall" width="1400" height="933" loading="lazy"></figure><b>Home fixes guide</b><span>Leaks, mould, power trips: what to check yourself and when to call us.</span></a></li>
  </ul>
</div></section>

<section class="mine" id="mine" hidden><div class="container head"><h2>Your saved design</h2><p id="mineInfo"></p><a class="pill ghost" href="plan.html">Open it</a></div></section>
""" + call('Something <em>broken?</em> Send us a photo.', 'Send a photo on WhatsApp', 'a home repair').replace('<section class="call">', f'<section class="call photo"><figure><img src="{P}hang.jpg" alt="" width="1600" height="1073" loading="lazy"></figure>'),
"""<script>try {{ const s = localStorage.getItem('ifixify-plan-v1'); if (s) {{ const d = JSON.parse(s); document.getElementById('mine').hidden = false; document.getElementById('mineInfo').textContent = d.walls.length + ' walls and ' + d.items.length + ' items, saved on this phone.'; }} }} catch (e) {{}}</script>
""".replace('{{','{').replace('}}','}'), img='assets/photos/hero-condo.jpg')

# ---------------- Must-know guide ----------------
STEPS = [
 ('plan', 'Plan before you hack', ['List what must change and what would be nice. Fix the must-haves first.', 'Measure every room, or upload your floor plan and try layouts in 3D.', 'Decide on tiles, paint and carpentry before quotations, so every quote prices the same thing.']),
 ('budget', 'Set the budget', ['Get at least three itemised quotations for the same scope.', 'Keep money aside for surprises behind walls and under floors.', 'Spend on what is hard to redo later: waterproofing, wiring and plumbing.']),
 ('rules', 'Know the HDB rules', ['A permit is needed to hack or change any wall, replace wet-area floors, or replace the main door.', 'General works run Monday to Saturday, 9am to 6pm. Noisy works run Monday to Friday, 9am to 5pm. None on Sundays and public holidays.', 'In a new BTO flat, toilet wall and floor finishes stay for the first three years; you can tile over them.', 'The household shelter is never hacked or drilled. Condo owners: the management approves the works.']),
 ('hire', 'Hire and pay well', ['For an HDB flat the contractor must be in HDB’s Directory of Renovation Contractors.', 'Every item in the contract has a size, material and finish.', 'Pay by finished stage, never by date, and keep the last part until handover.', 'Get the warranty in writing.']),
 ('build', 'Stay close during the works', ['Visit at each stage; pipes and wiring are hidden once walls are closed.', 'Ask for a water ponding test in wet areas before tiles go on.', 'Photograph pipes and wiring before they are covered.']),
 ('handover', 'Check before the last payment', ['Tap every tile: a hollow sound means poor bonding.', 'Run every tap and shower, try every socket and switch, swing every door.', 'Collect permits, warranties and certificates in one folder.'])]
FIXES = [
 ('Ceiling stain or dripping from above', 'A brown patch or peeling paint on the ceiling, often under a bathroom.', 'Note when it gets worse: after the neighbour showers points to their bathroom. Photograph it.', 'Report it to your HDB branch or condo management, and call us to trace and fix the source.'),
 ('Mould on walls or ceiling', 'Black spots in corners, behind wardrobes and in bathrooms.', 'Clean with a mould remover, dry the wall and keep air moving. If it comes back within weeks, look for a leak.', 'It returns fast, smells damp, or the wall feels wet: there is water inside the wall.'),
 ('Power keeps tripping', 'The main switch or a breaker drops, sometimes with one appliance.', 'Switch off and unplug everything, reset, then plug things back one by one to find the culprit.', 'It trips with nothing plugged in, or you smell burning. Never tape or bypass a breaker.'),
 ('Aircon dripping or not cold', 'Water drips from the indoor unit, or it blows warm air.', 'Clean the filters. A blocked drain pipe is the usual cause of drips.', 'Drips continue after cleaning, ice forms, or it is still warm: it needs a service or a gas check.'),
 ('Slow or smelly floor trap', 'Water pools in the shower or the bathroom smells of drains.', 'Clear hair from the trap, pour hot water, never oil. Refill a dry trap with water.', 'It stays slow after cleaning, or several drains back up at once.'),
 ('Hollow or popping tiles', 'A tile sounds hollow when tapped, or lifts and cracks.', 'Keep off it and tape the area; popping tiles can shatter.', 'Always. The bed under the tiles has failed and needs relaying.'),
 ('Door will not close or hinges sag', 'A door rubs the frame or drops at the handle side.', 'Tighten the hinge screws. Humidity swells wood, so it may ease in drier weather.', 'It still binds, the frame has moved, or a main door no longer locks.'),
 ('Toilet keeps running', 'The cistern refills by itself or you hear trickling.', 'Lift the lid and check that the flap seals and the float is not stuck.', 'Parts are worn or the cistern leaks at the base.')]
page('guide.html', 'Must-know renovating and fixing guide · I.Fixify', 'Fixing or renovating a Singapore home: what to check before calling for help with leaks, mould, power trips and more, plus six renovation steps and the HDB rules that matter.',
phero('The <em>must-know</em> guide to fixing and renovating', 'Short and practical. What to check when something breaks, and what to do before, during and after a renovation.', 'assets/photos/plaster.jpg', 'Hands smoothing plaster on a wall', 'vt-guide',
 '<p><a class="pill ghost" href="#renovating">Jump to renovating</a></p>')
+ '<section id="fixes"><div class="container"><div class="head reveal"><h2><em>Fixing:</em> the usual suspects</h2><p>Tap a problem for the signs, what you can check yourself, and when it needs a pro.</p></div><div class="fixes">'
+ ''.join(f'<details class="reveal"><summary><b>{t}</b><i aria-hidden="true"></i></summary><div class="fix-body"><div><h4>Signs</h4><p>{a}</p></div><div><h4>Check yourself</h4><p>{b}</p></div><div><h4>Call a pro when</h4><p>{c}</p></div></div></details>' for t, a, b, c in FIXES)
+ '</div></div></section>'
+ '<section id="renovating"><div class="container"><div class="head reveal"><h2><em>Renovating:</em> six steps</h2><p>From the first idea to the keys back in your hand.</p></div><ol class="steps">'
+ ''.join(f'<li class="reveal" id="{i}"><div><h3>{t}</h3><ul>{"".join(f"<li>{x}</li>" for x in xs)}</ul></div></li>' for i, t, xs in STEPS)
+ '</ol><p class="sources">HDB rules from <a href="https://www.mynicehome.gov.sg/hdb-how-to/renovate-your-flat/">MyNiceHome</a> and <a href="https://www.hdb.gov.sg/managing-my-home/renovation-and-maintenance/renovation/renovation-guidelines">HDB’s renovation guidelines</a>, checked 14 December 2026. HDB can change them, so confirm before work starts.</p></div></section>'

+ call('Still <em>stuck?</em> Send us a photo.', 'Send a photo on WhatsApp', 'a home repair'), img='assets/photos/plaster.jpg')

# ---------------- Paint ----------------
# ---------------- AR visualiser ----------------
page('visualise.html', 'AR visualiser · I.Fixify', 'See furniture, appliances and tiles at real size in your own room through your phone camera, on iPhone and Android.',
phero('See it in <em>your</em> room before you buy', 'Point your phone at the floor and place a sofa, a fridge or a whole floor of tiles at real size.', 'assets/photos/living-modern.jpg', 'A bright living room with a sofa and armchair', 'vt-ar',
 '<p style="display:flex;flex-wrap:wrap;gap:12px"><a class="pill solid" href="ar.html">Open the camera ' + AR + '</a><a class="pill ghost" href="photo.html">Use a room photo instead</a></p>')
+ '<section><div class="container"><div class="head reveal"><h2>What you can <em>try</em></h2><p>52 pieces from brands sold in Singapore, at each maker’s listed size, plus tiles from 300 × 300 to 600 × 1200.</p></div><ul class="tiles3">'
+ '<li class="reveal"><a href="ar.html"><figure class="frame"><img src="assets/room-living2.jpg" alt="Living room with a sofa and TV placed" width="720" height="954" loading="lazy"></figure><b>Furniture and appliances</b><span>Sofas, tables, beds, TVs, fridges and air-conditioners.</span></a></li>'
+ '<li class="reveal"><a href="ar.html?tab=tile"><figure class="frame"><img src="assets/tile-terrazzo.jpg" alt="Terrazzo tile sample" width="480" height="480" loading="lazy"></figure><b>Tiles at real size</b><span>Mark the floor, pick a tile, size and grout colour.</span></a></li>'
+ '<li class="reveal"><a href="photo.html"><figure class="frame"><img src="assets/photo-room.jpg" alt="Room photo with new floor and walls" width="720" height="900" loading="lazy"></figure><b>On a room photo</b><span>No AR on your phone? Snap the room and change the floor and walls.</span></a></li></ul></div></section>'
+ split('How it works on your phone', '', rows([
  ('Android', 'Chrome opens the live camera. Tap the floor to place an item, drag to move, twist to turn, and keep editing as you walk around.'),
  ('iPhone', 'Safari opens Apple’s AR view. Each item appears at real size; move and turn it with your fingers.'),
  ('Tiles', 'Tap the four corners of the floor area, then choose the tile, size and grout colour.')]))
+ split('For a good result', '', rows([
  ('Light', 'A bright room helps the phone find the floor.'),
  ('Texture', 'Plain shiny floors are hard to track; a rug or a few objects on the floor help.'),
  ('Move slowly', 'Sweep the phone across the floor for a few seconds before placing anything.')]))
+ call('Like what you <em>see?</em> Let’s build it.', 'Talk to us on WhatsApp', 'a renovation'))

# ---------------- Contact ----------------
JOBS = [('handyman', 'tools', 'Handyman jobs', 'Mounting TVs and shelves, curtain tracks, doors, hinges, locks and the small fixes on your list.', 'a handyman job'),
        ('plumbing', 'tap', 'Plumbing and leaks', 'Leaking pipes, ceiling leaks, clogged drains, taps, toilets and water heaters.', 'plumbing or a leak'),
        ('electrical', 'electrician', 'Electrical', 'Power trips, sockets, lights and new points. New wiring is done by a licensed electrical worker.', 'electrical work'),
        ('aircon', 'aircon', 'Aircon', 'Dripping units, servicing and new installations by a trained installer.', 'my aircon'),
        ('tiling', 'bathroom', 'Tiling and waterproofing', 'Hollow or popping tiles, regrouting, and bathroom waterproofing.', 'tiling or waterproofing'),
        ('carpentry', 'measure', 'Carpentry', 'Wardrobes, kitchen cabinets, shelves and repairs to built-ins.', 'carpentry'),
        ('painting', 'painting', 'Painting', 'One wall or a whole flat, mould treatment and anti-mould paint.', 'painting'),
        ('renovation', 'kitchen', 'Renovation', 'BTO, resale HDB and condo renovations, planned with you in 3D.', 'a renovation')]
page('contact.html', 'Contact I.Fixify · Handyman and home repairs', 'Contact I.Fixify, your Singapore handyman for plumbing, electrical, aircon, tiling, carpentry, painting and renovation.',
phero('One handyman for the <em>whole</em> home', 'A single repair or a full renovation: message us with a photo and we will tell you what it needs.', 'assets/photos/electrician.jpg', 'An electrician in a yellow hard hat testing wiring', 'vt-contact')
+ f'''<section><div class="container"><div class="main-card reveal">
  <h2><em>I.Fixify</em>, your handyman</h2>
  <p class="lead">Like it’s our own. Send a photo of the problem and where you live, and we will reply with the next step.</p>
  <div class="acts"><a class="pill solid" data-contact="whatsapp">{WA}<span data-soon="WhatsApp number coming soon">WhatsApp us</span></a><a class="pill ghost" data-contact="phone">{PH}<span data-soon="Phone number coming soon">Call us</span></a><a class="pill ghost" data-contact="email">{EM}<span data-soon="Email coming soon">Email us</span></a></div>
  <dl><dt>WhatsApp</dt><dd data-contact-text="whatsapp">Coming soon</dd><dt>Email</dt><dd data-contact-text="email">Coming soon</dd><dt>Work hours in HDB flats</dt><dd>Monday to Saturday, 9am to 6pm, as HDB allows</dd></dl>
</div></div></section>
<section><div class="container"><div class="head reveal"><h2>Find help <em>by job</em></h2><p>Every job below goes to I.Fixify. We do the work, or bring in the licensed trade it needs.</p></div>
<ul class="jobs">{''.join(f'<li class="reveal" id="{k}"><figure class="frame"><img src="assets/photos/{img}.jpg" alt="" width="1400" height="933" loading="lazy"></figure><h3>{t}</h3><p>{d}</p><a class="pill ghost" data-contact="whatsapp" data-job="{j}">{WA}<span data-soon="Coming soon">Ask about this</span></a></li>' for k, img, t, d, j in JOBS)}</ul>
</div></section>''', img='assets/photos/electrician.jpg')
print('pages written')
