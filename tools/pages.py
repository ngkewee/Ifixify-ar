"""Writes the website pages (night edition). Run: python3 tools/pages.py && python3 tools/site.py"""
import pathlib
ROOT = pathlib.Path(__file__).resolve().parent.parent
ICON = "data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 40 40'%3E%3Crect width='40' height='40' rx='8' fill='%23222428'/%3E%3Cpath d='M8 19 20 9l12 10v12H8z' fill='none' stroke='%23fff' stroke-width='3' stroke-linejoin='round'/%3E%3Cpath d='m14 22 4 4 8-9' fill='none' stroke='%23FFC72C' stroke-width='3.6' stroke-linecap='round' stroke-linejoin='round'/%3E%3C/svg%3E"
WA = '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M4 20l1.3-3.9A8 8 0 1 1 8 18.8z"/><path d="M9 9.5c0 3 2.5 5.5 5.5 5.5l1-1.6-2-1-1 .8a4 4 0 0 1-2.2-2.2l.8-1-1-2z"/></svg>'
PH = '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M5 4h4l2 5-2.5 1.5a11 11 0 0 0 5 5L15 13l5 2v4a2 2 0 0 1-2 2A16 16 0 0 1 3 6a2 2 0 0 1 2-2"/></svg>'
EM = '<svg viewBox="0 0 24 24" aria-hidden="true"><rect x="3" y="5" width="18" height="14" rx="2"/><path d="m3 7 9 6 9-6"/></svg>'
AR = '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M5 12h14M13 6l6 6-6 6"/></svg>'

def page(name, title, desc, body, script='', extra_head='', img='assets/room-living.jpg'):
    (ROOT / name).write_text(f'''<!DOCTYPE html>
<html lang="en-SG"><head><meta charset="utf-8">
<meta name="viewport" content="width=device-width,initial-scale=1,viewport-fit=cover">
<title>{title}</title>
<meta name="description" content="{desc}">
<meta property="og:title" content="{title}"><meta property="og:description" content="{desc}"><meta property="og:type" content="website"><meta property="og:image" content="{img}">
<meta name="theme-color" content="#0c0b0a">
<link rel="icon" href="{ICON}">
<link rel="preconnect" href="https://api.fontshare.com" crossorigin><link rel="preconnect" href="https://fonts.googleapis.com"><link rel="preconnect" href="https://fonts.gstatic.com" crossorigin>
<link href="https://api.fontshare.com/v2/css?f[]=sentient@300,300i,400&display=swap" rel="stylesheet"><link href="https://fonts.googleapis.com/css2?family=Hanken+Grotesk:wght@400&display=swap" rel="stylesheet">
<link rel="stylesheet" href="style.css">
<link rel="stylesheet" href="site.css">{extra_head}
</head><body class="night">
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
FLOORS = [('calacatta', 'Marble'), ('terrazzo', 'Terrazzo'), ('oak', 'Oak'), ('slate', 'Slate')]
page('index.html', 'I.Fixify · Renovation and home repairs in Singapore', 'I.Fixify renovates and fixes homes in Singapore. Must-know renovation and repair guides, and free tools to see furniture, tiles and paint in your own room first.',
f'''<section class="cine" aria-label="Introduction">
  <div class="stage3d" id="hero3d"><img src="assets/room-living.jpg" alt="" width="720" height="954"><canvas aria-label="A living room, rendered live, with the floor tile changing"></canvas></div>
  <div class="container">
    <h1 class="words">Your home, <em>fixed</em> like it’s our own.</h1>
    <div data-enter><p class="lead">Renovation and everyday repairs for Singapore homes, from a new BTO to a leaking pipe. See the result before we start.</p>
    <div class="cine-foot"><div class="acts"><a class="pill solid" href="contact.html">Get help with my home {AR}</a><a class="pill ghost" href="plan.html">Plan my flat in 3D</a></div>
    <div class="floors" role="group" aria-label="Try a floor"><span>Floor</span>{''.join(f'<button type="button" data-hero-tile="{m}" aria-pressed="{str(i == 0).lower()}">{n}</button>' for i, (m, n) in enumerate(FLOORS))}</div></div></div>
  </div>
</section>

<section class="statement"><div class="container">
  <p class="reveal">We renovate <span class="chip"><img src="assets/room-bedroom.jpg" alt="" width="96" height="48"></span> whole homes, and we fix <span class="chip"><img src="assets/tile-slate.jpg" alt="" width="96" height="48"></span> the small things <span class="muted">that keep you up at night.</span></p>
  <div class="duo">
    <article class="reveal"><figure class="frame unveil"><img src="assets/room-living2.jpg" alt="Renovated living room with a feature wall and sofa" width="720" height="954" loading="lazy"></figure><h2>Renovation</h2>
      <ul><li>New BTO and resale HDB flats, condos</li><li>Hacking, tiling and waterproofing</li><li>Carpentry, kitchens and wardrobes</li><li>Painting, lighting and electrical points</li></ul></article>
    <article class="reveal"><figure class="frame unveil"><img src="assets/photo-room.jpg" alt="Room after repairs with new flooring" width="720" height="900" loading="lazy"></figure><h2>General fixes</h2>
      <ul><li>Leaks, damp ceilings and clogged drains</li><li>Power trips and faulty sockets</li><li>Aircon leaks and mould</li><li>Hollow tiles, doors and hinges</li></ul></article>
  </div>
</div></section>

<section><div class="container">
  <div class="head reveal"><h2>The <em>must-know</em> guide</h2><p>Six steps from first idea to moving in, and the home problems Singapore homes get most, with what to check before you call anyone.</p></div>
  <ol class="index">
    <li class="reveal"><a href="guide.html#plan"><b>Plan before you hack</b><i aria-hidden="true"></i></a></li>
    <li class="reveal"><a href="guide.html#rules"><b>The HDB rules that matter</b><i aria-hidden="true"></i></a></li>
    <li class="reveal"><a href="guide.html#hire"><b>Hiring and paying a contractor</b><i aria-hidden="true"></i></a></li>
    <li class="reveal"><a href="guide.html#fixes"><b>Leaks, mould and damp</b><i aria-hidden="true"></i></a></li>
    <li class="reveal"><a href="guide.html#fixes"><b>Power trips and aircon trouble</b><i aria-hidden="true"></i></a></li>
  </ol>
</div></section>

<section><div class="container">
  <div class="head reveal"><h2>See it <em>before</em> it’s built</h2><p>Free tools that run in your phone’s browser. No app to install.</p></div>
  <ul class="tiles3">
    <li class="reveal"><a href="visualise.html"><figure class="frame" style="view-transition-name:vt-ar"><img src="assets/room-living.jpg" alt="Living room with furniture placed at real size" width="720" height="954" loading="lazy"></figure><b>AR visualiser</b><span>Place a sofa, a fridge or a whole floor of tiles in your room at real size.</span></a></li>
    <li class="reveal"><a href="plan.html"><figure class="frame"><img src="assets/plan-3d.jpg" alt="3D floor plan of a flat" width="720" height="900" loading="lazy"></figure><b>Floor plan</b><span>Upload your plan, furnish it, measure the gaps and walk through it.</span></a></li>
    <li class="reveal"><a href="paint.html"><figure class="frame" style="view-transition-name:vt-paint"><img src="assets/room-bedroom.jpg" alt="Bedroom with a painted wall" width="720" height="954" loading="lazy"></figure><b>Paint guide</b><span>The right finish for each room, and how many litres to buy.</span></a></li>
  </ul>
</div></section>

<section class="mine" id="mine" hidden><div class="container head"><h2>Your saved design</h2><p id="mineInfo"></p><a class="pill ghost" href="plan.html">Open it</a></div></section>
''' + call('Something <em>broken?</em> Tell us.'),
'''<script type="importmap">{"imports":{"three":"./lib/three.module.min.js","three/addons/":"./lib/addons/"}}</script>
<script type="module" src="hero3d.js"></script>
<script>try { const s = localStorage.getItem('ifixify-plan-v1'); if (s) { const d = JSON.parse(s); document.getElementById('mine').hidden = false; document.getElementById('mineInfo').textContent = d.walls.length + ' walls and ' + d.items.length + ' items, saved on this phone.'; } } catch (e) {}</script>
''')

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
page('guide.html', 'Must-know renovating and fixing guide · I.Fixify', 'Renovating or fixing a Singapore home: six steps from plan to handover, the HDB rules that matter, and what to check before calling for help with leaks, mould, power trips and more.',
phero('The <em>must-know</em> guide to renovating and fixing', 'Short and practical. What to do before, during and after a renovation, and what to check when something breaks.', 'assets/plan-3d.jpg', '3D model of a flat seen from above', 'vt-guide',
 '<p><a class="pill ghost" href="#fixes">Jump to home fixes</a></p>')
+ '<section><div class="container"><div class="head reveal"><h2><em>Renovating:</em> six steps</h2><p>From the first idea to the keys back in your hand.</p></div><ol class="steps">'
+ ''.join(f'<li class="reveal" id="{i}"><div><h3>{t}</h3><ul>{"".join(f"<li>{x}</li>" for x in xs)}</ul></div></li>' for i, t, xs in STEPS)
+ '</ol><p class="sources">HDB rules from <a href="https://www.mynicehome.gov.sg/hdb-how-to/renovate-your-flat/">MyNiceHome</a> and <a href="https://www.hdb.gov.sg/managing-my-home/renovation-and-maintenance/renovation/renovation-guidelines">HDB’s renovation guidelines</a>, checked 14 December 2026. HDB can change them, so confirm before work starts.</p></div></section>'
+ '<section id="fixes"><div class="container"><div class="head reveal"><h2><em>Fixing:</em> the usual suspects</h2><p>Tap a problem for the signs, what you can check yourself, and when it needs a pro.</p></div><div class="fixes">'
+ ''.join(f'<details class="reveal"><summary><b>{t}</b><i aria-hidden="true"></i></summary><div class="fix-body"><div><h4>Signs</h4><p>{a}</p></div><div><h4>Check yourself</h4><p>{b}</p></div><div><h4>Call a pro when</h4><p>{c}</p></div></div></details>' for t, a, b, c in FIXES)
+ '</div></div></section>'
+ call('Still <em>stuck?</em> Send us a photo.', 'Send a photo on WhatsApp', 'a home repair'), img='assets/plan-3d.jpg')

# ---------------- Paint ----------------
SHEENS = [('Matt', 0.05, 'Living rooms, bedrooms, ceilings', 'No shine, so it hides bumps in the wall. Marks are harder to wipe off.'),
          ('Eggshell', 0.18, 'Living rooms, bedrooms, corridors', 'A soft glow and easier to clean. The usual choice for a family home.'),
          ('Satin', 0.32, 'Kitchens, bathrooms, children’s rooms', 'Stands up to wiping and steam. Shows more of the wall’s flaws.'),
          ('Semi-gloss', 0.5, 'Doors, window frames, skirting', 'Hard-wearing and easy to wash. Brush marks show if it is rushed.'),
          ('Gloss', 0.7, 'Metal grilles, gates, trims', 'Tough and shiny. Too reflective for whole walls.')]
ladder = '<ul class="sheen" aria-label="Paint sheens">' + ''.join(f'<li><button type="button" aria-pressed="{str(i == 1).lower()}" style="--g:{g}" data-i="{i}">{n}</button></li>' for i, (n, g, w, t) in enumerate(SHEENS)) + '</ul><div class="sheen-out" id="sheenOut" aria-live="polite"></div>'
page('paint.html', 'Paint guide · I.Fixify', 'Which paint sheen for which room, paint that copes with Singapore humidity, how to prepare walls and how much paint to buy.',
phero('Paint that <em>survives</em> the humidity', 'Which finish for which room, paint that keeps mould away, and how much to buy.', 'assets/room-bedroom.jpg', 'Bedroom with a painted feature wall', 'vt-paint')
+ split('Pick the sheen', 'Sheen is how much light the paint reflects. More sheen, easier to clean, but every flaw shows.', ladder)
+ split('Room by room', '', rows([
  ('Living room and bedrooms', 'Matt or eggshell, low-odour paint. Repaint without moving out.'),
  ('Kitchen', 'Satin or semi-gloss, washable, for oil splashes near the hob.'),
  ('Bathroom', 'Anti-mould paint in satin. Run the fan or open the window after showers.'),
  ('Ceiling', 'Flat white. It bounces light down and hides joints.'),
  ('Doors, frames and grilles', 'Semi-gloss or gloss enamel for wear and fingerprints.')]))
+ split('Healthier paint', 'You will live with the smell longer than the painter does.', rows([
  ('Low VOC', 'Fewer solvents in the air. Look for low-VOC or zero-VOC on the tin.'),
  ('Singapore Green Label', 'Paints certified under the Singapore Green Labelling Scheme meet set limits for harmful content.'),
  ('Air it out', 'Keep windows open while painting and for a few days after, most of all in a nursery.')]))
+ split('Prepare the wall', 'Most paint problems are wall problems.', rows([
  ('Treat mould first', 'Wash it off with a mould remover and let the wall dry fully. Paint over mould and it comes back.'),
  ('Fill and sand', 'Fill cracks and holes, then sand smooth.'),
  ('Seal or prime', 'New plaster and patched spots get a sealer so the finish dries evenly.'),
  ('Test the colour', 'Paint a large patch on two walls and look at it in the morning and at night.')]))
+ split('How much paint', 'An estimate: check the coverage printed on your tin.', '''<form class="calc reveal" id="paintCalc" onsubmit="return false"><div class="fields">
<label>Room length (m)<input name="l" type="number" inputmode="decimal" min="0.1" step="0.1" value="4"></label>
<label>Room width (m)<input name="w" type="number" inputmode="decimal" min="0.1" step="0.1" value="3"></label>
<label>Ceiling height (m)<input name="h" type="number" inputmode="decimal" min="2" step="0.05" value="2.6"></label>
<label>Doors<input name="d" type="number" inputmode="numeric" min="0" step="1" value="1"></label>
<label>Windows<input name="n" type="number" inputmode="numeric" min="0" step="1" value="1"></label>
<label>Coats<select name="c"><option>1</option><option selected>2</option><option>3</option></select></label>
<label>Coverage (m² per litre)<input name="k" type="number" inputmode="decimal" min="4" step="0.5" value="10"></label></div>
<output id="paintOut" aria-live="polite"></output></form>''')
+ call('Want it <em>painted</em> for you?', 'Ask about painting on WhatsApp', 'painting'),
'''<script>
const S = ''' + str([[n, w, t] for n, g, w, t in SHEENS]).replace("'", '"') + ''';
const sb = document.querySelectorAll('.sheen button');
function sheen(i) { sb.forEach(b => b.setAttribute('aria-pressed', b.dataset.i == i)); document.getElementById('sheenOut').innerHTML = `<b>${S[i][0]}: ${S[i][1]}</b><p>${S[i][2]}</p>`; }
sb.forEach(b => b.addEventListener('click', () => sheen(b.dataset.i))); sheen(1);
const pf = document.getElementById('paintCalc');
function paint() {
  const v = Object.fromEntries(new FormData(pf)), area = Math.max(0, 2 * (+v.l + +v.w) * +v.h - v.d * 1.9 - v.n * 1.5), litres = area * +v.c / Math.max(1, +v.k);
  document.getElementById('paintOut').innerHTML = area > 0 ? `<b>${litres.toFixed(1)} litres</b><span>For ${area.toFixed(1)} m² of wall, ${v.c} coat${v.c > 1 ? 's' : ''}. Doors are counted as 1.9 m², windows as 1.5 m². Ceiling not included.</span>` : '<span>Enter the room size.</span>';
}
pf.addEventListener('input', paint); paint();
</script>''', img='assets/room-bedroom.jpg')

# ---------------- AR visualiser ----------------
page('visualise.html', 'AR visualiser · I.Fixify', 'See furniture, appliances and tiles at real size in your own room through your phone camera, on iPhone and Android.',
phero('See it in <em>your</em> room before you buy', 'Point your phone at the floor and place a sofa, a fridge or a whole floor of tiles at real size.', 'assets/room-living.jpg', 'Living room with furniture placed at real size', 'vt-ar',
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
JOBS = [('Full renovation', 'BTO, resale HDB and condo renovations, planned with you in 3D.', 'a full renovation'),
        ('Plumbing and leaks', 'Leaking pipes, ceiling leaks, clogged drains, taps, toilets and water heaters.', 'plumbing or a leak'),
        ('Electrical', 'Power trips, sockets, lights and new points. New wiring is done by a licensed electrical worker.', 'electrical work'),
        ('Aircon', 'Dripping units, servicing and new installations by a trained installer.', 'my aircon'),
        ('Tiling and waterproofing', 'Hollow or popping tiles, regrouting, and bathroom waterproofing.', 'tiling or waterproofing'),
        ('Carpentry and doors', 'Wardrobes, kitchen cabinets, sagging doors, hinges and locks.', 'carpentry or doors'),
        ('Painting', 'Single rooms or whole flats, mould treatment and anti-mould paint.', 'painting'),
        ('Handyman jobs', 'Mounting TVs and shelves, curtain tracks, and the small fixes on your list.', 'a handyman job')]
page('contact.html', 'Contact I.Fixify · Renovation and home repairs', 'Contact I.Fixify, your main contractor for renovation and home repairs in Singapore: plumbing, electrical, aircon, tiling, carpentry, painting and handyman jobs.',
phero('One contractor for the <em>whole</em> home', 'Renovation or a single repair: message us with a photo and we will tell you what it needs.', 'assets/room-living2.jpg', 'Renovated living room', 'vt-contact')
+ f'''<section><div class="container"><div class="main-card reveal">
  <h2><em>I.Fixify</em>, main contractor</h2>
  <p class="lead">Like it’s our own. Send a photo of the problem and where you live, and we will reply with the next step.</p>
  <div class="acts"><a class="pill solid" data-contact="whatsapp">{WA}<span data-soon="WhatsApp number coming soon">WhatsApp us</span></a><a class="pill ghost" data-contact="phone">{PH}<span data-soon="Phone number coming soon">Call us</span></a><a class="pill ghost" data-contact="email">{EM}<span data-soon="Email coming soon">Email us</span></a></div>
  <dl><dt>WhatsApp</dt><dd data-contact-text="whatsapp">Coming soon</dd><dt>Email</dt><dd data-contact-text="email">Coming soon</dd><dt>Work hours in HDB flats</dt><dd>Monday to Saturday, 9am to 6pm, as HDB allows</dd></dl>
</div></div></section>
<section><div class="container"><div class="head reveal"><h2>Find help <em>by job</em></h2><p>Every job below goes to I.Fixify. We do the work or bring in the licensed trade it needs.</p></div>
<ul class="jobs">{''.join(f'<li class="reveal"><h3>{t}</h3><p>{d}</p><a class="pill ghost" data-contact="whatsapp" data-job="{j}">{WA}<span data-soon="Coming soon">Ask about this</span></a></li>' for t, d, j in JOBS)}</ul>
</div></section>''', img='assets/room-living2.jpg')
print('pages written')
