"""Writes the guide pages. Run: python3 tools/pages.py && python3 tools/site.py"""
import pathlib
ROOT = pathlib.Path(__file__).resolve().parent.parent
ICON = "data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 40 40'%3E%3Crect width='40' height='40' rx='8' fill='%23222428'/%3E%3Cpath d='M8 19 20 9l12 10v12H8z' fill='none' stroke='%23fff' stroke-width='3' stroke-linejoin='round'/%3E%3Cpath d='m14 22 4 4 8-9' fill='none' stroke='%23FFC72C' stroke-width='3.6' stroke-linecap='round' stroke-linejoin='round'/%3E%3C/svg%3E"
SRC = ('<p class="sources">Sources: <a href="https://www.mynicehome.gov.sg/hdb-how-to/renovate-your-flat/">MyNiceHome, How to renovate your flat</a> and '
       '<a href="https://www.hdb.gov.sg/managing-my-home/renovation-and-maintenance/renovation/renovation-guidelines">HDB renovation guidelines</a>, checked 14 December 2026. HDB can change its rules, so confirm before work starts.</p>')

def page(name, title, desc, body, script=''):
    html = f'''<!DOCTYPE html>
<html lang="en-SG"><head><meta charset="utf-8">
<meta name="viewport" content="width=device-width,initial-scale=1,viewport-fit=cover">
<title>{title} · I.Fixify</title>
<meta name="description" content="{desc}">
<meta property="og:title" content="{title} · I.Fixify"><meta property="og:description" content="{desc}"><meta property="og:type" content="website"><meta property="og:image" content="assets/room-living.jpg">
<meta name="theme-color" content="#f1ede6">
<link rel="icon" href="{ICON}">
<link rel="preconnect" href="https://api.fontshare.com" crossorigin><link rel="preconnect" href="https://fonts.googleapis.com"><link rel="preconnect" href="https://fonts.gstatic.com" crossorigin>
<link href="https://api.fontshare.com/v2/css?f[]=sentient@300,400&display=swap" rel="stylesheet"><link href="https://fonts.googleapis.com/css2?family=Hanken+Grotesk:wght@400&display=swap" rel="stylesheet">
<link rel="stylesheet" href="style.css">
<link rel="stylesheet" href="home.css">
<link rel="stylesheet" href="site.css">
</head><body>
<!--site-head--><!--/site-head-->
<main id="main">
{body}
</main>
<!--site-foot--><!--/site-foot-->
{script}<script src="site.js" defer></script>
</body></html>
'''
    (ROOT / name).write_text(html)

def hero(h1, lead, num, fact, extra='', img='', alt=''):
    return f'''<section class="g-hero" data-enter><div class="container hero-grid">
  <div class="hero-text"><h1>{h1}</h1>
  <p class="lead">{lead}</p>
  <p class="fact"><b>{num}</b><span>{fact}</span></p>{extra}</div>
  <figure class="print"><div class="mat"><img src="assets/{img}" alt="{alt}" width="720" height="900"></div></figure>
</div></section>'''

def sec(h2, intro, inner, cls=''):
    i = f'<p class="intro">{intro}</p>' if intro else ''
    return f'<section class="{cls}"><div class="container g-sec"><div><h2>{h2}</h2>{i}</div><div>{inner}</div></div></section>'

def rows(items): return '<ul class="rows">' + ''.join(f'<li><b>{a}</b><p>{b}</p></li>' for a, b in items) + '</ul>'
def close(h2, text, href, label, extra=''):
    return f'<section class="close"><div class="container"><h2>{h2}</h2><p class="lead">{text}</p><a class="btn pri big" href="{href}">{label}</a>{extra}</div></section>'

# ---------- BTO ----------
DAYS = ['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun']
def week():
    # bars run 7am (top) to 7pm (bottom): 9am = 2/12, 6pm = 11/12, 5pm = 10/12
    out = ['<div class="week" role="img" aria-label="General works Monday to Saturday 9am to 6pm. Noisy works Monday to Friday 9am to 5pm. No works on Sundays and public holidays."><span></span>']
    out += [f'<span class="d">{d}</span>' for d in DAYS]
    n = 0
    for label, cls, days, end in (('General works', '', 6, 11 / 12), ('Noisy works', 'noisy', 5, 10 / 12)):
        out.append(f'<span class="k">{label}</span>')
        for i in range(7):
            n += 1
            out.append(f'<span class="c {cls}"><i style="--s:{2/12:.4f};--e:{end:.4f};--n:{n}"></i></span>' if i < days else '<span class="c off"></span>')
    return ''.join(out) + '</div><p class="legend"><span>9am to 6pm</span><span class="noisy">9am to 5pm</span><span class="off">No works</span></p>'

page('bto.html', 'BTO renovation rules', 'What HDB lets you change in a new BTO flat, when, and who must do the work. The 3-year toilet rule, permits, working hours and the walls you can never touch.',
hero('Renovating a new BTO flat: the HDB rules', 'What you can change, when you can change it, and who must do the work.', '3 years', 'Toilet wall and floor finishes in a new flat stay in place for the first three years, to protect the waterproofing.', img='plan-3d.jpg', alt='3D model of a BTO flat seen from above')
+ sec('The first years', 'The clock starts when you collect your keys.', '''<ol class="line">
<li class="now"><b>Key collection</b><small>Day one</small><p>Your contractor applies for any permits online. You can tile over the existing toilet tiles straight away.</p></li>
<li><b>Permit approved</b><small>Finish within 3 months</small><p>For a new flat, works must be done within three months of approval. For a resale flat it is one month.</p></li>
<li><b>Year three</b><small>Toilet finishes can change</small><p>From here, removing toilet wall or floor finishes is allowed, with a permit.</p></li></ol>''')
+ sec('When work can happen', 'Noisy works are hacking, drilling and removing finishes. No works on Sundays and public holidays, and no noisy works on the eve of major public holidays.', week())
+ sec('What needs a permit', 'Your contractor applies. HDB sends you an SMS when the application arrives.', rows([
  ('Hacking or changing a wall', 'Any wall, even a small opening. Walls with a reinforced concrete core are structural and stay.'),
  ('New floor finishes in wet areas', 'Replacing floor finishes or raising the floor level in the kitchen, balcony, bathroom or toilet.'),
  ('A new main door', 'On a fire escape route it must be half-hour fire-rated, with a door closer.'),
  ('Moving a door', 'Needs a permit, and the new opening cannot cut through a concrete wall.'),
  ('Air-conditioning', 'No permit when the flat’s electrical load can take it, which covers flats built after 1 January 1994 or upgraded under MUP or HIP.')]))
+ sec('Can and cannot', '', '''<div class="pair"><div><h3>You can</h3><ul><li>Lay new tiles over existing toilet tiles in the first three years</li><li>Build carpentry, paint and change lights</li><li>Replace living room and bedroom floors</li><li>Install air-conditioning through a BCA-trained installer</li></ul></div>
<div class="no"><h3>You cannot</h3><ul><li>Hack or drill the household shelter walls, or change its door</li><li>Touch structural walls, columns or beams</li><li>Remove toilet finishes before year three</li><li>Work on Sundays or public holidays</li></ul></div></div>''')
+ sec('Who must do the work', '', rows([
  ('Main contractor', 'Listed in HDB’s Directory of Renovation Contractors (DRC).'),
  ('Windows', 'A BCA-approved window contractor who is also on the DRC.'),
  ('Air-conditioning', 'A BCA-trained installer.'),
  ('Electrical and gas', 'A licensed electrical worker, and a licensed gas service worker.')]))
+ sec('Neighbours and the block', '', rows([
  ('Tell the neighbours', 'Ask your contractor to give notice before works start, most of all to the units beside, above and below.'),
  ('Lifts and corridors', 'No holding lift doors or keeping a lift for the job. Protect the lift and corridor floors.'),
  ('Debris', 'The contractor clears renovation debris. Bulky items go through the Town Council.')]) + SRC)
+ close('Plan the flat before anyone picks up a hammer', 'Upload your BTO floor plan, try layouts and finishes in 3D, and share it with us.', 'plan.html', 'Open the floor plan'))

# ---------- General rules ----------
page('rules.html', 'Renovation rules for any home', 'How to renovate a Singapore HDB resale flat, condo or landed house safely: contracts, payments, licensed trades, waterproofing and handover.',
hero('Renovation rules for every Singapore home', 'HDB resale, condo or landed. What to sort out before, during and after the works.', '1 month', 'An existing HDB flat has one month from permit approval to finish the works.', img='room-bedroom.jpg', alt='Finished bedroom with built-in wardrobe')
+ sec('Before you sign', 'Most renovation disputes start with a vague quotation.', rows([
  ('An itemised quotation', 'Every item with its size, material, finish and brand. “Kitchen cabinets” is not an item; “top and bottom cabinets, 3.2 m, laminate on plywood” is.'),
  ('Payments by stage', 'Tie each payment to finished work, such as hacking done or tiling done, never to dates. Keep the last part until handover.'),
  ('Who does the work', 'For an HDB flat the contractor must be on HDB’s DRC list. Ask who the subcontractors are.'),
  ('Warranty in writing', 'How long, for what, and how fast defects are fixed.')]))
+ sec('By type of home', '', '''<div class="scroll-x"><table class="g-table"><thead><tr><th scope="col">Home</th><th scope="col">Approval</th><th scope="col">Good to know</th></tr></thead><tbody>
<tr><th scope="row">HDB flat</th><td>HDB permit for walls, wet-area floors and main door</td><td>DRC contractor, set working hours, one month to finish a resale flat</td></tr>
<tr><th scope="row">Condo</th><td>The management (MCST) approves the works</td><td>Read the by-laws first: working hours, deposits, lift booking and what can change on the façade</td></tr>
<tr><th scope="row">Landed</th><td>Structural changes and extensions need plans from a qualified person</td><td>An architect or engineer submits to the authorities; interior finishes usually need no approval</td></tr></tbody></table></div>''')
+ sec('Trades that must be licensed', 'Cheaper unlicensed work can void your insurance and fail inspection.', rows([
  ('Electrical', 'A licensed electrical worker designs, installs and certifies new wiring.'),
  ('Gas', 'A licensed gas service worker for gas hobs, heaters and piping.'),
  ('Water supply', 'A licensed plumber for work on the water supply pipes.'),
  ('Windows', 'A BCA-approved window contractor. Window safety matters in a high-rise.'),
  ('Air-conditioning', 'A BCA-trained installer.')]))
+ sec('Wet areas', 'Leaks are the costliest fix in any home.', rows([
  ('Waterproofing first', 'In bathrooms and on balconies the waterproof layer goes on before the tiles, and turns up the walls.'),
  ('Ask for a ponding test', 'The floor is flooded and left, then checked for leaks below, before any tile goes on. Be there to see it.'),
  ('Falls to the drain', 'Floors slope gently to the floor trap so water never sits.')]))
+ sec('On site', '', rows([
  ('Neighbours', 'Notice before works, noisy works only in the allowed hours, and the corridor kept clear.'),
  ('Protection', 'Floors, lifts and anything staying in the home covered before hacking starts.'),
  ('Site visits', 'Visit at each stage. Hidden work, such as pipes and wiring, is hard to check later.')]))
+ sec('Handover checklist', 'Walk the home with the contractor before the last payment.', rows([
  ('Tiles', 'Tap each tile: a hollow sound means poor bonding. Check that edges sit level and the grout is even.'),
  ('Water', 'Run every tap and shower. Look for slow drains and damp under sinks.'),
  ('Power', 'Try every socket and switch, and the circuit breaker labels.'),
  ('Doors and carpentry', 'Doors swing and close fully, drawers run straight, hinges are tight.'),
  ('Paperwork', 'Permits, warranties, electrical certificates and receipts, kept together.')]) + SRC)
+ close('Put the plan on paper first', 'A clear plan makes a clear quotation. Draw your rooms and finishes in the floor plan tool.', 'plan.html', 'Open the floor plan'))

# ---------- Tiles ----------
STRIPS = [('calacatta', 'Calacatta marble', '600 × 1200'), ('terrazzo', 'Terrazzo', '600 × 600'), ('oak', 'Oak wood plank', '200 × 1200'), ('concrete', 'Grey concrete', '600 × 600'), ('sage', 'Sage matte', '300 × 600'), ('slate', 'Charcoal slate', '600 × 600'), ('white', 'Gloss white', '300 × 600'), ('beige', 'Warm beige', '600 × 600')]
rail = '<ul class="rail" aria-label="Tile samples">' + ''.join(f'<li><button class="strip" type="button" aria-pressed="{str(i == 0).lower()}" data-mat="{m}" data-name="{n}" data-size="{z}" style="--tile:url(assets/tile-{m}.jpg)"><span>{n}</span></button></li>' for i, (m, n, z) in enumerate(STRIPS)) + '</ul>'
sample = '<figure class="sample"><div class="mat"><img id="tileImg" src="assets/tile-calacatta.jpg" alt="Calacatta marble tile sample" width="480" height="480"></div><figcaption><span id="tileName">Calacatta marble</span><span class="muted" id="tileSize">600 × 1200 mm</span></figcaption><a class="btn" id="tileGo" href="ar.html?tab=tile&amp;mat=calacatta">Lay it in my room</a></figure>'
page('tiles.html', 'Tiles guide', 'Porcelain or ceramic, which slip rating for a bathroom, which size for which room, and how many boxes to buy. A tile guide for Singapore homes.',
hero('Choosing tiles for a Singapore home', 'Which tile, which size and which grip for each room, and how many boxes to buy.', 'R10', 'The slip rating to look for, at the least, on a bathroom or kitchen floor.', img='room-living.jpg', alt='Living room with a large-format marble-look floor')
+ f'<section class="tiles"><div class="container tiles-grid"><div><h2>Lay a sample on your floor</h2><p class="lead">Pick a sample, then see it at real size through your phone camera.</p>{rail}</div>{sample}</div></section>'
+ sec('Types of tile', 'Most homes here use porcelain on floors and ceramic on walls.', '''<div class="scroll-x"><table class="g-table"><thead><tr><th scope="col">Tile</th><th scope="col">What it is</th><th scope="col">Best for</th></tr></thead><tbody>
<tr><th scope="row">Porcelain</th><td>Dense, fired hot, absorbs 0.5% of water or less</td><td>Floors everywhere, bathrooms, balconies</td></tr>
<tr><th scope="row">Homogeneous</th><td>Porcelain with the colour all the way through, so chips hardly show</td><td>Busy floors, kitchens, corridors</td></tr>
<tr><th scope="row">Ceramic</th><td>Lighter and softer, absorbs more water, easy to cut</td><td>Walls, backsplashes</td></tr>
<tr><th scope="row">Natural stone</th><td>Marble, granite, slate; every piece differs</td><td>Feature walls and floors; needs sealing and care</td></tr></tbody></table></div>''')
+ sec('Grip for wet floors', 'Slip resistance is rated R9 to R13. The higher the number, the more grip.', rows([
  ('R9', 'Dry indoor floors: living room, bedrooms.'),
  ('R10', 'Kitchen and bathroom floors.'),
  ('R11', 'Shower areas, balconies and covered outdoor floors.'),
  ('R12 to R13', 'Wet outdoor areas and pool decks.')]))
+ sec('Sizes and where they fit', 'Sizes are in millimetres. Bigger tiles mean fewer grout lines but need a flatter floor.', rows([
  ('300 × 300', 'Bathroom floors: small tiles follow the slope to the drain.'),
  ('300 × 600', 'Bathroom and kitchen walls.'),
  ('600 × 600', 'Living rooms and bedrooms; the safe all-rounder.'),
  ('600 × 1200', 'Large, calm floors and feature walls. Needs a flat screed and a skilled tiler.'),
  ('200 × 1200', 'Wood-look planks that never warp in the humidity.')]))
+ sec('How many to buy', 'Buy everything from one batch, and keep a box for repairs.', '''<form class="calc" id="tileCalc" onsubmit="return false"><div class="fields">
<label>Room length (m)<input name="l" type="number" inputmode="decimal" min="0.1" step="0.1" value="4"></label>
<label>Room width (m)<input name="w" type="number" inputmode="decimal" min="0.1" step="0.1" value="3"></label>
<label>Tile size<select name="t"><option value="0.3,0.3">300 × 300</option><option value="0.3,0.6">300 × 600</option><option value="0.6,0.6" selected>600 × 600</option><option value="0.6,1.2">600 × 1200</option><option value="0.2,1.2">200 × 1200</option></select></label>
<label>Tiles per box<input name="b" type="number" inputmode="numeric" min="1" step="1" value="4"></label>
<label>Layout<select name="x"><option value="0.10">Straight, 10% extra</option><option value="0.15">Diagonal or herringbone, 15% extra</option></select></label></div>
<output id="tileOut" aria-live="polite"></output></form>''')
+ close('See the tile on your own floor', 'Lay any sample at real size in your room, or across a whole floor plan.', 'visualise.html', 'Try the AR visualiser'),
'''<script>
const strips = document.querySelectorAll('.strip');
strips.forEach(b => b.addEventListener('click', () => {
  strips.forEach(x => x.setAttribute('aria-pressed', x === b));
  const img = document.getElementById('tileImg'); img.src = 'assets/tile-' + b.dataset.mat + '.jpg'; img.alt = b.dataset.name + ' tile sample';
  document.getElementById('tileName').textContent = b.dataset.name; document.getElementById('tileSize').textContent = b.dataset.size + ' mm';
  document.getElementById('tileGo').href = 'ar.html?tab=tile&mat=' + b.dataset.mat;
}));
const tf = document.getElementById('tileCalc');
function tiles() {
  const v = Object.fromEntries(new FormData(tf)), area = (+v.l) * (+v.w), [a, c] = v.t.split(',').map(Number), per = a * c;
  const n = Math.ceil(area * (1 + +v.x) / per), boxes = Math.ceil(n / Math.max(1, +v.b));
  document.getElementById('tileOut').innerHTML = area > 0 ? `<b>${boxes} boxes</b><span>${n} tiles for ${area.toFixed(1)} m², including ${Math.round(v.x * 100)}% for cuts and breakage.</span>` : '<span>Enter the room size.</span>';
}
tf.addEventListener('input', tiles); tiles();
</script>''')

# ---------- Paint ----------
SHEENS = [('Matt', 0.05, 'Living rooms, bedrooms, ceilings', 'No shine, so it hides bumps in the wall. Marks are harder to wipe off.'),
          ('Eggshell', 0.18, 'Living rooms, bedrooms, corridors', 'A soft glow and easier to clean. The usual choice for a family home.'),
          ('Satin', 0.32, 'Kitchens, bathrooms, children’s rooms', 'Stands up to wiping and steam. Shows more of the wall’s flaws.'),
          ('Semi-gloss', 0.5, 'Doors, window frames, skirting', 'Hard-wearing and easy to wash. Brush marks show if it is rushed.'),
          ('Gloss', 0.7, 'Metal grilles, gates, trims', 'Tough and shiny. Too reflective for whole walls.')]
ladder = '<ul class="sheen" aria-label="Paint sheens">' + ''.join(f'<li><button type="button" aria-pressed="{str(i == 1).lower()}" style="--g:{g}" data-i="{i}">{n}</button></li>' for i, (n, g, w, t) in enumerate(SHEENS)) + '</ul><div class="sheen-out" id="sheenOut" aria-live="polite"></div>'
page('paint.html', 'Paint guide', 'Which paint sheen for which room, paint that copes with Singapore humidity, how to prepare walls and how much paint to buy.',
hero('Painting walls in Singapore’s humidity', 'Which finish for which room, paint that keeps mould away, and how much to buy.', '2 coats', 'Over a primer or sealer, two finish coats give an even colour that lasts.', img='photo-room.jpg', alt='Room with freshly painted walls and a feature wall')
+ sec('Pick the sheen', 'Sheen is how much light the paint reflects. More sheen, easier to clean, but every flaw shows.', ladder)
+ sec('Room by room', '', rows([
  ('Living room and bedrooms', 'Matt or eggshell, low-odour paint. Repaint without moving out.'),
  ('Kitchen', 'Satin or semi-gloss, washable, for oil splashes near the hob.'),
  ('Bathroom', 'Anti-mould paint in satin. Run the fan or open the window after showers.'),
  ('Ceiling', 'Flat white. It bounces light down and hides joints.'),
  ('Doors, frames and grilles', 'Semi-gloss or gloss enamel for wear and fingerprints.')]))
+ sec('Healthier paint', 'You will live with the smell longer than the painter does.', rows([
  ('Low VOC', 'Fewer solvents in the air. Look for low-VOC or zero-VOC on the tin.'),
  ('Singapore Green Label', 'Paints certified under the Singapore Green Labelling Scheme meet set limits for harmful content.'),
  ('Air it out', 'Keep windows open while painting and for a few days after, most of all in a nursery.')]))
+ sec('Prepare the wall', 'Most paint problems are wall problems.', rows([
  ('Treat mould first', 'Wash it off with a mould remover and let the wall dry fully. Paint over mould and it comes back.'),
  ('Fill and sand', 'Fill cracks and holes, then sand smooth.'),
  ('Seal or prime', 'New plaster and patched spots get a sealer so the finish dries evenly.'),
  ('Test the colour', 'Paint a large patch on two walls and look at it in the morning and at night.')]))
+ sec('How much paint', 'An estimate: check the coverage printed on your tin.', '''<form class="calc" id="paintCalc" onsubmit="return false"><div class="fields">
<label>Room length (m)<input name="l" type="number" inputmode="decimal" min="0.1" step="0.1" value="4"></label>
<label>Room width (m)<input name="w" type="number" inputmode="decimal" min="0.1" step="0.1" value="3"></label>
<label>Ceiling height (m)<input name="h" type="number" inputmode="decimal" min="2" step="0.05" value="2.6"></label>
<label>Doors<input name="d" type="number" inputmode="numeric" min="0" step="1" value="1"></label>
<label>Windows<input name="n" type="number" inputmode="numeric" min="0" step="1" value="1"></label>
<label>Coats<select name="c"><option>1</option><option selected>2</option><option>3</option></select></label>
<label>Coverage (m² per litre)<input name="k" type="number" inputmode="decimal" min="4" step="0.5" value="10"></label></div>
<output id="paintOut" aria-live="polite"></output></form>''')
+ close('Try the colour on your walls first', 'Change the wall colour in the floor plan, or on a photo of your room.', 'plan.html', 'Open the floor plan'),
'''<script>
const S = ''' + str([[n, w, t] for n, g, w, t in SHEENS]).replace("'", '"') + ''';
const sb = document.querySelectorAll('.sheen button');
function sheen(i) { sb.forEach(b => b.setAttribute('aria-pressed', b.dataset.i == i)); document.getElementById('sheenOut').innerHTML = `<b>${S[i][0]}: ${S[i][1]}</b><p>${S[i][2]}</p>`; }
sb.forEach(b => b.addEventListener('click', () => sheen(b.dataset.i))); sheen(1);
const pf = document.getElementById('paintCalc');
function paint() {
  const v = Object.fromEntries(new FormData(pf)), wall = 2 * (+v.l + +v.w) * +v.h - v.d * 1.9 - v.n * 1.5, area = Math.max(0, wall);
  const litres = area * +v.c / Math.max(1, +v.k);
  document.getElementById('paintOut').innerHTML = area > 0 ? `<b>${litres.toFixed(1)} litres</b><span>For ${area.toFixed(1)} m² of wall, ${v.c} coat${v.c > 1 ? 's' : ''}. Doors are counted as 1.9 m², windows as 1.5 m². Ceiling not included.</span>` : '<span>Enter the room size.</span>';
}
pf.addEventListener('input', paint); paint();
</script>''')

# ---------- AR visualiser guide ----------
page('visualise.html', 'AR visualiser', 'See furniture, appliances and tiles at real size in your own room through your phone camera, on iPhone and Android.',
hero('See it in your room before you buy', 'Point your phone at the floor and place a sofa, a fridge or a whole floor of tiles at real size.', '52', 'Furniture and appliances from brands sold in Singapore, at each maker’s listed size.',
 '<div class="actions"><a class="btn pri big" href="ar.html">Open the camera</a><a class="quiet" href="photo.html">Use a room photo instead</a></div>', img='room-living2.jpg', alt='Living room with a sofa and TV placed at real size')
+ sec('What you can try', '', '''<ul class="cards">
<li><a href="ar.html"><figure><img src="assets/room-living2.jpg" alt="Living room with a sofa and TV placed" width="640" height="480" loading="lazy"></figure><b>Furniture and appliances</b><span>Sofas, tables, beds, TVs, fridges and air-conditioners, by name and size.</span></a></li>
<li><a href="ar.html?tab=tile"><figure><img src="assets/tile-terrazzo.jpg" alt="Terrazzo tile sample" width="640" height="480" loading="lazy"></figure><b>Tiles at real size</b><span>Mark the floor, pick a tile and size from 300 × 300 to 600 × 1200, and see the joints.</span></a></li>
<li><a href="photo.html"><figure><img src="assets/photo-room.jpg" alt="Room photo with new floor and wall colour" width="640" height="480" loading="lazy"></figure><b>On a room photo</b><span>No AR? Snap the room and change the floor and walls.</span></a></li>
<li><a href="plan.html"><figure><img src="assets/plan-3d.jpg" alt="3D floor plan of a flat" width="640" height="480" loading="lazy"></figure><b>The whole flat</b><span>From your floor plan, in 3D, with a walk-through.</span></a></li></ul>''')
+ sec('How it works on your phone', '', rows([
  ('Android', 'Chrome opens the live camera. Tap the floor to place an item, drag to move, twist to turn, and keep editing as you walk around.'),
  ('iPhone', 'Safari opens Apple’s AR view. Each item appears at real size; move and turn it with your fingers.'),
  ('Tiles', 'Tap the four corners of the floor area, then choose the tile, size and grout colour.')]))
+ sec('For a good result', '', rows([
  ('Light', 'A bright room helps the phone find the floor.'),
  ('Texture', 'Plain shiny floors are hard to track; a rug or a few objects on the floor help.'),
  ('Move slowly', 'Sweep the phone across the floor for a few seconds before placing anything.'),
  ('Real size', 'Items open at real size. Pinching to resize is turned off so what you see is what fits.')]))
+ close('Ready to try it in your room?', 'Open the page on your phone; no app to install.', 'ar.html', 'Open the camera'))
print('pages written')
