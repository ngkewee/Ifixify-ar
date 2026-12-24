# I.Fixify website

- Who: I.Fixify, mainly a handyman company in Singapore; renovation second. Tagline: "Like it's our own."
- For: people in HDB flats and condos with something broken, and DIY buyers.
- Main action: pick the jobs and send them as one message (`handymen.html#job`).
- Signature: the 3D cutaway home on the home page. Tap a problem, the camera moves to it, and the page says what to check, if it can wait and who may fix it.
- Look: white pages, charcoal ink, brand yellow #FFC72C, Besley headings, Hanken Grotesk text (17px and up). Real photos for work and rooms.
- Facts: who may do which job follows PUB, EMA and HDB, checked December 2026. No invented prices, reviews, handymen or customers.
- Still to come from the owner: WhatsApp, phone and email (`site.js`), prices, working hours and areas, handymen (`team.js`), own job photos.

Content lives in `tools/pages.py` (`FAULTS` feeds both the home page and the tips). After editing run `python3 tools/pages.py && python3 tools/site.py`.
The home picture is rendered by `tools/home3d.py` (Blender's `bpy`), then cropped to `assets/home/`.
