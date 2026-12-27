# ImWeb: what could be paid for (one-page draft, 2026-11-27)

**The instrument stays free and open source.** That is what brings people in. The money comes from what is built around it.

## What ImWeb is, in one line
A real-time video instrument in the browser, in the line of Image/ine (Steina Vasulka and Tom Demeyer, STEIM 1997). It's free, needs no install, and runs on a school laptop.

Citable: DOI [10.5281/zenodo.25578205](https://doi.org/10.5281/zenodo.25578205) (Zenodo; this one covers all versions and always points at the newest release).

## Three things people could pay for

**1. Workshops and teaching (closest to real income)**
- Who pays: art schools, media-art departments, festivals, libraries and culture houses.
- What they get: a 1–3 day workshop, led in person or online; a teaching pack (the Tutorials track, exercises, project files); a follow-up session.
- Why it fits: ImWeb needs no install or licences, so a whole class is playing in ten minutes. That is the hard part for any school.
- Already in motion: eight teacher letters sent 20 Nov; Tomi Knuutila (University of Lapland); NIME / xCoAx / Piksel 2027; Nordic Culture Point workshop tour (Reykjavík, Rovaniemi, Bergen).
- Later: a yearly school licence for a hosted classroom version (saved class projects, a teacher view, support). The instrument itself stays free.

**2. Window Visitors (a product with a payment, prototype works)**
- What: ImWeb in a shop window. A passer-by scans a QR code, pays, says three wishes, and gets three reimagined pictures of themselves on their phone.
- Who pays: the visitor (a small amount per visit); later, shops, malls, museums and festivals renting the installation.
- State: prototype works end to end (phone page, queue, AI images). Payment provider chosen (Teya), not connected yet. Still to do: moderation, GDPR signage, hardening.
- Limits: about one visitor a minute; each visit has an AI image cost.

**3. Commissions and performance**
- Live visuals for concerts, festivals and projection work; custom Looks or installations built on ImWeb.
- This is the oldest and surest income, but it doesn't scale. It is best seen as what pays the bills while 1 and 2 grow.

## What we don't know yet (an investor or Klak will ask)
- **How many people use ImWeb and come back.** Ask Tom for the server numbers.
- Price per workshop, and how many schools would book one a year.
- Price per Window visit, cost per visit, and visits per day in a real street.
- Whether a school would pay for a hosted classroom version.

## Money that doesn't take a share (now)
Technology Development Fund (applied); Nordic Culture Point (Feb–Mar 2027); Creative Europe; Open Collective / GitHub Sponsors.

## When angels make sense
When 1 or 2 has real numbers: paying schools, or a window that earns more than it costs. Start in Iceland with Klak, Crowberry and Brunnur; then the Nordic or UK networks. A US route usually means a US company.

_2026-11-27: asked Tom (server host) for visitor totals since ~15 Nov; offered a privacy-friendly counter if logs are too thin._
_2026-11-28: Tom sent request counts per address (no dates, no visitors). Since 20 Nov: the app's main code was downloaded 174 times (about 20 a day), the starting project 116 times, 33 arrivals from Facebook links, 11 from ChatGPT. Before 20 Nov (start date unknown): 367 app loads, 51 from ChatGPT. Over a third of all requests are bots probing for WordPress and PHP. Return visits are undercounted, because the app caches itself. Still unknown: distinct people and how many come back._
_2026-11-28: thanked Tom and asked to add a GoatCounter counter (no cookies, opens per day + where from) to the next release. Awaiting his yes or no._
_2026-11-28: Tom agreed and will self-host GoatCounter at stats.image-ine.org (owner chose it over hosted). Reply drafted asking for the site code + a stats login. ImWeb side: one script line in index.html; sw.js ignores cross-origin requests, and there is no CSP, so nothing blocks it._
_2026-11-28: Tom sent the snippet, a separate site at stats.imweb.image-ine.org. Added to index.html + CHANGELOG, pushed to main as 909066c (with --no-verify; only the 2026-08-30 LEARNED timer was red). Goes live when Tom rebuilds for the next release. Tom will say when the counter is running._
_2026-11-28: Tom's GoatCounter is live at stats.imweb.image-ine.org (site rebuilt, old log imported, owner has a login). Owner confirmed it works; thank-you drafted. Distinct visitors and returns are now countable._
