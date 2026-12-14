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
<div class="reveal" style="display:flex;flex-wrap:wrap;gap:12px;justify-content:center"><a class="pill solid" data-contact="whatsapp" data-job="{job}">{WA}<span data-soon="WhatsApp number coming soon">{label}</span></a><a class="pill ghost" href="handymen.html#contact">See every way to reach us</a></div></div></section>'''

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
TIPIMG = ['tip-ceiling', 'tip-mould', 'tip-power', 'tip-aircon', 'tip-trap', 'tip-tiles', 'tip-door', 'tip-toilet']
TIPJOB = ['a ceiling leak', 'mould', 'power trips', 'my aircon', 'a slow drain', 'hollow tiles', 'a door', 'a running toilet']
page('guide.html', 'Fixing tips · I.Fixify', 'Fixing tips for Singapore homes: what to check yourself before calling for help with leaks, mould, power trips, aircon, drains, tiles, doors and toilets, plus how to plan a renovation.',
phero('Fixing tips for a <em>happier</em> home', 'Eight problems Singapore homes get most. The signs, what you can check yourself, and when it is time to call us.', 'assets/gen/tip-aircon.jpg', 'A hand sliding a dusty filter out of an aircon unit', 'vt-guide',
 '<p class="hero-links"><a class="pill ghost" href="#fixes">See the eight fixes</a><a class="pill ghost" href="#renovating">Planning a renovation?</a></p>')
+ '<section id="fixes"><div class="container"><ol class="tips">'
+ ''.join(f'<li class="tip" id="tip-{n + 1}"><figure class="frame unveil"><img src="assets/gen/{TIPIMG[n]}.jpg" alt="" width="1400" height="930" loading="lazy"></figure><div class="reveal"><span class="no">{n + 1:02d}</span><h2>{t}</h2><dl><dt>Signs</dt><dd>{a}</dd><dt>Check yourself</dt><dd>{b}</dd><dt>Call a pro when</dt><dd>{c}</dd></dl><a class="pill ghost" data-contact="whatsapp" data-job="{TIPJOB[n]}">{WA}<span data-soon="WhatsApp coming soon">Ask a handyman</span></a></div></li>' for n, (t, a, b, c) in enumerate(FIXES))
+ '</ol><p class="sources reveal">Photos on this page are illustrations made with AI. Need a part? See the <a href="store.html">store</a>.</p></div></section>'
+ '<section id="renovating"><div class="container"><div class="head reveal"><h2>Planning a <em>renovation?</em></h2><p>Six steps from the first idea to the keys back in your hand.</p></div><ol class="steps">'
+ ''.join(f'<li class="reveal" id="{i}"><div><h3>{t}</h3><ul>{"".join(f"<li>{x}</li>" for x in xs)}</ul></div></li>' for i, t, xs in STEPS)
+ '</ol><p class="sources">HDB rules from <a href="https://www.mynicehome.gov.sg/hdb-how-to/renovate-your-flat/">MyNiceHome</a> and <a href="https://www.hdb.gov.sg/managing-my-home/renovation-and-maintenance/renovation/renovation-guidelines">HDB’s renovation guidelines</a>, checked 14 December 2026. HDB can change them, so confirm before work starts.</p></div></section>'
+ call('Still <em>stuck?</em> Send us a photo.', 'Send a photo on WhatsApp', 'a home repair'), img='assets/gen/tip-aircon.jpg')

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

# ---------------- Store ----------------
G = 'assets/gen/'
CATS = [('seal', 'Sealing and waterproofing'), ('prep', 'Filling and painting prep'), ('fix', 'Fixing and fastening'), ('tools', 'Hand tools')]
PRODUCTS = [('sealant', 'seal', 'Clear silicone sealant', '300 ml cartridge', 'Reseal sinks, basins and shower screens before water gets behind them.'),
            ('seal-tape', 'seal', 'Bath and sink sealing tape', 'Self-adhesive roll', 'A quick, tidy edge where the basin or tub meets the wall.'),
            ('ptfe', 'seal', 'PTFE thread seal tape', 'Plumber’s tape, 2 spools', 'Wrap tap and pipe threads so the joint stops weeping.'),
            ('grout-pen', 'seal', 'Grout pen and brush', 'Whitens tired grout', 'Brighten bathroom grout lines in an afternoon.'),
            ('filler', 'prep', 'Ready-mixed wall filler', 'Interior, sandable', 'Fill nail holes and small cracks before you paint.'),
            ('masking', 'prep', 'Painter’s masking tape', '3 rolls', 'Clean lines on skirting, switches and window frames.'),
            ('putty-knives', 'prep', 'Putty knife set', '3 widths', 'Spread filler, scrape old sealant, lift flaky paint.'),
            ('plugs', 'fix', 'Wall plugs and screws kit', 'Sorted by size', 'Hang shelves, frames and curtain brackets on concrete or board walls.'),
            ('caulk-gun', 'tools', 'Caulking gun', 'Fits standard cartridges', 'Smooth, even beads of sealant without sore hands.'),
            ('screwdrivers', 'tools', 'Screwdriver set', '6 pieces', 'Flat and cross heads for hinges, sockets covers and furniture.'),
            ('measure-knife', 'tools', 'Tape measure and utility knife', '2-piece set', 'Measure twice, cut once.')]
page('store.html', 'Store · I.Fixify', 'Handyman supplies from I.Fixify: sealants, tapes, fillers, fixings and hand tools for small home repairs in Singapore. Order on WhatsApp.',
f"""<section class="p-hero store-hero"><div class="container">
  <div data-enter><h1 class="words">Fix it <em>yourself</em>, with what we use</h1><p class="lead">The sealants, tapes, fillers and tools our handymen reach for every day. Order on WhatsApp and we will confirm the price and delivery.</p></div>
  <figure class="frame wide" style="view-transition-name:vt-store"><img src="{G}flatlay.jpg" alt="Sealant, caulking gun, tapes, putty knife, screwdrivers and wall plugs laid out on white paper" width="1400" height="600"></figure>
</div></section>
<section><div class="container">
  <div class="chips reveal" role="group" aria-label="Filter products"><button type="button" aria-pressed="true" data-cat="all">Everything</button>{''.join(f'<button type="button" aria-pressed="false" data-cat="{k}">{t}</button>' for k, t in CATS)}</div>
  <ul class="shelf" id="shelf">{''.join(f'<li data-cat="{c}"><figure class="frame"><img src="{G}{img}.jpg" alt="{n}" width="1120" height="1400" loading="lazy"></figure><div><small>{dict(CATS)[c]}</small><h2>{n}</h2><p class="spec">{sp}</p><p>{d}</p></div><div class="buy"><span>Price on WhatsApp</span><a class="pill solid" data-contact="whatsapp" data-msg="Hi I.Fixify, I would like to order: {n} ({sp}). What is the price and delivery?">{WA}<span data-soon="Ordering opens soon">Order</span></a></div></li>' for img, c, n, sp, d in PRODUCTS)}</ul>
  <p class="sources reveal">Product photos are illustrations made with AI; what you receive may look different. Not sure what you need? <a href="handymen.html">Ask a handyman</a> or read the <a href="guide.html">fixing tips</a>.</p>
</div></section>
""" + call('Rather we <em>fix it</em> for you?', 'Send a photo on WhatsApp', 'a home repair'),
"""<script>
const chips = document.querySelectorAll('[data-cat]:is(button)'), items = document.querySelectorAll('#shelf > li');
chips.forEach(b => b.addEventListener('click', () => {
  chips.forEach(x => x.setAttribute('aria-pressed', x === b));
  const show = () => items.forEach(li => li.hidden = b.dataset.cat !== 'all' && li.dataset.cat !== b.dataset.cat);
  document.startViewTransition ? document.startViewTransition(show) : show();
}));
</script>""", img='assets/gen/flatlay.jpg')

# ---------------- Find a handyman ----------------
TRADES = [('handyman', 'tools', 'Odd jobs', 'Mounting TVs and shelves, curtain tracks, doors, hinges and locks.', 'a handyman job'),
          ('plumbing', 'tap', 'Plumbing and leaks', 'Leaking pipes, ceiling leaks, choked drains, taps, toilets and water heaters.', 'plumbing or a leak'),
          ('electrical', 'electrician', 'Electrical', 'Power trips, sockets and lights. New wiring by a licensed electrical worker.', 'electrical work'),
          ('aircon', 'aircon', 'Aircon', 'Dripping units, servicing and new installs by a trained installer.', 'my aircon'),
          ('tiling', 'bathroom', 'Tiles and waterproofing', 'Hollow or popping tiles, regrouting and wet-area leaks.', 'tiling or waterproofing'),
          ('carpentry', 'measure', 'Carpentry', 'Wardrobes, cabinets, shelves and repairs to built-ins.', 'carpentry'),
          ('painting', 'painting', 'Painting', 'One wall or a whole flat, mould treatment and anti-mould paint.', 'painting'),
          ('renovation', 'kitchen', 'Renovation', 'BTO, resale HDB and condo renovations, planned with you in 3D.', 'a renovation')]
TRAITS = [('weekend', 'Works weekends'), ('sameday', 'Same-day visits'), ('licensed', 'Licensed trade'), ('mandarin', 'Speaks Mandarin'), ('malay', 'Speaks Malay'), ('tamil', 'Speaks Tamil'), ('seniors', 'Good with seniors')]
page('handymen.html', 'Find a handyman · I.Fixify', 'Find an I.Fixify handyman in Singapore by job and by what matters to you: weekend visits, same-day help, licensed trades and the language you speak.',
phero('Find the <em>right</em> handyman', 'Pick the job, then what matters to you, and we match you with an I.Fixify handyman.', 'assets/photos/electrician.jpg', 'An electrician in a yellow hard hat testing wiring', 'vt-handymen')
+ f"""<section><div class="container">
  <div class="finder reveal">
    <div class="chips" role="group" aria-label="Job" data-group="trade"><span>Job</span><button type="button" aria-pressed="true" data-v="all">Any job</button>{''.join(f'<button type="button" aria-pressed="false" data-v="{k}">{t}</button>' for k, i, t, d, j in TRADES)}</div>
    <div class="chips" role="group" aria-label="What matters to you" data-group="trait"><span>Must be</span>{''.join(f'<button type="button" aria-pressed="false" data-v="{k}">{t}</button>' for k, t in TRAITS)}</div>
  </div>
  <ul class="team" id="team"></ul>
  <div class="team-empty reveal" id="teamEmpty"><h2>Our team is <em>joining</em> the list</h2><p>Handyman profiles go up here soon. Until then, tell us the job and what matters to you, and we will send the right person.</p><a class="pill solid" data-contact="whatsapp" id="askMatch">{WA}<span data-soon="WhatsApp number coming soon">Match me with a handyman</span></a></div>
</div></section>
<section><div class="container"><div class="head reveal"><h2>Jobs we <em>cover</em></h2><p>Tap a job to ask about it. We do the work, or bring in the licensed trade it needs.</p></div>
<ul class="jobs">{''.join(f'<li class="reveal" id="{k}"><figure class="frame"><img src="assets/photos/{img}.jpg" alt="" width="1400" height="933" loading="lazy"></figure><h3>{t}</h3><p>{d}</p><a class="pill ghost" data-contact="whatsapp" data-job="{j}">{WA}<span data-soon="Coming soon">Ask about this</span></a></li>' for k, img, t, d, j in TRADES)}</ul>
</div></section>
<section id="contact"><div class="container"><div class="main-card reveal">
  <h2><em>I.Fixify</em>, your handyman</h2>
  <p class="lead">Like it’s our own. Send a photo of the problem and where you live, and we will reply with the next step.</p>
  <div class="acts"><a class="pill solid" data-contact="whatsapp">{WA}<span data-soon="WhatsApp number coming soon">WhatsApp us</span></a><a class="pill ghost" data-contact="phone">{PH}<span data-soon="Phone number coming soon">Call us</span></a><a class="pill ghost" data-contact="email">{EM}<span data-soon="Email coming soon">Email us</span></a></div>
  <dl><dt>WhatsApp</dt><dd data-contact-text="whatsapp">Coming soon</dd><dt>Email</dt><dd data-contact-text="email">Coming soon</dd><dt>Work hours in HDB flats</dt><dd>Monday to Saturday, 9am to 6pm, as HDB allows</dd></dl>
</div></div></section>""",
"""<script src="team.js"></script>""", img='assets/photos/electrician.jpg')

# old contact page now lives on Find a handyman
(ROOT / 'contact.html').write_text('<!DOCTYPE html><html lang="en-SG"><head><meta charset="utf-8"><title>Contact · I.Fixify</title><meta http-equiv="refresh" content="0; url=handymen.html#contact"><link rel="canonical" href="handymen.html"></head><body><p><a href="handymen.html#contact">Contact I.Fixify</a></p></body></html>\n')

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
      <div class="acts"><a class="pill light" href="handymen.html">Find a handyman {AR}</a><a class="pill clear" href="guide.html">Fixing tips</a></div></div>
  </div>
  <div class="dots" aria-hidden="true">{''.join(f'<i style="--n:{i}"></i>' for i in range(len(SLIDES)))}</div>
</section>

<section class="statement"><div class="container">
  <p class="reveal">We fix <span class="chip"><img src="{P}tap.jpg" alt="" width="96" height="48"></span> the drip, the trip <span class="chip"><img src="{P}breakers.jpg" alt="" width="96" height="48"></span> and the squeak <span class="chip"><img src="{P}hang.jpg" alt="" width="96" height="48"></span>, <span class="muted">and leave the place cleaner than we found it.</span></p>
</div></section>

<section><div class="container">
  <div class="head reveal"><h2>What we <em>fix</em></h2><p>Six kinds of job make up most of our week. Scroll through them, then send us a photo of yours.</p></div>
  <ol class="stack">{''.join(f'<li style="--i:{i}" id="fix-{k}"><article><figure class="frame"><img src="{P}{img}.jpg" alt="{alt}" width="1400" height="933" loading="lazy"></figure><div class="txt"><span class="no">0{i + 1}</span><h3>{t}</h3><p>{d}</p><a class="pill ghost" href="handymen.html#{k}">Find help with {t.split(" and ")[0].lower()}</a></div></article></li>' for i, (k, img, alt, t, d) in enumerate(FIXCARDS))}</ol>
</div></section>

<section class="band" aria-labelledby="reno"><figure><img src="{P}hero-bright.jpg" alt="" width="2000" height="1333" loading="lazy"></figure>
  <div class="container"><h2 id="reno" class="reveal">When it’s time to <em>renovate</em></h2>
  <p class="reveal">The team that fixes your tap can redo the kitchen. We plan it with you in 3D first, so you see it before we start.</p>
  <p class="reveal"><a class="pill light" href="handymen.html#renovation">Talk about a renovation</a><a class="pill clear" href="plan.html">Plan my flat in 3D</a></p></div>
</section>

<section><div class="container">
  <div class="head reveal"><h2>From our <em>toolbox</em></h2><p>The sealants, tapes and tools our handymen use, for the jobs you would rather do yourself.</p></div>
  <ul class="rail">{''.join(f'<li><a href="store.html"><figure class="frame"><img src="assets/gen/{img}.jpg" alt="{n}" width="1120" height="1400" loading="lazy"></figure><b>{n}</b><span>{sp}</span></a></li>' for img, c, n, sp, d in PRODUCTS[:7])}</ul>
  <p class="reveal"><a class="pill solid" href="store.html" style="view-transition-name:vt-store-btn">Visit the store {AR}</a></p>
</div></section>

<section><div class="container">
  <div class="head reveal"><h2>Check <em>before</em> you call</h2><p>Eight problems Singapore homes get most, with what you can safely check yourself.</p></div>
  <ul class="tiles4">{''.join(f'<li class="reveal"><a href="guide.html#tip-{n + 1}"><figure class="frame"><img src="assets/gen/{TIPIMG[n]}.jpg" alt="" width="1400" height="930" loading="lazy"></figure><b>{FIXES[n][0]}</b></a></li>' for n in (0, 2, 3, 4))}</ul>
  <p class="reveal"><a class="pill ghost" href="guide.html">All fixing tips {AR}</a></p>
</div></section>

<section class="match"><div class="container">
  <figure class="frame unveil"><img src="{P}fix-wall.jpg" alt="A handyman fixing a fitting to a wall" width="1400" height="946" loading="lazy"></figure>
  <div class="reveal"><h2>Choose <em>who</em> comes to your home</h2><p>Filter our handymen by the job and by what matters to you.</p>
    <p class="tags">{''.join(f'<a href="handymen.html">{t}</a>' for k, t in TRAITS)}</p>
    <a class="pill solid" href="handymen.html">Find a handyman {AR}</a></div>
</div></section>

""" + call('Something <em>broken?</em> Send us a photo.', 'Send a photo on WhatsApp', 'a home repair').replace('<section class="call">', f'<section class="call photo"><figure><img src="{P}hang.jpg" alt="" width="1600" height="1073" loading="lazy"></figure>'),
'', img='assets/photos/hero-condo.jpg')

print('pages written')
