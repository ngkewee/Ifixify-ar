"""Writes the website pages. Run: python3 tools/pages.py && python3 tools/site.py"""
import json, pathlib
ROOT = pathlib.Path(__file__).resolve().parent.parent
ICON = "data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 40 40'%3E%3Crect width='40' height='40' rx='8' fill='%23222428'/%3E%3Cpath d='M8 19 20 9l12 10v12H8z' fill='none' stroke='%23fff' stroke-width='3' stroke-linejoin='round'/%3E%3Cpath d='m14 22 4 4 8-9' fill='none' stroke='%23FFC72C' stroke-width='3.6' stroke-linecap='round' stroke-linejoin='round'/%3E%3C/svg%3E"
P, G = 'assets/photos/', 'assets/gen/'
AR = '<svg class="ar" viewBox="0 0 24 24" aria-hidden="true"><path d="M5 12h14M13 6l6 6-6 6"/></svg>'

def page(name, title, desc, body, script='', img='assets/home/home-1600.webp', cls=''):
    (ROOT / name).write_text(f"""<!DOCTYPE html>
<html lang="en-SG"><head><meta charset="utf-8">
<meta name="viewport" content="width=device-width,initial-scale=1,viewport-fit=cover">
<title>{title}</title>
<meta name="description" content="{desc}">
<meta property="og:title" content="{title}"><meta property="og:description" content="{desc}"><meta property="og:type" content="website"><meta property="og:image" content="{img}">
<meta name="theme-color" content="#FFC72C">
<link rel="icon" href="{ICON}">
<link rel="preload" href="assets/fonts/besley-latin-wght-normal.woff2" as="font" type="font/woff2" crossorigin><link rel="preload" href="assets/fonts/hanken-grotesk-latin-wght-normal.woff2" as="font" type="font/woff2" crossorigin>
<link rel="stylesheet" href="main.css">
</head><body class="{cls}">
<!--site-head--><!--/site-head-->
<main id="main">
{body}
</main>
<!--site-foot--><!--/site-foot-->
<script src="site.js"></script>{script}
</body></html>
""")

def img(src, alt='', w=1400, h=930, lazy=True, extra=''):
    return f'<img src="{src}" alt="{alt}" width="{w}" height="{h}"{" loading=lazy" if lazy else ""}{extra}>'
def ask(job, label, cls='btn'): return f'<a class="{cls}" href="handymen.html#{"job-" + job if job else "job"}">{label}</a>'
def close(h2, p, job='', label='Tell us the job'):
    return f'<section class="close"><div class="wrap"><h2>{h2}</h2><div><p>{p}</p>{ask(job, label, "btn dark")}</div></div></section>'

# Jobs a customer can pick in the message builder: slug, words used in the message
JOBS = [('ceiling', 'Ceiling leak'), ('tap', 'Dripping tap'), ('toilet', 'Toilet'), ('trap', 'Slow or smelly drain'), ('power', 'Power trips'), ('light', 'Light, switch or socket'), ('heater', 'Water heater'),
        ('aircon', 'Aircon'), ('mount', 'TV, shelf or curtain track'), ('door', 'Door or lock'), ('cabinet', 'Cabinet or hinge'), ('tiles', 'Tiles or grout'), ('mould', 'Mould'), ('paint', 'Painting'), ('reno', 'Renovation')]

# One list feeds the tap-what's-broken home and the Fixing tips page.
# slug, name, short name, x%, y%, zoom, photo, signs, check first, can it wait, who fixes it, parts from the store
FAULTS = [
 ('ceiling', 'Ceiling stain or drip', 'Ceiling leak', 27.3, 8.2, 2.3, G + 'tip-ceiling.jpg', 'A brown patch or peeling paint, often under a bathroom upstairs.',
  'Note when it gets worse. If it is after your neighbour showers, the leak is likely from their bathroom. Take a photo each day.', 'A dry stain can wait a few days. If water drips near a light, switch that light off at the board and call the same day.',
  'In an HDB flat, you and the neighbour upstairs arrange the repair together and split the cost. On the top floor, call your Town Council.', []),
 ('mould', 'Mould on the wall or ceiling', 'Mould', 53.8, 8.9, 2.4, G + 'tip-mould.jpg', 'Black spots in corners, behind wardrobes and in bathrooms.',
  'Clean it with a mould remover, dry the wall and keep air moving. If it is back within weeks, look for a leak.', 'Yes, unless the wall feels wet. A wet wall means water is getting in.',
  'A handyman can treat and repaint it once the damp is gone.', ['masking', 'putty-knives']),
 ('aircon', 'Aircon dripping or not cold', 'Aircon', 83, 23.6, 2.7, G + 'tip-aircon.jpg', 'Water drips from the indoor unit, or it blows warm air.',
  'Switch it off and wash the filters. A blocked drain pipe is the usual cause of drips.', 'Yes, if you leave it off. Move anything electrical from under the drip.',
  'An aircon technician, if it still drips after the filters are clean, ice forms, or the air stays warm.', []),
 ('tap', 'Dripping tap', 'Tap', 31, 32.6, 2.9, P + 'tap.jpg', 'It drips after you close it, or water collects around the base.',
  'Close the stop valve under the sink. If the drip stops, the fault is in the tap and not in the pipe.', 'Yes. Put a bowl under it and keep the stop valve closed.',
  'A handyman can replace a tap or mixer. Work on the water pipe itself needs a PUB licensed plumber.', ['ptfe', 'sealant']),
 ('toilet', 'Toilet keeps running', 'Toilet', 28.3, 78.7, 2.6, G + 'tip-toilet.jpg', 'The cistern refills by itself, or you hear trickling.',
  'Lift the lid. Check that the flap seals and the float moves freely.', 'Yes, but you pay for the water. Close the valve beside the cistern between flushes.',
  'A handyman can change the flushing parts inside the cistern.', []),
 ('trap', 'Slow or smelly floor trap', 'Floor trap', 31.6, 93.3, 2.5, G + 'tip-trap.jpg', 'Water pools in the shower, or the bathroom smells of drains.',
  'Lift the cover, clear the hair and pour hot water down. If the trap is dry, a jug of water stops the smell.', 'A slow one can. If several drains back up at once, stop using water and call.',
  'A handyman can clear a choked floor trap or toilet.', []),
 ('power', 'Power keeps tripping', 'Power', 76.4, 59.7, 2.9, G + 'tip-power.jpg', 'The main switch or one breaker drops, sometimes with one appliance.',
  'Unplug everything and reset the switch. Plug things back one at a time until it trips again. That one is the fault.', 'Not if you smell burning. Switch off at the board and call. Never tape or bypass a breaker.',
  'A licensed electrical worker, for any wiring, socket, switch or breaker.', []),
 ('mount', 'TV or shelf coming loose', 'TV or shelf', 68.4, 73.6, 2.3, P + 'fix-wall.jpg', 'It tilts, wobbles, or the screws turn without biting.',
  'Take the weight off now. Tap the wall: a hollow sound means board, a dull one means brick or concrete. They need different plugs.', 'Only with the weight off.',
  'A handyman. Never drill or hack the walls of the household shelter.', ['plugs', 'screwdrivers', 'measure-knife']),
 ('door', 'Door rubs or will not close', 'Door', 83.3, 72.8, 2.1, G + 'tip-door.jpg', 'It scrapes the frame, or drops at the handle side.',
  'Tighten the hinge screws. Wood swells in humid weather, so it may ease on its own in a dry week.', 'Yes for a room door. A main door that will not lock is a same-day job.',
  'A handyman. Replacing an HDB main door needs a permit first.', ['screwdrivers']),
 ('tiles', 'Hollow or lifting tiles', 'Tiles', 85.8, 92.2, 2.4, G + 'tip-tiles.jpg', 'A tile sounds hollow when tapped, or lifts and cracks.',
  'Keep everyone off it and tape around the area. A tile under pressure can shatter.', 'Hollow and flat can wait. Lifted cannot.',
  'A tiler. The bed underneath has failed and has to be relaid.', ['masking', 'grout-pen']),
 ('light', 'Light flickers or will not turn on', 'Light', 67.4, 60.6, 2.9, P + 'electrician.jpg', 'It blinks, buzzes or stays dark when you press the switch.',
  'Switch it off and let it cool, then try a new bulb of the same type. If other lights are out too, look at the power board.', 'Yes, if it is only dark. If it buzzes or smells of burning, switch it off at the board and leave it off.',
  'You can change a bulb yourself. The light fitting, switch and wiring need a licensed electrical worker.', []),
 ('cabinet', 'Cabinet or wardrobe door sagging', 'Cabinet', 53, 34, 2.1, P + 'measure.jpg', 'The door hangs low, rubs its neighbour, or will not stay shut.',
  'Turn the hinge screws a little at a time and watch the door move. If a screw keeps spinning, its hole is worn.', 'Yes. Take a loose door off so that it cannot fall.',
  'A handyman can change the hinge or repair the worn hole.', ['screwdrivers'])]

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
            ('screwdrivers', 'tools', 'Screwdriver set', '6 pieces', 'Flat and cross heads for hinges, handles and furniture.'),
            ('measure-knife', 'tools', 'Tape measure and utility knife', '2-piece set', 'Measure twice, cut once.')]

# Shown with the large photo in the store
KNOW = {'sealant': 'Scrape off the old sealant and dry the gap first. Keep water away for a full day, or for the time on the pack. Tell us if it is for a kitchen or a bathroom and we will match the type.',
        'seal-tape': 'Clean and dry the edge first, or the tape lifts. Press it into the corner from the middle outwards.',
        'ptfe': 'Wrap it in the direction the tap screws in, a few turns, pulled snug. It is for threads, not for a cracked pipe.',
        'grout-pen': 'It colours tired grout. It does not fill gaps, so loose grout has to be redone first.',
        'filler': 'Fill deep holes in thin layers. Let it dry, sand it flat, then paint.',
        'masking': 'Press the edge down firmly. Peel it off while the paint is still slightly wet for a clean line.',
        'putty-knives': 'Narrow for nail holes, wide for cracks. Wipe them clean before the filler dries.',
        'plugs': 'The drill bit matches the plug: a 6 mm plug takes a 6 mm bit in concrete. Check for pipes and cables first, and never drill the household shelter.',
        'caulk-gun': 'Cut the nozzle at an angle, with a hole no wider than the gap. Release the rod when you stop, or it keeps flowing.',
        'screwdrivers': 'Use the largest tip that fits the screw, so the head does not strip.',
        'measure-knife': 'Cut with several light passes, away from your other hand.'}
PN = {p[0]: p[2] for p in PRODUCTS}
KITS = [('Reseal a sink or shower', ['sealant', 'caulk-gun', 'masking']), ('Patch a wall before painting', ['filler', 'putty-knives', 'masking']),
        ('Hang a shelf', ['plugs', 'screwdrivers', 'measure-knife']), ('Freshen bathroom tiles', ['grout-pen', 'seal-tape'])]

HOW = [['Cut out the old sealant and wipe the gap dry.', 'Run masking tape along both sides.', 'Squeeze one steady line of sealant and smooth it once with a wet finger.', 'Pull the tape off straight away. Keep it dry for a day.'],
       ['Scrape off anything loose and brush out the dust.', 'Press filler in and level it with the wide knife.', 'When it is dry, sand it flat. Fill again if it has sunk.', 'Tape the edges, then paint.'],
       ['Mark both holes and check that the marks are level.', 'Check for pipes and cables. Never drill the household shelter.', 'Drill to the length of the plug and push the plug in flush.', 'Drive the screws, hang the shelf, then load it a little at a time.'],
       ['Scrub the grout and let it dry overnight.', 'Run the pen along each line and wipe the tile before it dries.', 'Clean and dry the edge of the basin or tub.', 'Press the sealing tape into the corner, from the middle outwards.']]

# ---------------- Home ----------------
SERVICES = [('tap', P + 'tap.jpg', 'Leaks and plumbing', 'Taps, ceiling leaks, choked drains and running toilets.'),
            ('power', P + 'electrician.jpg', 'Power and lights', 'Power trips, sockets, switches and lights, by a licensed electrical worker.'),
            ('aircon', G + 'tip-aircon.jpg', 'Aircon', 'Dripping units, weak cooling, servicing and new units.'),
            ('mount', P + 'hang.jpg', 'Mounting and odd jobs', 'TVs, shelves, curtain tracks, hinges and locks.'),
            ('tiles', P + 'bathroom.jpg', 'Tiles and waterproofing', 'Hollow tiles, regrouting and wet-area leaks.'),
            ('cabinet', P + 'measure.jpg', 'Carpentry', 'Cabinets, wardrobes and repairs to built-ins.'),
            ('paint', P + 'painting.jpg', 'Painting', 'One wall or the whole flat, with mould treatment first.'),
            ('reno', P + 'kitchen-island.jpg', 'Renovation works', 'A new kitchen or bathroom, hacking, or the whole flat.')]
spots = ''.join(f'<button type="button" class="spot" data-f="{f[0]}" style="left:{f[3]}%;top:{f[4]}%;--i:{i}"><span class="vh">{f[1]}</span></button>' for i, f in enumerate(FAULTS))
data = json.dumps({f[0]: dict(n=f[1], x=f[3], y=f[4], z=f[5], c=f[8], w=f[9], who=f[10]) for f in FAULTS}, ensure_ascii=False)
page('index.html', 'I.Fixify · Handyman in Singapore for HDB flats and condos', 'I.Fixify is a handyman for HDB flats and condos in Singapore. Tap what is broken, see what to check first and who should fix it, then send us the job.',
f"""<section class="hero" id="home">
  <div class="wrap">
    <div class="intro"><h1>The handyman for every room</h1><p class="lead">For HDB flats and condos across Singapore. Tap what’s broken to see what to check, if it can wait, and who should fix it.</p></div>
    <div class="house" id="house"><div class="cam">{img('assets/home/home-1600.webp', 'Cutaway of a home with twelve things to fix: a stained kitchen ceiling, mould, a wardrobe door, a dripping aircon, a hanging light, a tap, a toilet, a floor trap, a tripped power board, a crooked TV, a sagging door and lifting tiles', 1600, 1166, False, ' srcset="assets/home/home-900.webp 900w, assets/home/home-1600.webp 1600w" sizes="(min-width:64rem) 62vw, 100vw" fetchpriority=high')}{spots}</div></div>
    <div class="side">
      <ul class="pick" id="pick">{''.join(f'<li><button type="button" data-f="{f[0]}">{f[2]}</button></li>' for f in FAULTS)}<li><a href="handymen.html#job">Something else</a></li></ul>
      <a class="btn dark tray" id="tray" href="handymen.html#job" hidden></a>
      <div class="answer" id="answer" hidden><button type="button" class="back" id="back"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M19 12H5M11 6l-6 6 6 6"/></svg>Whole home</button>
        <h2 tabindex="-1" id="aName"></h2><dl><dt>Check first</dt><dd id="aCheck"></dd><dt>Can it wait?</dt><dd id="aWait"></dd><dt>Who fixes it</dt><dd id="aWho"></dd></dl>
        <p class="acts"><a class="btn dark" id="aAsk" href="handymen.html#job">Ask us to fix it</a><button type="button" class="btn line" id="aAdd" aria-pressed="false">Add to my list</button><button type="button" class="back" id="aNext">Next problem</button></p></div>
    </div>
  </div>
</section>
<section class="urgent" aria-label="Urgent numbers"><div class="wrap"><p><b>Call these first in an emergency.</b></p><p>No power at all: <a href="tel:18007788888">SP Group 1800 778 8888</a></p><p>Smell of gas: <a href="tel:18007521800">SP Group 1800 752 1800</a></p><p>Fire or danger: <a href="tel:995">995</a></p><p>Burst pipe or locked out? <a href="handymen.html#urgent">Send an urgent job</a></p></div></section>

<section class="services"><div class="wrap">
  <h2>What we fix and renovate</h2>
  <div class="swap" aria-hidden="true">{''.join(f'<img src="{s[1]}" alt="" width="1400" height="930" loading="lazy"{" class=on" if i == 0 else ""}>' for i, s in enumerate(SERVICES))}</div>
  <ul>{''.join(f'<li><a href="handymen.html#job-{k}"><img src="{im}" alt="" width="1400" height="930" loading="lazy"><span><b>{t}</b><small>{d}</small></span>{AR}</a></li>' for k, im, t, d in SERVICES)}</ul>
</div></section>

<section class="list"><div class="wrap">
  <div><h2>Send the whole list at once</h2><p>Most homes have more than one thing waiting. Pick every job, say where you live and when you are free, and it becomes one message.</p>{ask('', 'Make my list', 'btn yel')}</div>
  <div class="bubble" id="demo"><p>Hi I.Fixify, I need help with:</p><ul><li>TV, shelf or curtain track</li><li>Door or lock</li><li>Dripping tap</li></ul><p>Where: HDB flat, Tengah<br>When: Saturday, morning</p><p>I’ll send 2 photos next.</p></div>
</div></section>

<section class="kits"><div class="wrap">
  <div class="head"><h2>Rather do it yourself?</h2><p>The parts for one job, picked together. Add a set, then change anything you like.</p></div>
  <ul>{''.join(f'<li><a href="store.html#kit-{i}"><span class="trio n{len(ks)}">{"".join(img(G + k + ".jpg", "", 1120, 1400) for k in ks)}</span><b>{t}</b><small>{", ".join([PN[k] if j == 0 else PN[k][0].lower() + PN[k][1:] if not PN[k].startswith("PTFE") else PN[k] for j, k in enumerate(ks)])}</small></a></li>' for i, (t, ks) in enumerate(KITS))}</ul>
</div></section>

""" + close('Like it’s our own.', 'That is how we treat your home, from one loose hinge to a new kitchen.'),
f'<script>window.FAULTS={data}</script><script src="house.js"></script>', cls='home')

# ---------------- Fixing tips ----------------
def tip(f):
    k, n, s, x, y, z, im, signs, check, wait, who, parts = f
    pr = ('<div class="parts"><b>Parts from our store</b>' + ''.join(f'<a href="store.html#add-{p}">{img(G + p + ".jpg", "", 1120, 1400)}{PN[p]}</a>' for p in parts) + '</div>') if parts else ''
    return f'<details id="{k}" name="tip"><summary>{img(im)}<span><b>{n}</b><small>{signs}</small></span><i aria-hidden="true"></i></summary><div class="body">{img(im)}<div><dl><dt>Check first</dt><dd>{check}</dd><dt>Can it wait?</dt><dd>{wait}</dd><dt>Who fixes it</dt><dd>{who}</dd></dl>{pr}{ask(k, "Ask us to fix it", "btn dark")}</div></div></details>'
page('guide.html', 'Fixing tips for Singapore homes · I.Fixify', 'Twelve common problems in Singapore homes: what to check first, if it can wait, and who is allowed to fix it.',
f"""<section class="top"><div class="wrap"><h1>Fixing tips for twelve common problems</h1><p class="lead">Open the one you have. Each tells you what to check first, if it can wait, and who should fix it.</p></div></section>
<section class="tips"><div class="wrap">{''.join(tip(f) for f in FAULTS)}
<p class="fine">Who may do the work follows <a href="https://info.pub.gov.sg/compliance/plumbingworks/licensedplumbers">PUB</a>, <a href="https://ema.gov.sg/consumer-information/electricity/engaging-licensed-workers">EMA</a> and <a href="https://www.hdb.gov.sg/cs/infoweb/residential/living-in-an-hdb-flat/home-maintenance/home-care-guide/ceiling-leaks">HDB</a> guidance, checked 24 December 2026. Most photos here are illustrations made with AI.</p></div></section>
""" + close('Not on the list?', 'Describe it and add a photo. We will tell you what it needs.'), '<script src="tips.js"></script>', img=G + 'tip-aircon.jpg')

# ---------------- Store ----------------
def item(p):
    k, c, n, sp, d = p
    return f'<li data-cat="{c}" data-id="{k}" data-name="{n}" data-know="{KNOW[k]}"><button type="button" class="zoom" aria-label="Larger photo and details: {n}">{img(G + k + ".jpg", "", 1120, 1400)}<span>Details</span></button><div><h3>{n}</h3><p class="spec">{sp}</p><p>{d}</p></div><div class="qty"><button type="button" class="btn line add">Add to list</button><div class="step" hidden><button type="button" class="less" aria-label="One less {n}">−</button><output aria-live="polite">1</output><button type="button" class="more" aria-label="One more {n}">+</button></div></div></li>'
page('store.html', 'Handyman supplies store · I.Fixify', 'Sealants, tapes, fillers, fixings and hand tools for small home repairs in Singapore. Pick what you need and send one order.',
f"""<section class="top shop"><div class="wrap"><h1>Handyman supplies for small repairs</h1><p class="lead">Pick what you need and send it as one order. We reply with the price and delivery before you pay for anything.</p>{img(G + 'flatlay.jpg', 'Sealant, caulking gun, tapes, putty knife, screwdrivers and wall plugs laid out in a row', 1400, 600, False)}</div></section>
<section class="kitbar"><div class="wrap"><h2>Sets for one job</h2><ul>{''.join(f'<li><button type="button" data-kit="{",".join(ks)}"><span class="trio n{len(ks)}">{"".join(img(G + k + ".jpg", "", 1120, 1400) for k in ks)}</span><b>{t}</b><small>Add {len(ks)} items</small></button></li>' for t, ks in KITS)}</ul></div></section>
<section class="shelf" id="shelf"><div class="wrap"><div class="head"><h2>All {len(PRODUCTS)} items</h2><div class="chips" role="group" aria-label="Show"><button type="button" aria-pressed="true" data-cat="all">Everything</button>{''.join(f'<button type="button" aria-pressed="false" data-cat="{k}">{t}</button>' for k, t in CATS)}</div></div>
<ul class="goods">{''.join(item(p) for p in PRODUCTS)}</ul>
<p class="fine">Product photos are illustrations made with AI, so the pack you receive may look different.</p></div></section>
<section class="tips how" id="how"><div class="wrap"><div class="head"><h2>How to do each job</h2><p>Four steps for each set. If it looks like more than you want to take on, send it to us.</p></div>{''.join(f'<details name="how"><summary>{img(G + ks[0] + ".jpg", "", 1120, 1400)}<span><b>{t}</b><small>{len(ks)} items</small></span><i aria-hidden="true"></i></summary><div class="body"><span class="trio n{len(ks)}">{"".join(img(G + k + ".jpg", "", 1120, 1400) for k in ks)}</span><div><ol>{"".join(f"<li>{x}</li>" for x in HOW[i])}</ol></div></div></details>' for i, (t, ks) in enumerate(KITS))}</div></section>
<dialog id="look" aria-labelledby="lookName"><button type="button" class="shut" aria-label="Close">×</button><img id="lookPic" alt="" width="1120" height="1400"><div><h2 id="lookName"></h2><p class="spec" id="lookSpec"></p><p id="lookUse"></p><h3>Good to know</h3><p id="lookKnow"></p><button type="button" class="btn dark" id="lookAdd">Add to list</button></div></dialog>
<section class="basket" id="basket" hidden aria-label="Your order"><div class="wrap"><button type="button" id="basketOpen" aria-expanded="false" aria-controls="order"><b id="basketCount"></b><span>See my order</span></button>
<div id="order" hidden><h2>Your order</h2><pre id="orderText"></pre><div class="send" data-send="orderText"></div><p class="also">Need a handyman too? <a href="handymen.html#job">Put both in one message</a></p></div></div></section>
""" + close('Rather we fix it?', 'Send the job and leave the tools to us.'), '<script src="store.js"></script>', img=G + 'flatlay.jpg')

# ---------------- Find a handyman ----------------
TIMES = ['Morning', 'Afternoon', 'Evening']
CARE = [('weekend', 'Works weekends'), ('licensed', 'Licensed trade'), ('mandarin', 'Speaks Mandarin'), ('malay', 'Speaks Malay'), ('tamil', 'Speaks Tamil'), ('seniors', 'Good with seniors')]
def chips(name, kind, opts): return ''.join(f'<label class="chip"><input type="{kind}" name="{name}" value="{v}"{f" data-k={k}" if k else ""}><span>{v}</span></label>' for k, v in opts)
WHO = [('Handyman', P + 'fix-wall.jpg', 'Mounting, doors, locks, hinges, curtain tracks and painting. Also replacing taps, mixers, shower heads and flushing parts, and clearing choked floor traps and toilets.'),
       ('Licensed electrical worker', P + 'electrician.jpg', 'Any wiring. Adding or replacing sockets, switches and lighting points. Repairing breakers and the power board.'),
       ('Licensed plumber', P + 'tap.jpg', 'Water supply pipes and storage water heaters.'),
       ('Renovation contractor', P + 'plaster.jpg', 'Hacking, wet-area floors and full renovations. For an HDB flat, they must be in HDB’s Directory of Renovation Contractors.')]
page('handymen.html', 'Find a handyman in Singapore · I.Fixify', 'Tell I.Fixify what needs fixing. Pick your jobs, home and timing, and send it as one message. See which jobs need a licensed electrician or plumber.',
f"""<section class="top job" id="job"><div class="wrap">
  <div class="opening"><h1>Find a handyman for your list</h1><a class="btn line" href="#call">Rather talk? Ask us to call you</a></div>
  <form id="jobForm">
    <div class="first" id="first" hidden><h2>Do this first</h2><ul><li><b>Water:</b> close the main valve, usually by the water meter outside your door.</li><li><b>Power:</b> switch it off at the board. Do not touch anything wet.</li><li><b>Gas or fire:</b> leave the home. Call <a href="tel:18007521800">SP Group 1800 752 1800</a> for gas or <a href="tel:995">995</a> for fire.</li></ul><p>Then send us your message. It will say it is urgent.</p><a class="btn dark" data-contact="phone" hidden>Call us</a></div>
    <fieldset><legend>What needs fixing? <small>Pick as many as you like</small></legend><div class="opts">{chips('job', 'checkbox', JOBS)}</div></fieldset>
    <fieldset><legend>Where is it?</legend><div class="opts">{chips('home', 'radio', [('', 'HDB flat'), ('', 'Condo'), ('', 'Landed house'), ('', 'Shop'), ('', 'Office'), ('', 'Other place')])}</div><label class="field"><span>Town or estate</span><input type="text" name="town" autocomplete="address-level2" maxlength="60"></label><p class="hint">More than one address? List them under “Anything else”.</p></fieldset>
    <fieldset><legend>When suits you?</legend><div class="opts" id="days">{chips('day', 'checkbox', [('urgent', 'Today, it’s urgent'), ('any', 'Any day')])}</div><label class="field date"><span>Or a later date</span><input type="date" name="later" id="later" aria-describedby="laterNote"></label><p class="hint" id="laterNote" role="status"></p><p class="sub" id="timesLabel">Time of day</p><div class="opts" role="group" aria-labelledby="timesLabel">{chips('time', 'checkbox', [('', t) for t in TIMES])}</div><p class="hint">Pick every slot that works. We confirm the visit with you.</p></fieldset>
    <fieldset><legend>How should we reply?</legend><div class="opts">{chips('reply', 'radio', [('', 'Message me'), ('call', 'Call me instead')])}</div><label class="field" id="callee" hidden><span>Name, number and a good time to call</span><input type="text" name="callee" autocomplete="off" maxlength="100"></label></fieldset>
    <fieldset id="bagBox" hidden><legend>From the store</legend><div class="opts"><label class="chip"><input type="checkbox" name="bag" value="yes" checked><span id="bagText"></span></label></div></fieldset>
    <fieldset><legend>Photos <small>Optional, up to 6</small></legend><ul class="shots" id="shots"></ul><label class="btn line file"><input type="file" id="photos" accept="image/*" multiple><span>Add photos</span></label><p class="hint" id="photoNote" role="status">One close up and one from further back helps most.</p></fieldset>
    <details class="extra" id="extra"><summary><b>Door access and preferences</b> <small>Optional</small><i aria-hidden="true"></i></summary>
    <fieldset><legend>Who opens the door?</legend><div class="opts">{chips('door', 'radio', [('me', 'I will'), ('', 'Family member'), ('', 'Tenant'), ('', 'Helper or staff')])}</div><label class="field" id="contact" hidden><span>Their name and phone number</span><input type="text" name="contact" autocomplete="off" maxlength="80"></label><label class="field"><span>Getting in</span><input type="text" name="access" autocomplete="off" maxlength="120" aria-describedby="accessNote"></label><p class="hint" id="accessNote">Such as visitor registration, parking, or more time to reach the door.</p></fieldset>
    <fieldset><legend>What matters to you?</legend><div class="opts">{chips('care', 'checkbox', CARE)}</div></fieldset>
    </details>
    <label class="field"><span>Anything else</span><textarea name="note" rows="3" maxlength="400"></textarea></label>
  </form>
  <aside class="msg" id="message" aria-label="Your message"><h2>Your message</h2><pre id="jobText" aria-live="polite"></pre><div class="send" data-send="jobText"></div><p class="zh-only">这份留言用英文写，方便师傅阅读。</p></aside>
</div></section>
<a class="jobbar" id="jobBar" href="#message"><b id="jobCount"></b><span>See my message</span></a>
<section class="after"><div class="wrap"><h2>What happens next</h2><ol><li><h3>You send the message</h3><p>Nothing is booked or charged yet.</p></li><li><h3>We reply with a price</h3><p>If the photos are not enough, we ask you or arrange a look.</p></li><li><h3>You agree the price and time</h3><p>No work starts before you say yes.</p></li><li><h3>We fix it and you check it</h3><p>Try the tap, door or light before we leave.</p></li></ol></div></section>
<section class="team" id="team" hidden><div class="wrap"><h2>Our handymen</h2><div class="chips" id="teamFilter" role="group" aria-label="Show handymen who"></div><ul id="teamList"></ul><p id="teamNone" hidden>No one matches all of that. Take one filter off, or send your message above and we will find someone.</p></div></section>
<section class="who"><div class="wrap"><div class="head"><h2>Who may fix what</h2><p>Some jobs in Singapore need a licence. We do the handyman work and bring in the licensed trade when a job needs one.</p></div>
<ul>{''.join(f'<li>{img(im)}<div><h3>{t}</h3><p>{d}</p></div></li>' for t, im, d in WHO)}</ul>
<p class="fine">From <a href="https://info.pub.gov.sg/compliance/plumbingworks/licensedplumbers">PUB</a>, <a href="https://ema.gov.sg/consumer-information/electricity/engaging-licensed-workers">EMA</a> and <a href="https://www.mynicehome.gov.sg/hdb-how-to/renovate-your-flat/">HDB</a> guidance, checked 24 December 2026.</p></div></section>""",
'<script src="job.js"></script><script src="team.js"></script>', img=P + 'electrician.jpg')
(ROOT / 'contact.html').write_text('<!DOCTYPE html><html lang="en-SG"><head><meta charset="utf-8"><title>Contact · I.Fixify</title><meta http-equiv="refresh" content="0; url=handymen.html#job"><link rel="canonical" href="handymen.html"></head><body><p><a href="handymen.html#job">Contact I.Fixify</a></p></body></html>\n')

# ---------------- AR visualiser ----------------
page('visualise.html', 'AR visualiser · I.Fixify', 'See furniture, appliances and tiles at real size in your own room through your phone camera, on iPhone and Android.',
f"""<section class="top"><div class="wrap"><h1>See furniture and tiles in your own room</h1><p class="lead">Point your phone at the floor and place a sofa, a fridge or a whole floor of tiles at real size.</p><p class="acts"><a class="btn dark" href="ar.html">Open the camera</a><a class="btn line" href="photo.html">Use a room photo</a></p></div></section>
<section class="who"><div class="wrap"><div class="head"><h2>Three ways to try it</h2></div><ul>
<li>{img('assets/room-living2.jpg', '', 720, 954)}<div><h3><a href="ar.html">Furniture and appliances</a></h3><p>52 pieces from brands sold in Singapore, at each maker’s listed size.</p></div></li>
<li>{img('assets/tile-terrazzo.jpg', '', 480, 480)}<div><h3><a href="ar.html?tab=tile">Tiles</a></h3><p>Tap the four corners of the floor, then pick a tile, size and grout colour.</p></div></li>
<li>{img('assets/photo-room.jpg', '', 720, 900)}<div><h3><a href="photo.html">A room photo</a></h3><p>No AR on your phone? Snap the room and change its floor and walls.</p></div></li></ul>
<p class="fine">A bright room and a rug or a few objects help the phone find the floor. Move it slowly for a few seconds before placing anything.</p></div></section>""", img='assets/photos/living-modern.jpg')
print('pages written')
