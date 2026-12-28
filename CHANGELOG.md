# Changelog

All notable changes to ImWeb are documented here.
Format follows [Keep a Changelog](https://keepachangelog.com/en/1.0.0/).
ImWeb uses [Semantic Versioning](https://semver.org/): `MAJOR.MINOR.PATCH`

---

## [0.34.0] — 2026-12-28 — In Sight

*The AI State Generator was one blind shot: text in, values out, written over
whatever was live, with no way back and no way to say "a little darker". The
Narrator described patches by reading parameter names that no longer existed.
This release lets the AI see what it made, and gives the performer the moves
that were missing around it.*

### Added
- **AI State Generator: it sees, it refines, it starts from somewhere.**
  The panel under **Project → AI** was one blind shot: text in, values out,
  written over whatever was live. It is now four moves on one text box:
  - **New state** designs a look on a clean slate — every visual parameter goes
    back to its default first, so nothing left over from the previous patch
    breaks the new one — morphs it in like a State, then **looks once at the
    picture it made** and corrects a black, blown-out or flat frame.
    Sound, MIDI, projection mapping and your controllers are not touched.
  - **Refine** applies the text as ONE change to what is on screen ("darker",
    "slower, more blue"), judged against the current frame.
  - **Surprise me** shows the AI the picture and offers three next moves, one
    of them bold; clicking one applies it as a Refine.
  - **×3** makes New state return three different readings as thumbnails to
    choose between. Each one flashes on the output for a moment while its
    thumbnail is taken — an audition, not for mid-performance.
  - **Back** returns to what was there before the last change (press again to
    flip), and **Save** stores the look in the next free State **with the name
    the AI gave it**.
  - **Start from…** fills the box with one of twelve starting prompts, all
    answerable with nothing loaded; **＋** saves your own (per browser origin,
    like the GLSL presets).
  - **A look can move.** The AI may set up to four parameters moving on their
    own — a sine, triangle, saw or square wave, or a gliding random — each over
    a range it chooses, at no more than 3 cycles a second. It is an ordinary
    LFO or Random on the parameter's badge, so you can edit it there, **Save**
    keeps it with the State and **Back** undoes it. There is no extra control:
    "hold still", "slower", "let the hue drift" are **Refine** instructions.
    A New state now also takes the previous look's LFOs and randoms off the
    parameters the AI can write, for the same reason it resets their values;
    MIDI, OSC and gamepad bindings, the mouse, keys, the sound input and Fixed
    values are never touched.
  - "State generator sees canvas" joins Narrator and Coach under **⚙ API →
    Canvas vision**. It is on by default: it only looks when you press a button.
- **Speak a prompt.** A 🎤 button on the AI State Generator, and the one in
  Live GLSL's AI dialog, now share one dictation helper with two engines. The
  browser's own speech recognition is used where it answers. Where it does not
  — **Brave** ships the interface with the service switched off — a local
  speech model takes over automatically and is remembered: it works offline,
  downloads about 41 MB once, and the text arrives when you stop speaking
  (30 s at most). English. Dictation only fills the box; it never runs anything.

### Fixed
- **AI State Generator: looks that came out black, and a feedback vortex that
  never spiralled.** Found with a real model. The model is now told what the
  labels do not say — feedback needs *Blend* on and a feedback mode chosen;
  levels cut a dim camera picture to black; which feedback modes sink to black
  or burn out (measured) — and it is shown every parameter's factory default.
  Whether a frame is black is now measured rather than judged: a look that is
  still black after its check gets one more turn, told to undo instead of tune,
  and the line says plainly when the screen is still black. A Refine that puts
  the screen out is checked too. *Ink on paper* and *Pastel dream* now
  name the tool that makes them — an inverted edge drawing, which stays white
  paper in a dim room where a levels threshold measured pure black, and a
  duotone lifted to pale — and the model is told both recipes.
- **Surprise me threw the three ×3 thumbnails away.** Its three moves used the
  same row. They now have a row of their own under the thumbnails, and are
  cleared when you pick another thumbnail, since they were proposed for the
  picture that was up.
- **The AI Narrator never mentioned a kaleidoscope, a quad mirror, pixel sort,
  a colour shift, a layer blend mode or feedback drift.** It was reading eight
  parameter names that had since been renamed, which fails silently. It now
  reads the real ones, takes the blend-mode name from the parameter itself,
  and the Coach's own example no longer names a parameter that does not exist.
- **The Live GLSL mic did nothing in Brave.** It now falls back to the local
  model instead of telling you to type.

### Changed
- **AI State Generator calls cost far less on Anthropic.** The parameter
  reference is most of every call (about 48k tokens) and is now sent first, as
  a block Anthropic keeps for five minutes: New state's picture check, and any
  call within five minutes of the last, reads it back at the cache rate rather
  than paying for it again. The token panel shows how much of the last call
  was cached and prices cached tokens at their own rate. Claude Sonnet 5.6 and
  Opus 5.6 are in the model list with their prices; a new key starts on
  Sonnet 5.6.
- **Manta ray: the head fins grow out of the head.** The cephalic fins were
  flat sheets of one width hanging in front of the head, with a gap at the
  base. They are now flesh: thick where they leave the head beside the eyes,
  thin at the tip, their base lying along the head's own front edge. Rolled,
  they open out into the head at the root and narrow to the tip (horns, not
  rods); open, they turn into the feeding funnel over a soft root, not a hinge.

---

## [0.33.0] — 2026-12-26 — Menagerie

### Added
- **Tarsier.** A new animal in the 3D scene's **Creature** section: a small
  furred body clinging upright to a bamboo stem, a round head with two huge
  amber eyes, thin ears that turn on their own, long hind legs, fingers and
  toes with pads that wrap the stem, and a long bare tail propped against it.
  Seventeen movements — Cling, Doze, Stir and Groom at rest; Listen, Look
  round, Owl (the head turns right round to look behind), Scan and Peer;
  Climb, Circle, Leap and Bound (it springs to the second stem, turns in the
  air and lands feet first); Stalk, Snatch and Eat; Freeze. Hands and feet
  hold their places on the stem while the body moves; the pupils open and
  close with what it is doing.
- **Glaucus (the blue dragon).** A new animal in the 3D scene's **Creature**
  section: *Glaucus atlanticus*, the sea slug that floats belly up at the
  surface of the open ocean. A flattened body with a long tail, three pairs of
  arms, and on each a fan of fingers (cerata) in one row, long and short
  mixed; the sole blue and silver with a navy stripe down each side, the
  fingers deep blue to indigo points, everything turned to the deep silver.
  Fourteen movements — Float, Drift, Swell and Slack at the surface; Scull,
  Paddle, Wriggle and Dive; Fan, Ripple and Twirl; Feed; Ball (it curls up,
  arms folded and fans shut) and Flip (it rolls over and shows its silver
  back). The fingers trail every stroke of the arms and lag behind the swell,
  as things do in water.
- **Platypus.** A new animal in the 3D scene's **Creature** section: a
  low furred body on a spine that bends, a leathery bill that opens, a flat
  tail, webbed feet. Sixteen movements — Rest, Curl, Groom, Walk, Scurry,
  Explore, Dig on land; Float, Swim, Dive, Glide, Roll in the water; Forage
  and Chew; Startle and Alert. On land its feet hold their places on the
  ground; in the water the front feet row in turn with the webs spread.
- **⌥G steps the canvas mode backwards.** G cycles Camera / Pad / Locked /
  Draw / Warp forwards; Option+G goes back one. (⇧G stays the guided tour.)
- **A project carries its custom creature.** An imported `.imcreature` used
  to live only in the browser it was imported into, while the saved states
  stored its movements by number: opened on another machine, the same project
  recalled the base animal's own movements. The creature now travels inside
  the `.imweb` file and is back before any state is recalled. A project saved
  without one leaves the creature you have alone.

### Changed
- **Creatures are lit as they were designed.** The 3D scene's lights are a
  flat ambient and a key; the animals' looks were made under a soft sky light.
  Each animal now carries that difference as a fill of its own, so tops are
  brighter and undersides fall into shade as intended, with nothing else in
  the scene touched. It follows **Ambient**, which still takes the animal
  down to black.
- **Manta ray: light, not cracks.** The sunlight playing over its back was a
  net of thin sharp lines that read as cracked skin; it is now soft bands in
  patches that come and go (and cheaper to draw). The back is satin in some
  places and dull in others, and hazes blue-grey at a glancing angle, so the
  thickness of the body shows.
- **Peacock spider: real legs.** Each leg now has a spider's proportions: a
  stout coxa, the femur thickest and swelling in its middle, then thinner
  joint by joint down to a fine pointed foot (before, the short knee joint was
  the fattest part and the legs ended blunt). Joints are pinched a little
  deeper. The sparse leg hair, which stood off the skin as a haze of specks,
  is drawn out along each leg, and the white fluff on the face no longer
  stands in rows of dots.
- **3D Depth no longer pauses the first time a creature is in it.** The
  animal's depth and normal shaders are prepared while it loads, as its skins
  are.

---

## [0.32.0] — 2026-12-23 — Alive

### Added
- **⇧Q / ⇧A / ⇧Z step the layer sources backwards.** Q, A and Z cycle the
  Foreground, Background and Displace source forwards; hold Shift to go back
  one instead of all the way round. Suggested by Baldur.
- **Creatures: Skin Tiles, and no pause when you change skin.** A new row
  under Skin Source, **Skin Tiles**, sets how many times the picture repeats
  across the animal: 1 is one picture spanning it, higher gives smaller
  pictures (each next one mirrored, so they meet without a seam), below 1 a
  close-up of part of the picture. And choosing Chrome, Glassy or Video for
  the first time no longer stops the picture: every skin is now prepared while
  the animal loads, so a skin change in mid-performance is instant (measured:
  a pause of 0.2–0.4 s on a normal day, up to 4 s the first time on a
  machine, now none). The price is paid when an animal first appears, which
  takes about half a second longer.
- **Two more creatures: Jellyfish and Peacock spider.** In the 3D workspace →
  **Creature** → **Animal**, the jellyfish (15 movements, from Sleep and Drift
  to Bloom and Fountain) and the peacock spider (19, from walking and jumping
  to its courtship: Semaphore, Raise fan, Fan wag, Dance) join the other eight.
  They had been held back as too heavy to draw; measured again, the jellyfish
  costs about what the centipede does, and the spider was brought down to that
  with lighter fur (three layers instead of five — the same look but for a
  speckle in the hair).
- **Creatures, closer to life.** The jellyfish's long hairs now move like
  something in water: below the flare at the bell each hair curves back down
  instead of standing out straight, and each part of it turns later than the
  part above, so the tips trail (the bundle used to open and close like a
  cone of rods). The Parotia's breast shield is a plate on the front of the
  breast, bronze-green turning blue at a slant, instead of a rainbow collar;
  its black is matte velvet, the neck no longer a tube, the legs dark. The
  peacock spider now stands further back, so its jumps stay in the picture.
- **Controller: Growth activity.** How much of a Growth colony is growing
  right now drives any other control: right-click a control → **Growth
  activity** (badge GRW). Near 1 in a boom, near 0 in a crash, eased over a
  third of a second and ranged against its own recent peak so it fills the
  range at any setting. With the Fairy rings Look a driven control swung
  100 → 3 → 100 → 1 over 70 seconds (measured in the app). Thread engine
  (Curves) only — the other Growth engines grow on the GPU and keep no count.
- **Growth: families compete for the food (Curves).** With Mutation and Food
  both on, a family's thickness is also its way of living: thick threads grow
  a little faster and eat more, starve on ground where fine ones still live,
  and fork half as often; fine threads are slower, thrifty and bushy. No new
  control. Measured over five random starts of six minutes: in four, thick and
  fine families each dominate at different times (the average thickness of the
  growing threads swings from about −0.7 to +0.9 of its range, one full swing
  in roughly five minutes); in one, fine families held throughout. Part of
  each swing is chance — which family happens to survive a crash. The first
  cut had no forking cost and thick simply won.
- **Growth Look: Fairy rings.** Mycelium with Mutation and Food and a Pen
  fade, tuned and measured: growth runs as arcs that sweep outward over fresh
  ground, starve behind themselves and return when the ground has recovered,
  coloured by family. Growing tips swing between about 300 and 50 every 20–30
  seconds and the piece keeps living (six random starts, three minutes each).
  Two changes to Food came out of tuning it: most starving tips now die rather
  than all going dormant (dormant ones piled up to the 3,000-tip limit and the
  waves died away), and a colony down to its last few tips is re-sown by a
  spore of the last family to starve, so Food never ends in an empty frame.
- **A visit counter.** imweb.image-ine.org now counts page opens with
  GoatCounter, hosted by Tom Demeyer on the same server
  (stats.imweb.image-ine.org). It keeps only the number of opens per day and
  the site people came from: no cookies, no addresses, nothing about any one
  person. It doesn't count on localhost, so development and the preview build
  stay out of the numbers.
- **Growth: Food (Curves) — an energy budget, a prototype.** The ground now
  holds food. A growing thread eats what it crosses and the ground recovers
  slowly; rich ground makes threads fork more, and on ground eaten bare a tip
  goes dormant until it has recovered, then wakes with its neighbours. Food
  (Advanced, Curves only) is how much there is: 100 = unlimited, the engine
  exactly as before (verified bit for bit); lower = scarcer. Around 30–60
  growth comes in a bigger boom and a crash; near 10 it is starved — sparse,
  slow, and still growing long after an unlimited colony has stopped (measured:
  tips alive at 60 s, 22 against 0). It shows best with a fade (Pen): faded
  ground is recolonised in waves, about every 20 s at Food 30. The second idea
  taken from the ALIEN artificial-life simulator, after Mutation.
- **Growth: Mutation (Hyphae and Curves) — lineage, a prototype.** Each
  growing thread now carries a tiny genome: a colour, a wiggle (how straight
  or meandering it runs), a branch rate and — in Curves — a thickness. A
  thread that keeps growing passes it on unchanged; a fork passes it on with a
  small random change, so the colony splits into families that drift apart in
  colour and habit: thick straight sparse ones beside fine wandering bushy
  ones. Each Plant founds a new family; each tip a pen stroke sprouts founds
  its own. Mutation (Advanced, Hyphae and Curves only) sets how big the change
  at a fork is; at 0 lineage is off and both engines are exactly as before —
  verified bit for bit against the previous build. With Mutation on, threads
  are drawn in their family's colour (Hue spread and the age fade still apply
  on top, and saturation is at least 60%); a family keeps its genome while
  Mutation is at 0 and shows it again when it comes back. Raising Mutation on a
  colony that is already growing works at once: its threads join in as one
  family per colony and diversify from there. Curves is where it
  reads best — free angles and tapering lines; Hyphae stays a one-pixel grid
  of 45° steps by nature. The first cut had a curl gene (a steady turn), which
  wound threads inward into spirals; wiggle replaced it. The idea comes from
  the evolved creatures of the ALIEN artificial-life simulator.
- **Creature files: make, save and share your own creatures.** In the Creature
  panel, **Export…** saves the animal on screen as a `.imcreature` file — its
  movements and colours as plain numbers and names. Edit it in a text editor
  and load it with **Import…**: the animal it is built on takes on your
  movements and colours until you click **Remove**. A creature file holds no
  code, so one from a stranger is safe to try; it can re-choreograph and
  re-colour an animal ImWeb has, not bring a new body. One custom creature is
  loaded at a time and it stays in the browser; Display States remember the
  animal and movement number, not the file. **How to make a creature** opens a
  new guide, *Making creatures*, which also says where to find and share them.
  An example, *Blue Pods*, is in `public/Creatures/`.
- **Creatures in the 3D scene**: eight procedural creatures — Octopus, Centipede,
  Cobra, Cuttlefish, Manta ray, Parotia (bird of paradise), Feather star and
  Pods (a string of swelling, many-eyed balls with simulated hair) —
  as a moving object in the 3D scene. Open the 3D workspace → **Creature**,
  switch it on and pick an **Animal**. It shows wherever 3D Scene is routed,
  and its shape reaches 3D Depth. Each animal has its own skeleton and its own
  list of **Movements** (8 to 26 of them); every movement loops without a seam
  and the animal glides from one into the next over one loop. **Creature
  Advance** plays the whole list as one piece (Next), picks at random, or
  stays on one movement (Off), after **Creature Loops** loops each. **Creature
  Speed** runs from still to twice its natural pace. **Skin**: Soft is the
  animal's own skin with its colours, markings and fur; Chrome and Glassy keep
  the body and the movement and replace the surface; **Video** wears any source
  chosen in **Skin Source** — the camera, a movie, the draw layer, a mix bus —
  wrapped onto the body from three sides so it sticks to the skin as the animal
  bends and stretches (one picture spans the animal; the 3D Scene itself is
  refused, as it would feed back). **Creature Size**, and
  Transform (position, rotation, spin, scale) moves it as it moves the object.
  The creature replaces the scene's own object unless **Show Object** is on;
  models M2–M4 are never hidden. All ten controls take LFO, MIDI and OSC like
  any other row, and Display States and project files save them — a state can
  recall "Cuttlefish, movement 26, Chrome".
  The animals are the ones on the creature test page
  (`tools/creature/creature.html`), run by the same engine file
  (`tools/creature/engine.js`), so what is judged there is what plays here. The
  code for an animal is fetched the first time it is chosen, and nothing of the
  feature loads until Creature is first switched on. The first time an animal
  appears on a machine the picture pauses for one to two seconds while the
  graphics driver builds its skin shader (its shaders are prepared in the
  background first, which cut that pause to under half, measured); after that
  the driver remembers, and going back to an animal already used in the
  session is instant. (The jellyfish and the peacock spider came later — see above.)
- **ImWeb Remote: Tilt.** The phone or iPad's motion sensors are now three
  controllers. In ImWeb, right-click a control → **Tilt X** (toward / away from
  you), **Tilt Y** (left / right) or **Compass** (turning on the spot); on the
  remote, hold the new **Tilt** button and move the device. It only sends while
  the button is held, so a phone put down drives nothing. A quick tap latches
  it on instead (the button shows **Tilt ●**), leaving both hands free for the
  faders; touch it again to let go. Like the faders it is
  relative: the values move from the pose you grabbed the device in and stay
  where you left them, so pressing Tilt never jumps a parameter. 90° of tilt or
  180° of turning covers the full range. Phones give their sensors only to a
  secure page, so this needs a one-time setup: `node tools/remote-cert.mjs`,
  restart the relay, and follow what it prints (install its certificate on the
  device once, then open the `https://…:8443/` address). The plain address
  works as before, without Tilt.
- **ImWeb Remote: Shake and Mic.** Two more sensors from the phone or iPad, as
  controllers in the right-click menu. **Shake (Remote)** is how hard the
  device is being moved: a flick is a pulse that falls back in about a third
  of a second, steady shaking holds a level, and a device held still sends
  nothing. It rides on the Tilt button — hold or latch Tilt and the device
  sends both. **Mic (Remote)** is the device's microphone level, scaled like
  ImWeb's own Sound controller: tap the new **Mic** button on the remote to
  switch it on (the browser asks once) and again to switch it off. Only the
  level is sent, about 30 times a second; no sound leaves the device. Both
  need the secure address, like Tilt.
- **ImWeb Remote: North — a true compass.** A new controller in the
  right-click menu, **North (Remote)**: which way the top of the phone or
  iPad points on the real compass. Unlike **Compass**, which counts how far
  you have turned since you engaged Tilt, North is absolute: the same
  direction in the room gives the same value every time. Facing north is the
  middle of the range, east of it goes up and west goes down; the value
  wraps only at due south. It rides on the Tilt button, like Shake.

### Changed
- **Your MIDI map now stays when you change Display State.** A state used to
  carry its own copy of every MIDI, OSC and gamepad assignment, so going to
  another state dropped the map and everything had to be learned again. The
  map now belongs to the desk: recalling a state changes the look and its
  LFOs, Randoms and other generators, and leaves every assignment — with its
  range, table and slew — where it is. New states no longer store assignments;
  the bank does, so a bank file still carries the map to another machine.
  - *Older states* still hold their own maps. Recalling one adds any
    assignment the desk does not have yet; it never moves a parameter you have
    already assigned, and never puts a second parameter on a knob in use.
  - If a state has an LFO on a parameter you have since assigned to a knob, the
    LFO plays while that state is on and the knob returns when you leave it.
  - With Pickup on, a fader waits to be moved through the new value after a
    recall, as it does after a page change, so the value does not jump.
  - A bank with no map of its own no longer clears the desk when you load it.

### Fixed
- **Selected option buttons are easier to read.** The chosen option in a
  button row (blend modes, LFO shapes) and a pressed key on the virtual
  keyboard were yellow text on dark yellow, a contrast of 2.6:1. They now sit
  on the same ground an active row uses, 6.0:1. The active cue slot's number
  goes from 4.4:1 to 4.65:1.
- **The Cobra moves cleanly.** Hurry no longer shakes. Going into Coil and
  between Slither and Hurry, it now crawls instead of gliding sideways across
  the floor. Bluff's two strikes flow from wind-up into lunge without a stall.
  Swim → Hiss (and similar changes) no longer shake on the way. A one-frame
  flash where joints flew off when changing into Coil is gone. In Hood, Sway,
  Hiss, Strike and Bluff the raised hood and head now turn to face the camera
  (up to about 75° either way), and follow it as the camera orbits. For every
  creature, a joint whose angle passes half a turn no longer whips the long
  way round.
- **3D Depth with Transparent Background on** kept every earlier frame: the
  depth map was never cleared, so it filled up with old silhouettes of whatever
  had moved (measured: 12,941 px of "depth" behind a 1,783 px shape). It is
  cleared every frame now, as it always was with the background off.

---

## [0.31.0] — 2026-11-23 — In Play

### Added
- **ImWeb Remote**: ImWeb's own remote, a page opened in Safari on a phone or
  iPad on the same Wi-Fi. Run `node tools/osc-relay.mjs` and open the address it
  prints. The page shows the current bank's Display States as big named tiles
  (the active one lit, one row, the rest under **More…**) and up to 4 pages of
  12 controls placed by right-click → **Remote page 1 2 3 4**, saved with the
  project. The layout is made in ImWeb only, never on the phone. Pages switch
  by tapping tabs at the bottom, never by swiping; a page can be named
  ("Drums", "Ending") with right-click on anything on it → **Page n name**,
  and its tab says that. A page is 12 slots: one row
  of thin strips on an iPad in landscape, 6×2 in portrait, 4×3 on a phone.
  Controls show their real names and units: faders that never jump on touch
  (the same finger travel on every device), knobs (automatic for anything in
  degrees, else right-click → **Shown as Knob**), toggles, triggers and option
  buttons. Knobs and buttons take half a slot. **Spring** (same menu row): let
  go of a fader or knob and it glides back to where your finger landed in
  about 0.15 s — throw-and-return, playable without looking. A long
  list, such as a source, is a picker: the current option named big, ◀ ▶ to
  step, and a tap opens a grid of every option. A movie deck's clip picker
  shows the racked clips by name: right-click a clip in the rack → **Clip
  picker on the Remote**. Any key in the keyboard help (?) can go on a page as
  a button the same way, e.g. K Keyer. **⌨ Keys** opens ImWeb's performance shortcuts (K Keyer,
  V Camera, B Blend…) and any key bound with Key..., as named buttons. They
  are pressed through ImWeb's own shortcut handler, and nothing that saves,
  opens or resets is offered. It
  stays in sync both ways, so recalls, Looks and the AI move the phone's
  controls. It needs no layout work and no app install. The relay now also
  serves the page and passes messages between browsers. New OSC address
  `/imweb/state/<n>` recalls a Display State (`/imweb/preset/<n>` loads a
  bank, as before). `tests/audit-remote.mjs`.
- **OSC feedback reports where a control was SET, not where it is gliding.**
  On a slewed parameter, OSC feedback used to send the moving value, so a remote
  fader jumped back when you let go and then crept. It also kept sending ever-
  smaller changes for half a minute: 20 msg/s on a parameter nobody touched.
  Feedback now sends the slew target, within the row's own min/max fields and
  with invert undone. MIDI feedback, OSC feedback and the Remote now share one
  rule for this (`surfaceNorm` in controlInput.js). An inverted toggle's MIDI
  pad no longer lights backwards.
- **MIDI Feedback** (Sources › Live In, beside Pickup; on by default). ImWeb
  now sends every MIDI-bound control's value back to the surface, so MIDI
  Designer, motorised faders and LED rings follow whatever moved it: a Look, a
  Display State, the AI, a file load, a page switch. Toggles light their pad,
  option buttons light the selected one, and a fresh surface gets the whole
  desk the moment it connects. It sends only what changed, about 30 times a
  second, and never answers a control with its own move, so a knob is not
  pulled under your finger. Before this, only Display State recall sent
  feedback, and only for plain CC faders. `tests/audit-midi-feedback.mjs`.
- **Explain this** — on every control's right-click menu. A small window says in
  plain language what the control does, with an example in real values, what
  to expect and what it does not affect, plus its current value. Every Audio
  control and the core video controls have a written explanation (100 in all,
  offline). Any other control gets one from the AI provider, if one is set up,
  built only from the control's own range, default, panel and manual text,
  marked as AI-generated, and kept so it is asked once. With no provider it says
  so and sends nothing. Monitoring, which takes no controller, now has a menu
  too, holding only this item. `tests/audit-explain.mjs` fails if a written
  explanation names a control that does not exist, or if an Audio control has
  none.
- **Vectorscope: Phosphor Beam** (Sources › From the Signal › Vectorscope).
  The trace now behaves like a real tube's beam: where it moves slowly it
  burns bright, where it races it goes faint, so a figure gets depth and
  glowing turning points. **VScope Beam** sets how strong that is (0 is the
  old flat line). Works in Lissajous, Goniometer, Polar and Phase Space.
- **VScope Spin** turns the whole picture (degrees per second, either way);
  with a long Trail the turning figure paints rosettes. **VScope Freeze**
  holds the figure still while Spin and Trail keep moving. Both can take a
  controller — an LFO or the Step Sequencer can play them.
- **Two sound colours** in VScope Color: **Level** (quiet blue, loud red) and
  **Pitch** (low red, high violet), gliding with the sound.
- **VScope Look** — four named starting points: Phosphor, Rosette, Ember,
  Mandala. A Look sets every Vectorscope control.
- **Playheads on the Tape.** A line shows where the Playback zone is reading,
  and a yellow mark shows where the Grain Player is pointed.
- **Three more playheads** (Audio › Playheads). Heads 2, 3 and 4 read the same
  Playback zone, each with its own Run switch, Rate (−4 to 4, so its own speed
  and direction) and Level. They start at half speed, backwards and double
  speed. Each has its own numbered line on the Tape. This is LiSa's idea of
  several hands on one stretch of buffer.
- **Freeze** (Audio › Stretch). Holds one moment — the start of the Playback
  zone, one Window long — as a steady drone that fills the Stretch zone.
- **Undo Tape** (under the Tape). Takes back the last Render, Stretch, Freeze
  or Normalize, exactly. Press it again to redo. One level; spans longer than
  four minutes are not kept.
- **Step Sequencer** — a new controller type, in the controller menu beside
  Random. Up to 16 steps drive any parameter. Right-click its SEQ badge to
  edit: draw the steps with the pointer, click a dot to skip a step (a skipped
  step holds the value before it), and set Steps, Rate or Sync to BPM, Chance,
  Glide, Direction (Forward, Reverse, Ping-pong, Random) and Evolve, which
  lets the row drift a little each time round. It is saved with states, banks
  and projects like any controller.
- **The scale menu is grouped** — Major & minor, Modes, Five & six notes,
  Coloured, Intervals, Microtonal & just, Series.
- **Colorizer** — a new effect (Effects → after Duotone) that cuts the picture's
  brightness into 2–16 bands and gives each band its own colour: the analog
  video colorizer, and the alien point of view in *Liquid Sky*. Seven palettes
  (three Liquid Sky sets sampled from stills of the film, Thermal, Rainbow,
  Cosine, Duotone), Softness from hard steps
  to a smooth gradient, Shift to move the colours through the bands (an LFO on
  it loops seamlessly), Rim for the film's thin bright outlines along band
  edges, and Speed to cycle them on their own. Off by default.
- **YouTube links** — the About box links to the ImWeb YouTube channel
  (@imweb.instrument), and the README gets a YouTube badge and a link to the
  77-second showreel.
- **Link previews** — the page now carries a title, description and Open Graph
  tags with a 1200×630 picture (`public/og-image.jpg`), so links to the site on
  LinkedIn, Facebook, Hacker News and chat apps show ImWeb with a picture. Before,
  scrapers picked a random panel heading ("Response Curves") and no image.
- **Audio: one switch.** Audio On now also opens the input. The Mic toggle is
  armed by default and the device opens when you start the engine — nothing is
  opened when the page loads. The input picker sits directly under Mic in the
  Audio tab (it used to exist only in Sources › Sound) and the chosen input is
  remembered. If the remembered input is not plugged in, the default is used and
  the status line says so. The Tape, Audio On, Mic, Input and Monitoring are
  pinned at the top of the Audio tab and are never folded away.
- **A big Tape.** The Tape is 220 px tall instead of 84, and ⤢ opens it as a
  window you can drag and resize as large as the screen allows. Scroll to zoom
  at the pointer, drag the empty waveform to pan, double-click to see the whole
  tape (or double-click a zone to zoom to it). A zoom asks the engine for new
  detail rather than enlarging what it had. A time ruler runs along the bottom.
- **Play the zones on the Tape.** Rec, Play and Spectral each have a handle in
  their own lane along the top: drag the middle to move a zone, an edge to
  resize it. The sliders follow, and controllers, MIDI and states still work,
  because a drag writes the same parameters they do.
- **Spectral Writer: 26 more scales** (36 in all) — the missing modes
  (Phrygian, Lydian, Mixolydian, Locrian, Melodic minor), Blues, Hungarian
  minor, Double harmonic, Phrygian dominant, Hirajoshi, In-sen, Messiaen 3,
  Fifths, Octaves; microtonal Quarter-tone, 19- and 31-tone equal, Slendro,
  Pelog, Just major, 7-limit just and Bohlen-Pierce; and four series —
  Subharmonic, Odd harmonics, Stretched harmonics and Mel (spaced as the ear
  hears). Added after the first ten, so saved projects keep their scale.
- **Spectral Writer: Slow ×.** Renders the picture that many times too high
  and that many times shorter, so playing it back at Rate 1/× gives the full
  length at the pitch Root says. This is the "render high, then slow it down"
  trick as one control.
- **Stretch** — a new section in the Audio tab. Makes what the Playback zone
  is set to 2 to 100 times longer without changing its pitch, written into its
  own zone on the tape (the PaulStretch method: long overlapping slices with
  scrambled phases, so it stays smooth at any amount). **Window** sets the
  grain — short keeps the rhythm, long is a wash. Renders about four times
  faster than it plays, can be cancelled, and gives the same result every time.
  The Stretch zone has its own handle on the Tape.
- **Normalize** (Playback Zone) — brings the Playback zone's stretch of tape
  to the level set by **Normalize To** (0 to 1, default 0.9). One gain for the whole zone and both channels, so
  the dynamics and the stereo balance are kept. Silence is left alone.
- **Spectral Writer: Tilt.** Gives each row its own speed. Above 0 the high
  rows play the picture once across the zone while the lower rows run faster
  and repeat it — the lowest up to 8 times at 1 — so you hear the same picture
  as a canon at every speed in between. Below 0 it is the other way up: the low
  rows play once and the high rows repeat. Nothing is cut off and the zone is
  full from start to end.
- **Live tab** — a new first tab that shows only what is in play right now:
  the three layer selectors, a Recent stack, and every parameter that has a
  controller, grouped under the same section names as the other tabs and in
  the same order. Recent holds the last eight controls you moved by hand,
  newest on top; touching one that is already there does not move it, and it
  stays through a state recall. Click its heading to clear it. Panels of sources that nothing routes are left out, and
  so is anything whose own on-switch is off. The rows are the ordinary rows,
  so a change here is a change there. Click a section name to go to its home
  tab. A row stays for eight seconds after it stops qualifying, so a value
  dragged back to its default does not disappear under your hand.
- **Router** — a floating window (R, or ▦ in the top bar) with a small live
  picture of every source and mix bus, in the same order as the Layers menu.
  Click a picture to send it to the layer chosen at the top (FG, BG or DS);
  Shift-click sends to Background and Option-click to DisplaceSrc. Tiles
  show which layers they feed. A source that nothing uses is dimmed and shows
  its last picture or none, because the instrument does not render it until it
  is routed. The pictures cost nothing while the window is closed.
- **Hover to play** — hold ⌥ (Option) and scroll to change the control under
  the pointer without clicking. Sliders already did this; lists, switches and
  the Live strip's slots now do too (a list moves one entry per notch, a
  switch goes on with scroll-up and off with scroll-down). Press L to start
  MIDI learn for the control under the pointer; over a Live-strip slot it
  learns the slot, so the knob follows whatever the slot holds.
- **Back to where I was** — Backspace returns to the look that was live just
  before the last state recall, with your unsaved changes and controllers as
  they were, morphing like any other recall. Press it again to return, so two
  looks can be flipped between. The snapshot is kept in memory only: it is
  not a state and is gone on reload.
- **Look pads** — in the wide layout, the strip under the monitor shows every
  stored state of the bank as a large pad with its picture and name, and a
  ↩ Back button. A pad recalls exactly as its tile in the state bar does.
- **Live strip** — eight slots at the foot of the control panel for the few
  controls a patch is played by. Right-click any control and choose "Pin to
  strip" to add it; drag a slot sideways to change the value (Shift for fine),
  click to flip a switch or step a list, ✕ to clear. Each saved state keeps its
  own eight, so recalling a Look brings its controls with it. Right-click a
  slot's number to map a MIDI knob to the slot itself: that knob then plays
  whatever the slot holds, in every state.
- **Wide controls** — while the output is on the second screen (ghost mode),
  the control window now uses its whole width: Sources, Mix, Effects and
  Output stand side by side in signal-flow order, each scrolling on its own,
  with Live (or Audio, Project, a workspace) in the first column and the
  output spy as a small monitor on the left. A section opens by itself when
  something in it comes into play; one you close by hand stays closed. The ▥
  button in the top bar
  turns this off and on; the choice is remembered. Needs a window at least
  1100 pixels wide.
- **Tab shows the Live page** — in fullscreen, hold Tab and the Live page lies
  over the picture; release and it is gone. A short tap leaves it up until the
  next Tab. Out of fullscreen, Tab flips between the Live tab and the tab you
  were on. Tab still works as usual inside text fields and the shader editor.

### Fixed
- **The OSC relay (`tools/osc-relay.mjs`) starts on a fresh clone.** It imports
  `ws`, which was never listed in `package.json`, so `npm install` didn't
  install it, and the relay (and the ImWeb Remote it serves) crashed on startup
  everywhere except on a machine that already had `ws` lying around. `ws` is now
  a dependency.
- **Vectorscope trails now fade all the way to black.** Long trails used to
  leave a permanent grey ghost of everything ever drawn, and silence burned a
  bright dot into the centre.

---

## [0.30.0] — 2026-11-18 — Coming Apart

### Added
- **Pictures in the manual** — the Full Manual now has 18 screenshots: the
  window with its areas numbered, a parameter row, the controller menu, the
  state bar, the Layers section, and example pictures of the new 3D shapes,
  Shatter, SDF Looks and Color 2 gradients. Quick Start, Quick Reference and
  Try This First each carry one or two. The in-app manual window shows them,
  and they print. The manual also gained sections for Shatter, SDF Looks,
  Splat World's Scatter and Surface, the SOLO pill and the Tutorials track.
- **Pictures in the guided tour** — 24 tour steps now show a picture: the
  window, a parameter row, the assignment menu, the Layers section, Rutt-Etra,
  SDF Looks, and the result of 18 of the 20 tutorials. Click any picture, in
  the tour or the manual, to see it at full size; click again or press Escape
  to close it.
- **Splat World and Reimagine in the manual** — the Reimagine panel, and one
  still shown as its AI Depth map, as Splat World points, as a Surface and
  beginning to Scatter. The README shows the window and four example pictures.
- **A basic-shape state shows its shape** — recalling a state that was saved
  with a basic 3D shape now removes a model that is loaded, instead of leaving
  it on screen. States from before this flag existed are left alone.
- **States remember their movie clip** — saving a state now keeps which
  library clip each deck is showing, and recalling it cuts to that clip,
  loading it into the rack if needed. A deck the state saved switched off is
  left alone. States saved before this keep working but do not switch clips
  until they are saved again.
- **Nine new 3D shapes** in the Geometry menu — Möbius, Klein Bottle, Shell
  (surfaces), Spring, Supershape, Star, Knot 3·7, Teapot (complex) and Gem
  (a faceted icosahedron). All sit in the same frame as the basic shapes.
- **SDF Looks** — a new **Look** menu at the top of the SDF panel loads a
  complete, tested setting: Default, Lava Lamp, Crystal Balls, Coral, Lattice,
  Video Helix, Bubbles and Amethyst. A Look sets every SDF control and switches
  SDF on; it leaves Source, Refract Src and Detail as they are. Crystal Balls
  and Bubbles want something on Refract Src.
- **SDF shapes can differ, blend and cast shadows** — **Variation** gives each
  shape (and, with Tile on, each cell) its own size and place; **Morph** blends
  each shape into Shape B; **Shadow** (in Light) lets shapes shade each other.
- **SDF glass you can see through** — **Solid Glass** (in Glass) bends the
  picture through the whole shape, so a ball shows the background small and
  upside down, and Hue/Sat tint the thick parts more than the thin.
  **Dispersion** splits it into colour fringes. Both need Refract above 0.
- **SDF can twist, grow and move in new ways** — **Warp Type** adds **Organic**,
  a layered, grown-looking surface, beside the old Ripple; **Twist** turns the
  shapes more the higher they go; **Motion** adds **Lissajous**, **Swarm** and
  **Pulse** to the old Orbit. All default to the old behaviour.
- **Color 2 gradients: Angle, Bands, Steps, Path, Scroll and Conic** — the
  gradient can be turned to any angle, repeated as stripes or rings, cut into
  flat steps, sent round the colour wheel (**Path** = Rainbow) and set moving
  (**Scroll**). **Conic** is a new sweep round the centre. The gradient is now
  drawn at output size without visible banding, and blends without a grey
  middle between opposite hues, so existing gradients look slightly cleaner.
- **PMaskSrc reaches every source** — Particles can now use Growth, Volume,
  Shader Code, AI Depth and Splat World as a mask, which the menu had left out.
- **Depth recovers after a failed run** — one failed estimate used to stop depth
  until the page was reloaded; the depth worker now restarts and tries again.
  Loading a Reimagine Look also keeps your DepthOn setting instead of resetting it.
- **Splat World can draw a solid surface** — new **Draw** (Points / Surface).
  Surface is the same world and camera (Sway, Orbit, Tilt, Dolly, Fly, Morph)
  as one closed skin with the image at full resolution, stretching over the
  holes Points leaves behind near things. New Look: **Surface world**.
- **Splat World can come apart** — new **Scatter**, **Shape** and **Flow**.
  Scatter releases the points into a strange attractor (Shape: Thomas, a braided
  knot, or Aizawa, a shell with a column through it) at the speed Flow sets; in
  between, the picture bends and breathes along the flow. Back at 0 the points
  come home — to the *next* image if a fade ran while they were out, so one
  picture dissolves and another assembles. The form sits where the camera
  orbits, so Orbit, Dolly and Fly go around and through it. While points are
  out the world is drawn as Points, whatever Draw says.
- **Splat World can dissolve on its own** — new **FadeScatter**: the fade itself
  scatters the points, out as one image leaves and home as the next arrives, with
  no hand on Scatter. It follows FrameBlend, so a FrameBlend held part-way holds
  the points out. New Look: **Dissolving world**.
- **The 3D object can shatter** — new **Shatter**, **ShatterShape** and
  **ShatterFlow** (3D ▸ Shatter). The main object comes apart into its own
  triangles, each flying as a whole shard with its lighting and texture, into
  the same attractors as Splat World (Thomas, Aizawa), and assembles again at 0.
  Shards follow the object while it moves or plays an animation. It does nothing
  while the Cloner is on or a Hypercube has adopted the mesh, and models in
  slots 2–4 are not shattered. The depth output shows the object whole.
- **Shatter in pieces, and two more shapes** — **PieceSize** gathers the
  triangles into bigger pieces, so an object breaks like china instead of
  turning to dust (0 = single triangles). **Tumble** makes pieces turn as they
  travel. Two new shapes, in Shatter and in Splat World's Scatter alike:
  **Lorenz** (the butterfly) and **Rössler** (a flat spiral that throws a loop
  straight up). Both Shape controls are now menus.
- **A picture can decide what shatters** — new **ShatterMask**: choose any
  source, and as Shatter rises the pieces under its bright parts (as the 3D
  camera sees them) leave first and the dark ones last. With a live source and
  Shatter held in the middle, the picture itself chooses what is in pieces.
- **A figure can come apart limb by limb** — new **ShatterBy** (Pieces / Body
  parts). Body parts makes one piece of everything a bone carries — a forearm,
  a hand, a head fly whole and go on moving — or, for a model built of
  separate rigid parts, of each part. An object that is one unrigged mesh has
  no parts, and stays in Pieces.
- **Shattered pieces can turn to dust** — new **Dust**: pieces shrink as they
  leave and grow back on the way home, so at a high Dust an object dissolves
  into a fine spray instead of flying chunks.
- **Shatter Looks** — a **ShatterLook** menu at the top of 3D ▸ Shatter:
  **Porcelain** (large turning pieces), **Dust storm** (single triangles
  blown to dust along the butterfly), **Limb from limb** (a figure comes apart
  at the joints) and **Eaten by light** (the camera decides what dissolves).
  A Look sets every Shatter control and nothing else.
- **One object can settle as another** — change the Geometry, or import
  another model, while its pieces are out: the new object's pieces start where
  the old one's were flying, so Shatter up → change the object → Shatter down
  turns one thing into another. At a low Shatter the pieces fly straight from
  the old shape to the new. Changing PieceSize or ShatterBy mid-flight keeps
  the cloud too, where it used to snap home.
- **ShatterSize, and two more shapes** — **ShatterSize** sets how big the form
  is against the object, so a large object no longer throws its pieces off the
  frame (the form used to be fixed at 1.3 × the object; it now rests at 60 %
  of that). New shapes, in Shatter and in Splat World's Scatter alike:
  **Lattice** (a woven grid the pieces wander through) and **Rucklidge** (two
  rounded lobes).

### Fixed
- **Changing Tape length while audio was running broke the tape** until Audio
  was switched off and on: the Spectral Writer stopped writing and zones were
  drawn in the wrong place. Tape length now changes the running tape a moment
  after you let go of the slider and keeps what is recorded on it (a shorter
  tape keeps what fits). It waits while Recording, Playback, the Grain Player
  or a render is running, and the status line says which one to stop.
- **The microphone was never released.** After ▶ Audio in Sources › Sound had
  been used once, the mic stayed open for the rest of the session, through
  Audio Off.
- **Audio On could fail until a reload.** If the engine did not answer once,
  every later Audio On failed the same way.
- **Audio On / Off clicked quickly** could leave the engine running with the
  switch off, or send every parameter change to the engine several times.
- **The Tape did not show where the Spectral Writer would render.**
- **Spectral Writer refused to render** whenever Start was above 0 with Length
  at its default. The render is now shortened to fit its partition (Unsafe
  still lets it cross).
- **3D Depth is no longer black** — in Distance mode the map came out one
  grey level above black for anything more than a hand's width from the camera,
  so it looked empty and displaced nothing; it had been that way since it
  shipped. It now runs from white at the front of the scene to dark at the
  back, whatever the camera distance. States that route 3D Depth into Displace
  or a key will now visibly do something. Normals mode is unchanged.
- **The printed manual keeps pictures whole** — a picture is no longer split
  across two pages or allowed to fill one.
- **Material: Normal no longer freezes the picture** — choosing the Normal
  material on a 3D shape threw an error on every frame and stopped the output.
- **A bundled 3D model can be reloaded after Back to Geometry** — it used to
  count as still loaded, so neither the button nor a state could bring it back.
- **Video covers the whole SDF shape** — with Tex Blend up, only one side of
  each shape showed the picture; the rest was smeared streaks. The picture now
  wraps all the way round, so existing looks with video on them change.
- **SDF Tile no longer slices shapes** — shapes near the edge of a tile came
  out striped or cut. The far end of a deep lattice is now a little nearer at
  low Steps; raise Steps to push it back.
- **SDF Luma Warp pushes outward** — bright parts of the picture now raise the
  surface, as the control always said; they used to carve into it.
- **SDF Depth costs less** — it no longer shades anything it throws away, and
  it no longer runs while SDF is switched off.
- **Pictures on GLB models are the right way up** — a movie, camera or layer used
  as the texture of a GLB model was upside down against the same picture on a
  DAE model. Texture = Image is unchanged.

### Changed
- **Spectral Writer: Tilt repeats are whole numbers.** Each row now plays the
  picture 1, 2, 3 … up to 8 times, never a fraction, so every row finishes
  exactly at the end of the zone and a looped render joins cleanly. Tilt
  therefore moves in steps: nothing changes until about ±0.2, where the fast
  end goes to 2 repeats, and more bands appear as it rises.
- Stretch and Freeze now have a soft ceiling, so a loud source can no longer
  leave the tape over full scale.
- The Mic toggle now means "input armed" and is on by default.
- **The SDF panel opens on a short live set** — Look, SDF, Speed, Size,
  Variation, Morph, Separation, Hue and Glow; the other sections start
  collapsed below it. Nothing is renamed, so states, banks and mappings are
  unchanged.
- **SDF Source and Refract Src list every source** — they offered 16 of 38,
  so Color 2, Text, Rutt-Etra, Growth and the rest were missing. Saved choices
  keep their meaning; some labels now match the Sources tab ("Color 1",
  "Stills Buffer", "3D Scene", "Output (feedback)").
- **SDF edges are smooth, and a Tile lattice fades into the distance** — shape
  outlines are no longer stair-stepped, and a tiled lattice dissolves at the far
  end instead of stopping at a wall. Existing Tile looks are fainter in the
  distance.
- **Color is now Color 1, and Col2 Type is now Gradient** — the source menus
  list **Color 1** beside Color 2, and the row that turns Color 2 into a
  gradient says so. Names only: saved states, banks and mappings are unchanged.
- **The 3D plane takes the picture's shape** — new **PlaneShape** (Square /
  Image, default Image): Basic: Plane keeps its width and takes the output's
  aspect, so a texture is no longer squashed onto a square (Relief (3D)).
  PlaneShape and Scale now sit under Geometry; the Transform section lives in
  Import Model ▸ M1, where a basic shape's size was hard to find.
- **Hue, Saturation, Color and Luminosity blends follow Photoshop / W3C** —
  luma is perceptual (0.3 / 0.59 / 0.11) and saturation is the channel
  spread, replacing an HSL model that carried *relative* saturation. Faint
  tints (ink on rice paper) no longer go neon blue and red under a darker
  luma source. Saved states using these four modes look calmer than before.
  GPU-checked against the spec formulas: 256 colour pairs within 1/255.

### Added
- **Photo puppet** — a photograph of a person becomes a jointed, rounded
  cut-out that performs a figure's movements. In M2–M4, **🧍 Photo puppet…**
  takes one photo (whole body, facing the camera, arms away from the body):
  the person is cut out, their 17 body joints found, and the cut-out takes the
  place of the slot's figure. The figure still plays its clip — Clip, takes,
  Speed, Loop, Follow and the rest apply unchanged — but only its skeleton is
  used: each part keeps the person's own length, points the way the figure's
  matching bone points, and turns as far as that bone has turned, so the
  puppet turns in 3D with perspective. It has body: each part is rounded by
  its distance inside the outline (limbs round, the torso flatter), and a back
  surface closes it — the front's colours blurred, the face covered in the
  hair's colour (after Photo Wake-Up, Weng et al. 2019). Mostly self-lit, as
  the photo is already lit. Both models run in the browser (~2 s per photo on
  the GPU after a first load of ~130 MB). Follows Poser skeletons (Haraldur6/12,
  Tatto, gagaAction), 3ds Max Biped and Mixamo bone names. **✕ Photo** gives
  the figure back. The photo is for the session — not saved with a project.
  Models record each bone's rest orientation at import for this
  (`pivot.userData.boneRestQ`). (`src/scene3d/PhotoPuppet.js`, `src/ai/PersonCutout.js`)
- **A figure file can name its own takes** — a COLLADA file may now list where
  each small animation starts and ends, and the Segment menu uses that list
  instead of hunting for cuts. Two animations that begin from the same pose
  used to be joined into one; files without the list behave as before.
  A GLB file can carry the same list.
- **Animated GLB figures move** — a rigged GLB with animation used to load as a
  still shape lying in its bind pose; it now keeps its skeleton and plays, as a
  DAE figure does.
- **Smoother Reimagine landings and LFO moves** — a landed image is decoded
  off the main thread (createImageBitmap); measured, the 50–100 ms frame at
  each landing is gone (no frame over 25 ms in a full cycle). Splat World's
  Orbit, Tilt, Dolly, Fly, Relief, Sway and PointSize now step by 0.5: a step
  of 1 also rounded LFO/controller moves to whole units, so a slow LFO on
  Orbit moved in visible 1° jumps.
- **Splat World camera** — Orbit (to 180°, from behind), Tilt, Dolly (into the
  middle of the world) and Fly (in and back out at DriftSpeed), on top of Sway.
- **Depth off the main thread; DepthOn GPU/CPU** — the depth model now runs in
  a worker. Measured: on the main thread one estimate froze the app for
  1.7 s; in the worker on the GPU it still stalls ~1 s (the model shares the
  chip with the picture); on the CPU (the new default) it takes ~10 s with no
  frame over 17 ms. A Morph fade waits up to 15 s for a CPU depth map.
- **Splat World (source 37)** — the Stills Buffer image as a 3D world of
  points pushed out by its AI Depth map, with a drifting camera; a Reimagine
  fade moves each point from the old world to the new one (near first, by
  Morph). Controls: Relief, Sway, DriftSpeed, PointSize, Density. New Look
  **Splat world**. Free, in the browser, on the current three.js.
- **AI settings window scrolls, and its sections detach** — the window now
  fits the screen and scrolls instead of running off the bottom. Each section
  (Settings, AI Provider, Tokens Used, AI Performance, Coach Suggestions, Video
  Prep) collapses on a click and has the app's ↗ detach button, the same
  floating windows the other panels use.
- **Reimagine Morph** — a Stills Buffer fade between two images with depth
  maps now moves through depth (near first, background last, a slight swell in
  between) instead of a flat crossfade. `reimagine.morph` 0–100 % (default 50;
  0 = the plain fade). Exact at both ends, so the hand-off has no jump. A Morph
  fade waits up to 4 s for the new image's depth map. Free, in the browser.
- **Reimagine (AI) — prototype** — under the Stills Buffer. The output frame
  goes to a Gemini image-edit model with your prompt ("as wet ink on rice
  paper"), and the answer lands in a buffer slot (FirstSlot…+Slots, cycling)
  and crossfades in over Fade (FollowNew: fs1 → fs2 by FrameBlend, then fs1
  takes the new slot). Route the buffer back into a layer and repeated runs
  drift — slow AI, fast instrument. One request at a time; Every counts from
  when an answer lands. Uses the Gemini key from AI settings, sent in a header.
  AutoReimagine is group 'global' so a recalled state can never start a paid
  loop, and any failure switches it off. Prompt and model id are per-origin
  localStorage. Image calls are not in the token usage meter (they bill per
  image); the status line counts them instead.
  Model is a dropdown: the known Nano Banana models (fastest first) plus any
  image model the key's live model list reports.
- **Reimagine Looks** — a Look menu at the top of the Reimagine panel:
  *Live in the painting*, *Breathing painting*, *Woodcut shadow*, *Drift*.
  Each asks first, runs the Shift+Esc reset (so no leftover keyer or colour
  shift spoils it), then sets layers, blend, displacement, Every/Fade and the
  prompt. Buffer-only Looks seed FirstSlot from the camera, after waiting for
  the restarted camera's first real frame. Auto stays off. Guarded by
  `tests/audit-reimagine-looks.mjs` (every value resolves; buffer-only Looks
  seed).
- **Your own Reimagine Looks are Display States** — a saved State now carries
  the Reimagine prompt (`extra.reimaginePrompt`) alongside the layers, blends,
  Every/Fade and slots it already held, so Shift+S keeps a whole setup and a
  recall brings the words back. States saved earlier leave the prompt alone.
  After a recall the Look menu returns to its heading.
- **AI Depth (source 36) — depth for every Reimagine still** — each image
  Reimagine brings back (and a Look's camera seed) gets a depth map made IN
  THE BROWSER: Depth Anything V2 Small via transformers.js 4.3.1 (pinned),
  WebGPU with a WASM fallback, loaded lazily in its own chunk — nothing is
  fetched until the first depth map, then the ~50 MB model is cached. Measured
  headless on WebGPU: ~0.3–0.4 s per image after a one-time load. Maps are
  kept per slot and blended fs1 → fs2 by FrameBlend like the buffer, so the
  relief crossfades with the picture. Route it to Rutt-Etra, 3D T-Disp Source,
  DisplaceSrc or a key; new Look **Relief (3D)** turns each image into a slowly
  turning displaced plane. Depth toggle in the Reimagine panel (on).
- **Reimagine Send — what the AI sees** — Screen (the drift loop, as before),
  Camera, or Buffer (the Stills Buffer slot on show). The last two send a FLAT
  picture, so a 3D Look's turning plane is no longer painted into the next
  image and the tilts stop piling up. Relief (3D) now sends Camera.
- **Reimagine status counts slots like the grid** — "→ slot 9" named the cell
  the Stills Buffer grid labels 8 (status was 1-based, grid and FirstSlot are
  0-based). Status now uses the grid's number.
- **Stills Buffer fades reach the 3D scene** — FrameBlend (fs1 → fs2) was
  applied only inside the 2D layer chain; the 3D material, the sequencers and
  anything else reading the Buffer got the raw fs1 slot, so in Relief (3D) the
  depth crossfaded while the picture jumped at the end. StillsBuffer now
  renders ONE blended view (`renderView` / `viewTexture`) that every reader
  takes, and Pipeline only pans/scales it — which also stops Pan/Scale being
  dropped for the length of a fade.
- **Reimagine skips the slot on show** — a Look's camera seed sits in
  FirstSlot, so the first image after a Look overwrote the picture being shown
  and could only cut. With two or more Slots, the slot on show is now skipped.
- **Reimagine Director** — turn on **Director** and the prompt box becomes a
  THEME: the text AI you chose in AI settings writes each next prompt as one
  step of a journey inside it (it sees the picture and the last six prompts).
  The prompt it wrote shows under the box. **NewPromptEvery** (1–10 images)
  sets how often it moves on. A failed director call keeps the last prompt and
  the loop carries on; text calls are metered like the Narrator's.
- **Reimagine InFlight (1–2) and Every-from-send** — Every now counts from when
  a request is SENT, not when it lands, so a 5 s model on Every 20 s gives an
  image every 20 s rather than every 25 s. InFlight 2 lets a second request
  start while the first is still out, for models slower than Every (twice the
  spend at most). An image landing mid-fade waits for that fade to finish, and
  the slot picker skips any slot being shown, faded to or waiting.
- **SOLO marker in the status bar** — Solo (`s`) bypasses every effect, so a
  stray keypress made the kaleidoscope vanish and its controls go dead with no
  sign why (owner, testing Tutorial 0). A yellow SOLO pill now shows while it
  is on, from any source — key, state recall, MIDI — and a click turns it off.
- **Guided tour: a Tutorials track** — for video artists and workshop rooms.
  Each tutorial makes one thing in about five moves: result, starting point,
  moves, why it works, "now try". First two: *Tutorial 0 — a picture in sixty
  seconds* and *Lineage — Violin Power* (Steina's sound-driven raster, rebuilt
  from camera → Rutt-Etra with Z Gain on Sound Level).
- **Load starting point** — a tutorial step's `start:` line (`clean`, or
  `id=value` pairs; selects take their option label) renders a button that runs
  the Shift+Esc reset, behind a confirm, then applies the assignments. The only
  place the tour sets anything, and only on that button. Resolved by one
  function shared with `audit-guide-targets`, so a renamed id or option label
  fails the audit instead of failing in a workshop.
- **Tutorials: the Feedback theme** — *the tunnel* (Blend, Feedback Mode,
  Zoom, Decay), *spiral and colour* (Rotate, Hue, centre, an LFO), *the picture
  melts into itself* (Output as DisplaceSrc), and *Lineage — the camera and its
  monitor* (optical feedback through a projector or second screen).
- **Tutorials: the Audio sculpting theme** — *one sound, one control* (Bass on
  Displace, range first, then Slew), *a colour organ* (High / Mid / Bass on
  RGB Shift / Kale.Rot / Kaleidoscope), *a word that listens* (Text audio,
  one letter per spectrum slice), *seeing the sound* (Scope as a picture, then
  as a displacement map). *Lineage — Violin Power* moves to close the theme.
- **Tutorials work in their own bank.** Load starting point switches to a bank
  named *Tutorials* (created the first time, reused after), so Shift+S lands in
  its first slots and the reader's own banks are never filled with practice
  states. A start pressed during first launch now waits for the MasterProject
  import instead of being overwritten by it.
- **Tutorials: theme chips** — a step's `theme:` groups the Tutorials track
  under chips (Start · Feedback · Audio · 3D); Back/Next stay inside a theme.
- **Tutorials: the 3D world theme** — *a solid made of your picture*, *the
  picture pushes the surface* (T-Displace), *a field of copies* (Cloner),
  *depth as a picture* (3D Depth as a displacement map), and *Lineage — the
  hypercube* (after A. Michael Noll's 1960s Bell Labs films).
- **Tutorials: the Time theme** — *three moments at once* (RGB Delay), *now
  minus a moment ago* (camera over its own delay, Difference), *time bends
  across the picture* (Time Displace: modes, Direction, Angle, Motion as the
  map), *the slit* (SlitScan), and *Lineage — Image/ine's warp* (Warp Tape, the
  original ImOs9 tape mechanism).

---

## [0.29.0] — 2026-10-31 — Ways In

### Changed
- **Text panel is about one screen instead of four.** A row of tabs (Content ·
  Type · Colour · Motion · Audio · Path · Transition) opens one subsection and
  folds the rest; the choice is remembered per browser, and the headers still
  open several at once. The live preview is small (140 px), shaped like the
  output instead of square, and stays pinned under the section header while
  you scroll, attached or detached. A plain wheel over it now scrolls the
  panel; **pinch or Ctrl+wheel** sets text size (Alt+wheel still sets weight).

### Added
- **Text: Teletext headlines.** A button in the Text panel fills the text with
  the Teletext feed's headlines, one per line, so **Content Idx** steps through
  them (up to 64). **Live** refills it when the feed refreshes (Teletext Poll
  Interval), and only when the headlines changed, so a hand edit stays until
  the news moves. Pairs with the NOAA space-weather feed for aurora alerts.
- **Teletext: northern lights and solar activity feeds.** P150 presets gain
  **Space Weather Alerts (NOAA)** — live geomagnetic storm watches, warnings
  and alerts with their G-scale and where aurora may be visible — and **NASA
  Sun**, both loading directly. **EarthSky Sun & Aurora**, **Spaceweather.com**
  and **Aurora Forecast Iceland** need the feed proxy (`tools/feed-proxy/`,
  allowlist extended). NOAA's JSON bulletins are turned into headlines; NASA
  Science feeds, which currently ship malformed XML, now parse.
- **OSD Mode: Touched** (new default). Instead of a list of 29 internal names
  over the picture, the OSD shows the last few controls you moved — by hand,
  MIDI, OSC or key — with value and bar, fading after a moment; recalling a
  State shows a card with its name and routing. LFO/random/audio-driven
  values, recalls and morphs are not shown (measured in the built app: idle,
  only controller-driven params write; a recall writes ~49 at once, morph
  frames 9–27). **Pinned list** keeps the classic feedback text; the
  right-click item is now "Pin to OSD" (was "Toggle Feedback"), and pinning
  switches to the list.
- **Splash: three ways in** — Explore the Looks (shows and highlights the
  State tiles), Learn step by step (the tour), Just start — plus the gestures
  that surprise people, a note on the camera prompt, and Esc to close.
  **Welcome screen** in the ? menu reopens it. Fixes the splash's stale ⇧0
  (Neutral State is ⌘⇧0).

- **⌘K parameter search is a floating window:** drag it by its title bar,
  resize it from the corner (the result list fills it), and it reopens where
  you left it. **📌** keeps it open while you click elsewhere, so the live
  rows can be played beside the picture; ✕ or Esc closes it. Shares one
  implementation (`FloatingWindow.js`) with the docs viewer.
- **Start Here bank** in the factory project, opened on first launch: ten
  named States that each render without a camera and look the same whatever
  was recalled before them (tested both ways). Existing bank numbers are
  unchanged.
- **Teletext: feeds that work, and weather by city.** The feed menu is split
  into feeds that load directly (NASA, NASA Image of the Day, NYT World / Art
  & Design / Science, Wired Culture / Science, Open Culture, Pitchfork, USGS
  earthquakes) and feeds that need a proxy (BBC, RÚV, Yle, Al Jazeera,
  Guardian Art & Design, Dezeen, Hyperallergic, Creative Applications), with
  an optional proxy field stored per browser. **Weather location** finds a
  city by name; P400 shows its name. Headlines and weather load as soon as
  Teletext is selected, and the Teletext TV State opens on Headlines.

### Fixed
- **Switching States dropped the frame rate, sometimes for seconds.** Many
  FactoryBank States (and four Start Here States) carry a 100,785-character
  transcript in the Text layer as one line, and every recall redrew all of it
  — one save/measure/restore per glyph when a stagger or path setting carried
  over from the previous State. A text unit is now drawn up to 1,000
  characters, more than any line can show; the full text stays in the State.
  Headless, the worst switch went from 161 s to 0.36 s.
- **Teletext headlines loaded nothing, anywhere.** Feeds, articles and the
  calendar went through corsproxy.io, which now refuses keyless requests
  (403 "keyless_legacy_url"), so P150 sat on "FETCHING…" forever. Feeds are
  now read directly, falling back to a proxy only if one is set, and P150
  says why a feed failed. Reuters' feed (shut 2020) is gone from the list.
- **Teletext weather dates and labels.** Today's high/low showed "--" after
  midnight, and the hourly forecast could start nearly a day ahead, because
  the location's local times were compared with the viewer's UTC date and
  clock hour. Both now use the location's own clock. West longitudes read
  "°W" (they read "-21.97 °E").
- **One black State no longer blacks out the next.** With feedback on, the
  output kept the feedback buffer's alpha, so a single transparent frame (the
  Volume State with no camera) latched alpha 0 and every following State that
  kept feedback on stayed black. The feedback blend now takes the live
  picture's alpha, as feedback Off already did.
- **All six tabs fit the panel.** "Project" sat past the edge at 1440px;
  tabs now fit the 320px and 280px panels and share spare width.

### Changed
- **One name per source.** A source's dropdown label is now the title of its
  section in the Sources tab: Stills Buffer, Color 2, Output (feedback), Video
  Delay, Vectorscope, Slit Scan, Frame Seq 1–3, Analog TV, Time Displace,
  Motion Extraction; the "Tape" section is titled Warp Tape. Labels only —
  every index and key is unchanged, so saved files, banks and MIDI maps load
  exactly as before. Code that identified a source by its label (the
  hypercube migration table, the AI Narrator's source details) now uses the
  source key; the Narrator's Warp Tape detail, dead since that source was
  renamed, works again.
- **Long dropdown labels** end in an ellipsis instead of being clipped
  mid-word, with the full name on the dropdown's tooltip.
- **The docs viewer is a floating window, not a modal.** Try This First, the
  Quick Start and the manuals say "do this, watch the picture" — so the window
  no longer dims or blocks the instrument. Drag it by the title bar, resize it
  from the corner, collapse it to the title bar (▾ or double-click), and it
  reopens where you left it. **⎙ prints** the current document, black on
  white.

### Fixed
- **The guided tour points at panels that exist.** Rutt-Etra is under
  Sources ▸ Generators (not From the Signal); the temporal engines each have
  their own section now that Warp is split; source count 36 (was 33); the tab
  list includes Audio.
- **Keyboard overlay (`?`) tells the truth:** bank stepping is numpad −/+
  only; ⌘E (export, no prompt) is listed; Solo is described as what it does
  (raw layer mix, effects bypassed). A dead ⌘S branch that could never run is
  removed — the working ⌘S is the project save.
- **Movie A no longer shows developer instructions** (`node imweb-prep.js`,
  `_raw_videos/`) to browser users; it says what encode to export instead.
- **"Try This First — 10 minutes"** is in the Help menu, served and checked
  for drift like the other docs.
- **State numbers agree everywhere.** Number key 3 recalled the tile labelled
  "4" while the status bar said "State 3". Tiles, the memory panel, the iPad
  state pad and default export names now count from 0, like the keys and the
  status bar. State tiles also explain themselves on hover — a stored tile
  names its key, an empty one says how to save into it (a click on an empty
  tile does nothing).
- **The debug overlay (`d`) shows again.** It was mounted on `#canvas-wrap`,
  which does not exist, so the key did nothing; it now sits on the output
  panel. It also read sources from its own 17-name list, which had drifted off
  by one from Noise onwards — it now uses the canonical source list.
- **Active Controllers panel (⇌):** its colours used four undefined CSS
  variables, and it was placed in the wrong spot at UI scale above 100%.
- **Response-table picker and clip right-click menu stay on screen** near the
  window's right edge.
- **Toolbar:** AI Coach had the same glyph as Projection mapping (⬡) — it is
  now ✦. ⚙ is labelled "AI settings", the signal-path tooltip describes what a
  click does, and a section's detach button is ↗ instead of ⊞, which the
  collapse-all button also uses.
- **Opening a project no longer multiplies its banks** (owner: "after saving
  project and open what i saved, the banks with the project file are multiple
  the same"). Import appended every bank under a new index even when an
  identical one was already there, and the next save carried the copies — so
  each save → open round trip multiplied them. A bank whose name, states and
  mappings match one already present (or an earlier one in the same file) is
  now skipped; a same-named bank with different content is still added.

### Added
- **Banks panel: select several to delete, and Remove duplicates.** Each row
  has a checkbox (Shift-click ticks a range) and **✕ Delete N selected**;
  **⧉ Remove duplicates** deletes exact copies, keeping one of each (the
  current bank if it is one). At least one bank always remains.

---

## [0.28.0] — 2026-10-21 — Shader Source

### Added
- **Shader Code as a source (35)** (owner: wants the shader usable as a
  source, e.g. as Growth's Seed src). `Shader Code` is appended to
  SOURCE_DEFS, so it is in every source menu — layers, mix buses, Growth
  seed/field, captures — while the same shader can still run as an insert at
  Master/FG/BG/Displace. One compiled material, two uses a frame; each use
  writes its own uniforms. The source output is the raw shader (Blend Mode /
  Blend Amt are insert-only). Its `uTexture` is the new `glsl.srcInput`
  (Source In: None = black, or any source). It renders into its own
  double-buffered target after the mix buses and before the layers, so a
  self-read or a loop through Growth sees last frame with no guard; allocated
  lazily and gated on the `_srcUsed()` fixpoint (new puller row), so an
  unrouted source costs no pass and no VRAM. `glsl.target` gains
  **Off (source only)**. Panel row in Sources ▸ Generators opens the Shader
  Code workspace. New audit `tests/audit-glsl-source.mjs` (per-use uniform
  writes, own back buffer, render order, gate).

### Fixed
- **A mix bus read only by Growth, Motion, Particles or Volume now renders.**
  Bus need was worked out from layers and bus→bus reads alone, before the
  pullers were, so Growth seeded from Mix 1 (or Motion watching Mix 2, a
  particle mask of Mix 3) got a bus nobody drew — black, silently. The buses
  are now rows of the same puller closure in main.js, so a bus read by a
  needed puller is needed and vice versa, to any depth. Guarded by
  `tests/audit-mixbus-pullers.mjs`, which runs the real block from main.js.

### Changed
- **Draw loops popup can be moved and closed** (owner: "what is the Loop
  l1 l2 l3 l4 … how do i close it? it should be dragable and have an x").
  The panel that appears while drawing on the main canvas (⊕ Canvas) is now
  titled DRAW LOOPS, drags by its header (position remembered per browser),
  and ✕ hides it until the next time ⊕ Canvas is entered.

---

## [0.27.0] — 2026-10-21 — Nothing Lost

### Added
- **Live GLSL: Blend, and the shader is saved in states** (owner: "is the
  present shader saved with states? can we add a blend amount parameter").
  `glsl.mix` (Blend, 0–100 %) mixes the shader's output with its input. It is
  done inside the shader's own pass (the user's `main()` is wrapped), so it
  costs no extra pass. A Display State now carries the shader source and
  whether it is on; states saved before this leave the running shader alone,
  and recalling the shader already running does not recompile it.
- **Shader Code: Blend Mode** (owner: "should we add a blendmode? like the
  list we have for layers"). `glsl.blend` offers the layer list by index
  (Copy … Luminosity): the shader's output is blended onto its input, then
  Blend Amt mixes the result over the input. The photographic modes are ONE
  shared definition (`BLEND_PHOTO_FNS`, src/shaders/index.js) now used by the
  layer blend too; the Shader Code copy is renamed `imweb_*` so a pasted shader
  with its own `rgb2hsl` or `blendScreen` still compiles. XOR/OR/AND are done
  bit by bit in floats because the editor's check is GLSL ES 1.00. The wrapper
  lives in src/shaders/glsl-wrap.js.
- **📂 Open project** button beside 💾 in the state bar (same as ⌘O and
  Import .imweb).

### Changed
- **Live GLSL is now "Shader Code (GLSL)"** (owner: "rename it to Shader Code
  (GLSL)"), in Effects, the workspace title and the Guide / Quick Reference /
  Manual. The editor section is "Shader Code Editor"; a window of it saved
  detached under the old title opens docked once. "Blend" is now "Blend Amt",
  beside the new Blend Mode.
- **Audio recordings survive Audio Off and are saved in the project** (owner:
  "if i turn off the audio engine, then i loose my recordings?"). Audio Off
  copies the tape out before the engine goes and writes it back at the next
  Audio On (status: "N s of recording restored"). A saved .imweb now carries
  the tape as 16-bit PCM, only the one-second blocks that were actually
  recorded, so states that play from the tape come back with their sound.
  Loading while audio runs replaces the tape; while off, it is held for the
  next Audio On. A project with no recording leaves the tape alone, and Save
  as MasterProject never includes one. Audio protocol 6 adds `/tape/read`.
- **⌘S / 💾 asks for a project name** (owner: "it is confusing that it comes
  up with the name of the bank"). A project file holds every bank, so it is no
  longer named after the bank on screen: a dialog titled "Save PROJECT file
  (.imweb)" asks for a name (default `ImWeb project <date>`), remembered in the
  Project tab for the next save.
- **Switching banks keeps an unsaved look** (owner: "the open unsaved state
  gets lost"). A hand switch — bank menu, bank list ▶, numpad ±, + New Bank —
  no longer replaces a look that differs from the bank's stored state; it is
  carried into the new bank (status reads "Unsaved") so ＋ / ⇧S files it there.
  A look that matches its stored state switches as before. MIDI program change,
  imports and startup still always load the bank's state.
- **Warp is split into one section per engine** (owner: "Warp is getting
  cluttered with all the new options. can we make a detach to the Time
  Displace, Volume, Tape, SlitScan, VideoDelay"). Time Displace, Volume, Tape,
  Slit Scan, Video Delay (with RGB Channel Delay inside it) and Motion
  Extraction each fold and detach on their own, under From the Signal. A
  section is the unit of detach, so before this one window carried all six.
  Each has an id, because a detached window is remembered by section key, which
  is otherwise the title, and "Tape" is already the audio section's title. A
  saved layout with the old Warp window detached opens docked.

### Added
- **AI setup by pasting a key** (owner: "can we simplify the process for
  user, make it more friendly and automatic?"). In ⚙ Settings a pasted key
  names its provider by prefix (`sk-ant-`, `AIza`, `sk-or-`, `sk-proj-`) and
  switches to it; the key is then checked, a model the account can reach is
  picked from the live list, and the result is reported in words ("did not
  accept that key", "no credit left", "Ollama isn't answering…"). Selecting
  Ollama probes it at once. DeepSeek's seed list moves to `deepseek-flash` /
  `deepseek-v4-pro` — the old names are gone from its official list.
- **DeepSeek and Kimi prices** in Tokens Used (official pages, 2026-10-20).
  DeepSeek is priced at its weekday-peak rate, so the figure is an upper bound.
- **OpenAI GPT-6 and OpenRouter prices.** OpenAI's seed list is now
  `gpt-6.1-sol` (default), `gpt-6-luna`, `gpt-6-astra`, priced from the
  official page. OpenRouter is priced from its own public model list, captured
  whenever that list is fetched, so its hundreds of models stay current with
  no table to maintain; "varies by route" prices stay a dash. Its seed list
  moves to `anthropic/claude-sonnet-5.5` and three other live models.
- **Claude 5.5 models, direct from Anthropic** (owner: Sonnet 5.5 "works
  well" via OpenRouter). `claude-sonnet-5-5` (new default), `claude-opus-5-5`
  and `claude-haiku-5-5` are in the Anthropic list and priced at $2/$10,
  $4/$20 and $0.10/$0.50 per MTok. A saved model choice is kept.

- **2Disp rate: ½ / Full** (owner: "is there a way to give more power only
  to the 2display?"). The second screen was hardwired to every other frame, so
  a main window at 45 fps fed the projector ~22. Full sends every frame.
  Measured on the UHD 630 (synthetic load, 3 runs): Full costs the main window
  ~1–2 ms/frame with 2Display "Same", ~3 ms with 2Display 1080 on a 540
  render, because the resize-on-readback costs ~3× a plain copy. ½ stays the
  default; session-only, like the 2Display row.
- **Volume: a warning when Vol buffer res is Native** (owner: Volume "slowing
  down after using for a while"; the cause was Native). Native keeps 120 frames
  at panel size, up to 1280×720 or ~440 MB, which a GPU that shares system memory
  feels more the longer it runs. A note under the row says so and suggests
  640×360. Measured on the owner's Mac: Volume alone at 640×360 stayed flat at
  ~17 ms/frame over 4 minutes, with no growth in textures, programs or heap.

### Fixed
- **Thinking models no longer run out of room on a shader** (owner: DeepSeek
  and Kimi both failed "at 8000 tokens"; Kimi thought for 153 s first).
  Generate is now 32K and refine 48K — a ceiling costs nothing unless used. A
  model whose maximum is lower names it when it refuses; the router reads it
  from the error, retries once and remembers it per model, so no table of
  limits has to be kept. The truncation message names the room actually
  granted and no longer tells you to shorten the shader on a fresh generate.
  New audit: `audit-ai-output-caps` (29 checks, 5 mutations).
- **OpenAI keys work with current models.** Every GPT-6 model reasons, and
  OpenAI refuses `max_tokens` on reasoning models; ImWeb now sends
  `max_completion_tokens` to OpenAI on both routers.
- **Generated shaders respect WebGL 1 loops and a frame budget** (owner:
  gpt-4o "Loop index cannot be compared with non-constant expression"; an
  Astra shader dropped the instrument to 15–16 fps). The shader contract now
  states the constant-loop-bound rule with the break-early pattern, and asks
  for 60 fps on an integrated GPU: ~64 raymarch steps, ~100 loop iterations
  per pixel.


---

## [0.26.0] — 2026-10-09 — TimeSpace Object

### Added
- **Volume (source 34): the frame history as a block of video in (x, y, time).**
  Two more readers of the Time Displace ring. It is not a second copy of the
  frames (Blueprint §13).
  - *Slice*: an arbitrary plane through the block, (x, y, τ) = C + u·U + v·V,
    set by pitch / yaw / roll and a time position. Axial is a plain delay,
    Coronal is time down the screen (photo-finish), Sagittal is time across, and
    every oblique cut lies between them, continuously. The time-displacement
    source could not draw a cut that contains the time axis: it only picks a
    delay per pixel.
  - *Volume*: the block ray-marched in 3D (after three.js VolumeRenderShader1,
    reading the sampler2DArray ring), with an orbit camera whose framing stays
    put as the fov changes, down to orthographic at 0°. Render modes are Solid,
    Glow, Max and Average. *Cut open* removes the camera's side of the slice
    plane, so the exposed face is exactly the Slice: one plane definition,
    `volFrame()`, shared by both.
  - Neighbouring frames crossfade (KinoSlitscan's trick), so time does not band.
    Found while testing: a time position meant to land on frame k read k − 1 from
    float round-off; fixed with an epsilon before `floor`.
  - Routing Volume keeps the ring recording with TimeDisp off (a puller row in the
    consumption fixpoint, plus the capture gate). Presets are TRIGGERs that only
    set the angles, so there is no Custom state.
  - Test: `tests/spacetime-volume.html` checks 16 cases on both strategies.
    Mutation-checked: reading the newer neighbour turns the blend checks red.
- **Volume: its own recording, with Freeze, Rec speed and any source**
  (owner: "Can we freeze the volume or control the speed of it? … and add any
  source?"). All three decide what is recorded, so Volume no longer shares
  TimeDisp's ring. On the shared ring, freezing the sculpture would have frozen
  TimeDisp's delay too. The new ring is allocated on first use, with
  `vol.bufRes` as its VRAM knob. Rec speed records that fraction of frames
  through an accumulator (25% = 8 s of history).
- **Volume camera: Auto turn starts at 0; the object cannot be panned off
  screen** (owner: "make it start at 0. after playing with it it ended in a
  blank black canvas and i couldn't get the volume back. I was using the mouse
  to zoom and turn").
  - Not reproduced as a permanent fault. A seeded storm of 60 random real-mouse
    bursts (drags, wheel and pinch bursts, pans) kept the camera state finite,
    and Cam reset always recovered it. The storm did show how the object gets
    lost: wheel or trackpad zoom-out to the 25% floor leaves a ~1% speck, and
    right-drag pan had no limit, so the object could be slid off screen where
    nothing brings it back. Cut away from the wrong side also empties the view
    legitimately.
  - Pan is now bounded so the object's centre stays inside the view. A first
    attempt also allowed for the object's bounding radius, which let it escape
    when zoomed out (measured with lit = 0); the centre bound is exact for any
    shape and zoom. Four 5000 px flings now leave it visible at each edge.
  - `vol.autoTurn` defaults to 0. Cam reset is first in the Camera section. The
    renderer's smoothed turn angle is kept in 0–360° (it had drifted to 757°
    after the storm: harmless, but it is an angle, not a tally).
- **Second-screen mouse drives the camera; Volume Auto turn** (owner: "When
  showing canvas on second monitor, the mouse doesnt work. add a slow
  auto-rotate to the camera").
  - The output window had no mouse path at all; it already forwarded keys. It
    now forwards mouse drags and the wheel (`type:'cam'` messages) and the main
    window runs them through the same down / move / up / wheel as its own
    canvas. That code was factored out of the canvas listeners into one place, so
    orbit, pan, zoom and the flick are identical on both screens, for the Volume
    camera and the 3D scene alike. Mapping handles and the toolbar keep their
    pointers, and the context menu is suppressed for right-drag pan. Verified
    with real CDP mouse input inside the actual output window: turn 35 → 0, tilt
    20 → 34, zoom 100 → 155 %, pan 25 %, all as calculated. The main canvas was
    re-verified after the refactor.
  - `vol.autoTurn` (°/s, default 5): the renderer accumulates it as an offset on
    the camera's turn rather than writing `vol.camYaw` 60×/s, so there is no
    MIDI or state churn and a drag works on top of it. Cam reset zeroes it.
    2 more GPU checks (38): a half turn shows the back of the object.
- **Volume: shapes, plain names, starts as Volume** (owner: "now the volume is a
  cube, can we have other shapes", "Cut through is not logical for me? Pitch and
  yaw?", "hiding the frame", "lets make it start as volume").
  - `vol.shape`: Box / Cylinder / Sphere / Tunnel (older frames shrink, the past
    recedes) / Ring (time runs round a circle, newest meeting oldest at the
    front). A shape function in the ray-march (`shapeP` / `matAt`), so Solid,
    Glow, Max, Average, the key, Cut away and shading work on every shape;
    curved surfaces are lit. Nothing is fetched outside the shape. Volume view
    only. Ring turns Time depth into the circle's size.
  - Cut controls get their own subsection and plain names with tooltips: Front /
    Top / Side cut, Tilt ↕, Turn ↔, Spin, Time, Cut away. Camera labels are
    shortened to Cam … because the label column truncated "Camera turn". The
    frame outline is the **Frame** toggle, now in Camera.
  - `vol.view` defaults to Volume.
  - The owner's steady 50 fps turned out to be the laptop display set to 50 Hz:
    rAF follows the refresh, so 50 was the ceiling, not a slowdown. (An earlier
    note here blamed Average mode zoomed in; that mode is genuinely costly, at
    43 ms a frame on the UHD 630 against 0.7 ms for Solid, but it was not the
    cause.) The cost table is in the manual.
  - Tests: 6 shape checks (36 total); the Ring's seam direction is mutation-checked.
- **Volume camera: smooth motion, clear names** (owner: "some confusion with
  naming where move is named orbit. can we add a smoother motion to mouse
  control?"). The rendered camera eases toward its params, `vol.camSmooth`
  (time constant, default 0.12 s), frame-rate independent, with yaw taking the
  short way round and zoom easing in ratio. It lives in the renderer, so mouse,
  touch, MIDI, LFOs and state recalls all glide alike, and the params stay the
  saved truth. Labels now say *Camera* (turn / tilt / zoom / pan / persp /
  smooth / Reset camera), in their own Camera subsection, separate from the
  cut's angles. Ids are unchanged, so saved states and mappings still hold.
  3 more GPU checks (30); the short-way-round check is mutation-verified.
- **Volume: camera by hand** (owner: "better 3d camera controls that also works
  with the mouse zoom"). The Camera-mode gesture grammar's target is now
  swappable (`GestureArbitrator` `camTarget`). While the Volume view is on
  screen, the existing gestures drive its camera: drag orbit with flick coast,
  wheel / trackpad-pinch zoom (eased), touch orbit and pinch, the 3-finger undo.
  Right-drag pans (`vol.panX/Y`, in half-view-heights, so the picture follows
  the pointer). Reset view button. The 3D scene path is unchanged.
  New `tests/audit-gesture-camera-target.mjs` (in `npm test`) checks that both
  targets get the same gestures, that tilt clamps at the poles rather than
  wrapping, and that neither target leaks writes into the other. Mutation-checked
  by restoring one hardcoded `scene3d.scale` write. The GPU test gains pan checks
  (27 total).
- **Volume key: sculpture instead of a box** (owner: "a build in keyer, luma
  and color for the input to the volume, so we can create an sculptur that is
  not cubed"). Luma / Chroma / Both, Invert, using the output keyer's maths.
  It is applied as each sample is READ, never at capture. The shared ring stays
  a plain record, and moving the key reshapes all 120 frames at once.
  - Keyed Solid marches to the first material sample, then bisects to the 50%
    crossing. The frame crossfade interpolates the key too, so the surface is
    smooth along time. *Vol shade* lights it from the key's gradient; box faces
    and the cut plane stay unlit, as flat cuts.
  - Glow takes its opacity from the key. Max and Average weight samples by it.
    Keyed-out is transparent (alpha = coverage), so the output keyer's Alpha mode
    can stand the sculpture on a background. With the key Off, output is exactly
    as before, opaque.
  - Test: 9 more checks (25 total), covering keyed-out frames being black and
    transparent, the back view landing on the kept boundary, Average counting only
    kept frames, and shading matching the headlight term (0.907). Mutation-checked:
    unweighted Average and a flipped normal each turn their check red.

### Changed
- Renaming the current bank updates the status bar at once (it kept the old
  name until the next bank switch).
- **Scrolling over the panel no longer moves parameters by accident.** A row
  used to adjust on any horizontal scroll, with no modifier; a trackpad or
  Magic Mouse swipe is never perfectly vertical, so whichever row was under the
  cursor could jump. Only ⌥+scroll adjusts now (⌥⇧ for ×5, still working on
  macOS where Shift turns the wheel horizontal). The unmodified sideways swipe
  is gone.
- Hypercube parameters are registered from `src/scene3d/HypercubeParams.js`
  instead of inline in main.js, so Node audits see the same parameter set as
  the app. Ids, options and defaults are unchanged.
- **Growth, Neural: roughly half the frame cost** (owner: "will this be able
  to run at 60fps?", at 9 fps). Measured whole frames on the Intel UHD 630:
  the rule is ~85% of the cost (11.5 ms a step at Size 50, ~28 ms at Size
  16), the picture 3.8 / 7.2 ms. Two fixes. (1) No catch-up spiral: at most
  2 colony updates a frame, the backlog dropped (a slow frame used to queue
  up to 8 full rule steps into the next). (2) A still model's rule step is
  SPLIT over 4 frames: a quarter of the network's hidden units each frame,
  applied on the fourth. It is the same step (split vs whole: difference
  0.0), landing 15×/s instead of 60. Colonies still grow every update, and
  a Clear gets 64 full steps first so the texture forms at once. Crust
  splits; Lichen, which is restless, does not. Wound flags stay up until a
  full step has emptied them. Frame at Size 50 / Speed 16: 15.3 → 9.0 ms;
  Size 16 / Speed 31: 49 → 16 ms. Storm test with the split: peak 2.41.
- **Growth, Neural: margins follow the picture's detail** (owner: "edges
  natural?"). The smooth field alone gave round, melted-wax margins; the
  colour's brightness at screen resolution now nudges the cut out over
  bright plate and in along dark cracks and grain.
- **Growth, Neural: drawn at screen resolution** (owner: "the image is
  ruff"). The picture was one pixel per grid cell stretched ~6×, so every
  plate edge, crack and relief bevel stepped in whole cells. Now three
  passes: per-cell fields at grid size, then the coverage field up to screen
  size through a cubic B-spline, then coverage is cut where it crosses 0,
  antialiased per screen pixel. Colour is read bilinear from the grid, which
  is sharper than the B-spline. Relief now uses the plate field as height:
  plate domes high, cracks as valleys, colony edges as slopes, not a
  one-cell cliff (that read as a glossy tube round every colony). Shading is
  floored at 0.55, not 0.35. Lichen timelapse sets Gloss 5 (lichen is
  matte). Spore colonies' fronts are smoothed (joining goes as n²/3, so
  one-cell spikes slow and notches fill). Palette colour sets the plates'
  hue and keeps their brightness and some of their saturation, so detail
  shows through. Plates are domed (owner: "the tops of the shapes are
  flat"): the plate value saturates over a cream plate, so height now comes
  from its Gaussian blur (σ 5 cells, two small grid passes), and plates rise
  to their middles and dip into their cracks. Relief is computed per cell
  and carried up with the coverage field. Rim highlight moved into the
  field too; the per-cell colony border line is OFF (owner: "thick gray
  borders between colonies": it was two cells wide and stair-stepped).
  Colour is half bilinear, half B-spline, so one-cell cracks do not
  stair-step and plates do not blur. Cost: the picture passes take
  ~2.5–3.5 ms at 1280×720 on the Intel UHD 630 (noisy; ~0.6 ms at grid
  size). The rule, mask and colonies are unchanged.
- **Growth, Neural: plates grow and shrink** (owner: "can we have the
  shapes in picture also grow instead of being a static picture? the hole
  appear not from shapes"). With the rule running under bare rock, a
  spreading colony only uncovered plates that were already whole. Now each
  cell shows once its plate value (the picture's brightness, 3×3) clears a
  threshold that falls over ~5 s as the cell matures. Each plate buds at
  its brightest point and swells to its outline, with cracks and dark grain
  last. Dying runs it backwards: cracks open first, then each plate shrinks
  back to its centre. Spore colonies' dying order leans harder on the
  texture (±0.3 Lifetime, was ±0.15) with a ~6 s last fade, so holes open
  between plates, not as circles. Picture only; the rule is untouched.
- **Growth, Lichen timelapse: colonies follow their texture** (owner: "the
  rosettes are looking too much like geometric shapes and are not following
  their inner shapes and color"). The outline was pure geometry laid over a
  texture it knew nothing about. The rule now runs under bare rock too, so
  the colony reads the texture it grows into: the front races across bright
  plates and crawls through cracks and dark grain, so colonies advance
  plate by plate with their rims on cracks. At full size a plate is
  finished and a crack stops short. Dying goes plate by plate (dark ground
  first) with a ~3 s last fade, not a blurred round donut. Lobes are now
  only a hint (notches to about half the radius). Palette colour takes the
  plates only, so cracks, grains and discs keep their own colours. Border
  lines are lighter (0.55 → 0.4). Coverage settles lower (30–45%): rock
  shows between the plates.
- **Growth, Lichen timelapse: colonies die as rings, no crescents** (owner:
  "fix the crescent leftovers"). Under Ring, a spore colony died in the order
  its cells joined, so wherever it grew unevenly (blocked by a neighbour,
  slow into its notches) the last-grown part lingered as a crescent or a
  hairline ring. Now it dies by distance from where its spore landed: a
  hole opens at the centre in the colony's own lobed outline and widens over
  one Lifetime, and the rim band (≥ 3 cells or 12% of the radius) fades as
  one piece. A colony still growing when its centre dies is a ring lichen.
  Visible slivers stay at the growing-edge level (0.6–1.8% of living cells
  over 180 s, against up to 3.4% before). Fading thin cells one by one was
  tried first and dissolved colonies into speckle. Pen/Plant colonies are
  unchanged.
- **Growth, Lichen timelapse: deeper lobes** (owner). Colonies grow as
  rosettes: each lobe is a rounded tip with its own length, and neighbouring
  lobes meet at a narrow notch. Notches reach in to a quarter of the radius
  at full depth; growth there is 10× slower, so young colonies are lobed
  too. Variation sets the depth. (Random lengths joined smoothly merged into
  broad bumps and read round.)

### Added
- **Growth: Look "Lichen timelapse"** (Neural engine; owner: "see it grow,
  like a timelapse … from tiny babies to big colonies of various shapes,
  forms and colours"). Starts from bare rock. Swarms of spores keep landing
  (Spores, Advanced, Neural only). Most wither within seconds, and about one
  in twelve takes hold as a colony with its own seed. Size, speed and lobes
  come from that seed (Variation: 0 = all alike). Whether it wears a lichen
  palette colour (chartreuse, sage, pale grey-green, gold, brick, rust) or
  the photo's own comes from Colonies. Pale growing rims; dark lines where
  colonies meet. Ring: a colony dies from its centre and cannot regrow into
  its own dead ground, so it moves on as a ring and the rock goes to the
  next swarm. Verified on the GPU: a 120 s run holds 25–45 colonies at
  50–90% cover with no state past |x| 2.62.
- **Growth, Neural: a second model, "Crust"** (Model, Advanced, Neural only;
  Lichen timelapse uses it, Neural lichen keeps "Lichen"). The owner's photo
  of cream plates with orange cracks and black discs, trained on Colab with
  `--still 20`. It forms in < 50 updates and then holds: 0.4% of its picture
  variance changes over 8 updates, against 39% for Lichen (no more
  "raindrops"). Peak |x| 2.48 over 5000 updates; GPU parity 1.8e-7; storm
  and 120 s timelapse runs never pass 2.5. Switching models keeps the
  colonies and regrows the texture under them.
- **tools/nca/train_texture.py `--still W`**: penalises how much the picture
  changes over `--still-steps` more updates, relative to the photo's
  variance, to train a texture that grows and then holds still. The shipped
  lichen model changes 0.43 of its variance in 8 updates (its "raindrops").
  Off by default.

### Changed
- **Growth, Neural: the rule runs on the whole grid**; the colony mask only
  says where it is shown. Bare cells used to be held empty, and with spores
  a bare cell could stay bare for good beside living ones: a colony stopped
  at its size, a one-cell channel between two colonies, the frame edge. The
  rule never saw that in training and ran away to 1e6 within a minute. A
  pen wound still empties the state once, so healing stays visible. The
  60-stroke storm test stays under |x| 2.63 with and without spores. Cost:
  a sparse frame now costs what a covered one did (~7 ms at 256 on the
  Intel UHD 630).
- **Growth: Lifetime sets the Pen fade** (owner: "fades too quick on 120").
  Pen took its speed from the Draw layer's Fade, so Lifetime did nothing under
  Pen. Now each part fades on the same curve from when it was drawn and
  reaches the last visible level at exactly Lifetime seconds (rate
  ln 255 / Lifetime), in every engine. Pen no longer follows DrawFade.
- **Growth: the Mycelium Look now uses Curves** (owner) — smooth, tapering
  threads instead of Hyphae's one-pixel steps. Same Look values otherwise;
  Hyphae stays one GrowMode away in Advanced.

### Fixed
- **Growth, Neural: Lifetime past ~27 s never died.** The colony mask was
  HalfFloat, and at 32 s its step is 1/32 s, so adding a 1/60 s frame
  rounded back to 32: every age stopped there. The mask is now Float.
- **Growth: the Look menu follows a recalled state** (owner: canvas showed
  Neural lichen, the menu another Look). A Display State stores a Look's
  values, not the menu (growth.look is a loader, group 'global'), so the menu
  kept its old label. After every restore — snap, end of a morph, project
  load — the menu now shows the Look on the same engine with the most equal
  values, set without applying it (applying would clear and replant).
  Verified headless on the dev build: recall → right label, 0 re-applies.
- **3D Material textures: every source, Growth included** (owner: "Texture
  Source is missing Growth among other sources"). Material ▸ Texture Source,
  each model's Texture and T-Disp Source shared a hand-written eight-entry
  list while SOURCE_DEFS grew to 34. The eight keep their indices; after them
  every source is now DERIVED (TEXSRC_OPTIONS) — minus 3D Scene / 3D Depth,
  the scene reading itself — so new sources arrive on their own. T-Disp gained
  Image so the three lists stay in register at their offsets. A lazily
  rendered source chosen there is switched on by new 3D Scene / 3D Depth
  puller rows in main.js — without them Growth would have worn the Output
  fallback. Verified in the app: Growth named → drawn and worn; not named →
  not drawn. `tests/audit-material-texsrc.mjs` holds the alignment, the
  every-source-or-deliberately-skipped rule and the gate rows (calibrated:
  removing the 3D Depth row fails it).

### Added
- **Growth: Neural — a trained Neural Cellular Automaton** (GrowMode 5,
  `GrowthNCA.js`; Look "Neural lichen"). A texture NCA (after Niklasson et
  al., "Self-Organising Textures", Distill 2021) trained offline on a photo of
  rock lichen (`tools/nca/train_texture.py`, Colab L4, 6000 steps, 12
  channels, 128 hidden) runs in a GLSL3 shader: 3 RGBA float attachments,
  weights in a 16×128 float texture. Matches the numpy reference
  (`tools/nca/render.py`) to 2e-7. Behaviour, each measured on the GPU:
  - Pen and Plant SOW colonies on bare rock; a colony creeps outward (Eden
    front, 2% → 24% of the frame in 10 s at Speed 16).
  - The pen on lichen WOUNDS it and the colony regrows into the wound from
    its edges (half healed in 1 s, closed in 3). Strokes act once, on arrival.
  - Fade/Lifetime: Ring = the oldest parts die and the rock is recolonised
    after Regrow delay (waves; the Look's default, 20 s); Hold/Pen = each
    colony spreads for Lifetime, fades as one and is gone.
  - The picture settles: a photo of each cell follows it while young and
    holds once mature, so only the rim moves. The rule itself always runs
    at its trained rate — slowing cells made healing wounds blow up
    (|x| 38 vs 0.71).
  - Colour from the pen: a colony wears the colour it was sown with, and the
    colour spreads and heals with it. Only the lichen's orange takes the
    pen's hue (weighted by saturation and closeness to the orange), keeping
    each pixel's brightness, so the white crust and dark discs stay — a blue
    pen grows a blue-lavender lichen. White/grey pens and Plant keep the
    photo's colours. The pen now counts by its brightest channel, so a
    saturated blue (luma 0.11) plants too.
  - Light angle turns the whole Neural texture — grain, drip and the
    sunlight baked into the photo (135 = as trained): the rule's Sobel pair
    is rotated before it sees it. Stable at every angle, and under a 60-
    stroke storm at 225°. Per-colony angles (lichen grown along the pen's
    travel) were built and REVERTED: overlapping strokes made a patchwork of
    angles that blew the rule up (160 917 cells, values to 1e6).
  - Relief lifts the lichen off the rock: a height map (coverage plus a
    little of the picture's brightness) lit from Light angle — raised
    colony edges, embossed crust, a cast shadow on the rock. Picture only;
    Relief 0 is pixel-identical to the flat view. The Look sets 30.
  Model choice: of three Colab runs, lichenB (128 hidden) had the most
  detail and was the only one whose held wipes did not leak a spreading flat
  zone (`tools/nca/scar.py`). Colour and Details do not apply to Neural.
- **Growth: Curves — mycelium as free-moving smooth threads** (GrowMode 4;
  `GrowthCurves.js`). Hyphae steps one cell in one of 8 directions; here each
  tip is an agent with a float position and a drifting turning rate, and
  every step is an anti-aliased instanced segment drawn at canvas
  resolution, into the same state layout the view reads (r coverage, b birth,
  a lineage) — Colour, Colonies, Edge, Details all work. Threads taper by
  generation (2.2 cells, ×0.72 per fork); tips turn away from other threads
  instead of dying; **Density** (Advanced) sets the look-ahead — measured,
  a longer one lets more tips survive to branch (2.4–2.8% of the frame at
  the short end, 5.3–6.6% at the long); **Field src** is light the threads
  grow toward (dark→bright ramp: 40–54% → 90–94% of the colony on the
  bright half); **Pen** fades each piece from its own birth and never stops
  the tips (brightness by age measured on exp(−rate·age)). Strokes and the
  field are read back through a fenced pixel-pack buffer, not a synchronous
  readPixels (that stalled ~10 ms; Curves now costs 0.02–0.37 ms/frame), and
  not three r168's readRenderTargetPixelsAsync, which leaves the buffer bound
  and makes every other readPixels in the app fail with GL error 1282.
  Contrast and Field src are hidden for Hyphae, which never read them.
- **Growth: Edge — growth thins out before the frame** (Advanced,
  `growth.edge`, % of frame height, 0 = off). One helper, `edgeRoom()`, in the
  shared Variation GLSL; each engine brakes its own way: Single raises kill,
  Frost lowers undercooling (and melts slightly at the edge), Hyphae
  advances and forks less, Nested is pushed toward empty. A straight margin
  made every engine stop along a ruled rectangle (a picture frame), so the
  corners are a smooth min and the line wanders with the Variation noise.
  Measured on GPU at Edge 15, lit share of the outer 3% border: Coral
  20.7% → 0.0%, Snowflake 31.0% → 8.2%, Nested 35.8% → 0.3%, interiors
  unchanged. Nested still reads boxy (its dynamics draw a rim along any
  boundary); Mycelium did not reach the frame in the 25 s test.
  Edge is NOT written by the Looks (owner): it holds across Look changes.

### Changed
- **Noise that degraded over a session: three sin hashes swapped for
  Hoskins' hashes.** `fract(sin(dot(p,…))·43758)` on pixel coordinates plus an
  unbounded time term, measured on GPU over a 1920×1080 frame (ideal: 0.80%
  passing a 0.8% test, ~65k distinct values):
  CRT impulse specks passed 19% at the START (≈24× the intended density) and
  froze to 7 distinct values after 1 h; Signal Snow was 31× uneven at start
  and down to 77 values at 1 h; Noise grain was fine at start but collapsed
  to 14–52 values after 1 h (8× uneven after one minute at Speed 1). After
  the swap all three measure 0.81–0.84% and ~65k values at 0.5 s, 1 min, 1 h
  and 4 h. The grain's frame count is wrapped at 4096 inside the hash, so
  consecutive frames still agree across the wrap (measured: identical).
  **Looks change:** CRT impulse at a given setting is now ~24× sparser — the
  density its control was always meant to give. The "Old TV" preset was
  measured clean (its input stays under 2) and is unchanged.
- **Growth: Nested is drawn smooth, at output resolution** (owner: "still
  looks pixelated"). Its field is ±1 plateaus with one-texel cliffs, and the
  view was grid-sized (512 or 256), stretched 3–6× to the canvas: square
  blocks and dotted trails. Now the state is copied to a HalfFloat linear
  target and drawn up to canvas size through a cubic B-spline
  (GROWTH_UPSAMPLE), and the unchanged view reads that as its state, so
  colour, Relief and Details all see a smooth field. Two rejected versions,
  both measured: the B-spline inside the view cost ~7 ms/frame at 1640 wide
  (Relief samples the surface 9×), and one bilinear tap for Relief showed
  the grid as facets at Size 70. Cost now ~3 ms/frame at 1640 (view alone
  0.4 → 3.3 ms, Intel GPU), ~5 ms at 2048 (the cap). Other engines unchanged.
  Remaining: one-texel specks from the finest scale are softened, not gone —
  they are the simulation, not the drawing.
- **Growth: GrowRes is back for every engine** (owner: "missing the higher
  res option"). The Looks commit had made Size choose the grid in Single and
  Nested and hidden GrowRes outside Frost. It is now RELATIVE — Low · Normal
  · High = ½ · 1 · 2 × the grid Size picks, capped at 1024 as the old
  absolute option was — so Size keeps its range and Looks (Normal) are
  unchanged. Same index as before, so Frost's saved 256/512/1024 keep their
  meaning. Measured on GPU: Lichen/Coral/Snowflake 256 · 512 · 1024 wide;
  Mycelium at its Look's Size is already 1024, so High changes nothing there.
- **Growth: Mycelium threads fade a little with age** (owner). Brightness
  eases toward 60% and saturation toward 70% over ~20 s. Measured on GPU:
  V 0.98 fresh → 0.80 at 10–20 s → 0.67 past 30 s; S 0.25 → 0.19.

### Added
- **Growth: Lichen sows five colonies** (owner). Choosing Lichen plants the
  centre spore and then four more (`plants` on the Look), 1.2 s apart — a
  colony's hue is keyed on the second it was planted, so spores sown in one
  frame would share one colour. Clear or another Look cancels any still
  pending. Measured on GPU: five stamps in five distinct seconds, 18–31k
  living cells each at 14 s, hues 8° / 103° / 82° / 57° / 105°; the clock is
  monotonic, so every choice of Lichen gives a new set.
- **Growth: Colonies — a colour per planting.** Owner's lichen photo: separate
  coloured patches meeting at borders. Every engine but Nested already stamps
  each cell with its colony's planting time (alpha, inherited by whatever the
  colony grows into), so the view offsets hue by a random value per second of
  that stamp, eased between seconds — one colour per spore, a smooth drift
  along a stroke rather than per-frame confetti. Advanced param
  `growth.colonies` (± share of the hue wheel, 0 = off, hidden in Nested);
  Lichen sets 35, LOOK_BASE 0. Hash is Hoskins', not fract(sin). Measured on
  GPU (Chrome for Testing, three spores 2.5 s apart): Lichen 73/76/73° → 7/83/111°,
  Coral 20/20/20° → 310/30/58°, Snowflake 277/276/273° → 224/283/303°; Nested
  0 bytes changed. Mycelium's age-walk still dominates its colour there.
- **Growth: Mycelium — growth made only of 1-px lines (a fifth Look).** A
  new engine (Hyphae, growth.mode 3): a cell is empty, thread, or a tip
  with a heading; an empty cell becomes a tip only when its ONLY occupied
  neighbour (of eight) is a tip pointing at it, so threads can never thicken
  and keep clear of each other. Tips retire once their child exists; forks
  come from a rare per-step side rule; headings wander and lean lightly on
  the drifting field; colour walks with age. Strokes seed sparse tips where
  they arrive (a stroke marked occupied could never sprout); a spore is
  eight non-adjacent spokes. Size = grid (1024 / 512 / 256); Variation =
  wander; Branching in Advanced. Measured on GPU at 1024: 0 filled 2×2
  blocks (true 1-px lines), ~7 ms/frame. Three failures on the way: a share
  of parents staying tips doubled the tip count every few steps (41 000
  tips, grid packed in 3 s); a per-step fork chance of 1.4% forked every tip
  ~10×/s; and the sin-based hash — at pixel coordinates up to ~1000 it let a
  0.14% test pass 16–17% of the time (Hoskins' hash12: 0.16%, flat).
- **Growth: Size spans ~5×, and Variation shows at any Size.** Owner: "make
  the size vary in the same canvas … make the scale a bit wider". Diffusion
  can only move within 0.2–1 (seeds die below, unstable above), so Size as
  diffusion gave 2× in stripe width and Variation, which only widened, had no
  room near the top of Size. Now Size (0–100) picks the grid too — 512, then
  256 past the middle, continuous across the switch (512 at D 1 = 256 at
  D 0.25) — and a grid change RESAMPLES the colony (nearest copy of the float
  state, ages and stamps included) instead of wiping it. Variation swings
  diffusion ±2.3 octaves clamped to the living band. Measured (stripe width,
  px of a 1024 canvas): Size 0/50/100 → 10/24/48; Variation 100 at Size 50
  spreads 10–38 px across one canvas; a colony crossing 512 → 256 went 6.6% →
  8% alive → 34% and kept growing. Frost reads Size as grid spacing
  (0.045 · 0.5^(1.2·s), floor 0.02). Look values converted to the new scale.
- **Growth: Looks and a live set — the panel rebuilt around what you play.**
  45 controls, most irrelevant to the mode on screen, and settings that
  silently broke a named look (Feed +5.8 and a Lifetime turned "Mitosis"
  into static dots with a dead centre) — the owner's verdict: confusing and
  apparently broken. Now:
  - **Look** (Mitosis · Lichen · Coral · Snowflake) writes every value that
    shapes the result, clears and plants. A loader, group 'global' like
    glsl.preset, so Display States capture the real values. Re-picking the
    Look already shown re-applies it — new `reselect` flag on SELECT params,
    UI-only so a MIDI knob repeating one index cannot reset it; without it
    the app started on "Mitosis", choosing Mitosis changed nothing, and the
    frame stayed black.
  - Each Look verified in the built app: Mitosis needed Kill −2 to divide
    from a spore at all (1 → 68 → 237 cells in 15 s; 7 other settings grew
    nothing); Snowflake needed 512 / Size 0.25 / Heat 2.0 to stay inside
    the frame (every 256 setting reached the edges by 12 s).
  - **Live set:** Look · Speed · Size · Variation · Fade · Lifetime ·
    Details · Colour · Plant · Clear. **Advanced** (collapsed) shows only
    the current engine's controls.
  - **Fade** (Off · Pen · Hold · Ring) + **Lifetime** replace Lifetime /
    Grow time / Fade time / Pen fade. **Details** replaces Lines and Rings:
    first half 1-px outlines (Frost: growth rings), second half fades the
    fill to pure line art. **Zones** (Advanced) blends Pattern A → B from the
    built-in drifting field, so Lichen does not depend on the Noise source's
    setup. **Size** also sets Frost's grid spacing (crystal size).
  - Removed params: growth.life, growTime, fadeTime, penFade, lines,
    crRings (unknown ids in saved data are skipped).
- **Growth: Lines — the growth as 1-px line art.** View only, every mode:
  the ½ contour of the raw surface Relief lights, one grid texel wide at
  any slope (height distance ÷ gradient per texel), faded on flat ground;
  Frost's rings join in; background = Ground. Measured lit runs 1.9–2.2
  texels (Single, Nested), 3.7 (Frost, rings beside the outline). A Line
  levels control (several contours) was built, measured and removed: these
  fields are steep cliffs, so extra contours merged into a fill (runs of
  6–8 texels) or, kept apart, faded to nearly nothing.
- **Growth: Frost growth rings — thin inner lines that drift.** Rings /
  Ring gap. View only: a line wherever a solid cell's time-as-solid (the
  age channel, real seconds) crosses a multiple of Ring gap — where the
  front stood that long ago. Every cell ages, so the rings drift outward by
  themselves and new ones rise from the centre. Kept ~1 px thin at any gap:
  texel distance = phase distance ÷ the age gradient from the neighbours;
  faded where the gradient is ~0 so plateaus do not smear into bands. With
  Relief they are grooves (a cos¹² profile in the relief surface). Shows a
  hexagonal nucleus ring and chevrons along each arm. Rings 0 adds exactly
  zero to both paths.
- **Growth: Pen fade — growth fades with the pen's own Fade.** A toggle;
  while on, each part decays as exp(−rate·age) from its stamp with
  rate = −60·ln(1 − a), a = min(1, draw.fade·0.5) — DrawLayer's per-frame
  curve at 60 fps — and clears below one 8-bit level. Single dissolves
  (the squared kill ramp on 1 − keep), Frost melts (solid capped at twice
  the remaining brightness). Replaces Grow time / Fade time while on.
  Measured, stroke drawn over 3 s with the seed fading as the pen does at
  Fade 0.04: brightness halves every ~0.57 s from drawing, left third gone
  by 5.5 s, right by 8 s, cells still changing throughout. Found on the
  way: a faint seed inoculated Frost without stamping it, and that crystal
  could never fade — any acting seed now stamps.
- **Growth: Variation — the pattern's size varies across the canvas.**
  Variation / Var size / Var drift. One slow value-noise field (three
  octaves, aspect-corrected, drifting on the lineage clock) shared by the
  three step shaders (GROWTH_VAR_GLSL): Single raises diffusion by up to
  1.5 octaves (stripe width ×1…×1.7), Frost raises latent heat by up to
  50% (thinner, branchier arms), Nested swings the fine↔coarse bias ±2.5.
  Up-only in Single and Frost, and measured: with 5 px seeds coral dies
  below D ≈ 0.2 and maze below 0.15 (both grow on to 0.6), so the first
  ±1.5-octave swing killed seeds and left islands no front entered; ±40%
  heat filled low-heat regions solid. Variation 0 computes exactly what it
  did before (the field returns 0).
- **Growth: Grow time fades like the brush — in drawing order, still
  moving.** It stopped the whole picture at once, frozen. Two causes: a
  colonised cell inherited the NEWEST neighbouring stamp, so the end of a
  stroke won wherever growth met and everything shared its final time; and
  a held seed re-stamped "now" every frame. Now a cell inherits its
  PARENT's stamp (the neighbour with most B / p), a seed stamps once — and
  again whenever the stroke ARRIVES (a rise against last frame's seed, kept
  in its own small target), so growth racing ahead of the pen cannot give
  the whole stroke its start time. Past Grow time a part stops spreading
  but keeps living; over Fade time Single dissolves (kill ramp, squared so
  it spans the fade) and Frost melts (linear, done in exactly Fade time).
  Measured, stroke drawn left→right over 3 s, Grow 3 / Fade 3: Single left
  third fades 3.0→7.0 s, right 6.0→9.0 s, 80–99% of cells changing during
  the fade; Frost left 3.0→5.5, right 5.5→7.5 (was: both together).
- **Growth: Relief — the growth lit as a carved surface.** Relief, Bevel,
  Light angle, Gloss, Ground. Each mode's raw field is the height (B,
  multi-scale v, crystal p): lighting the contrast-clamped display value
  drew hairline outlines, because it is plateaus with one-texel cliffs,
  while the raw fields are smooth domes. Sobel gradient over ±Bevel texels,
  Lambert normalised so flat areas keep their colour exactly, Blinn
  highlight, and cavity shading (a point below its ring's mean darkens) so
  cell floors read deep. Ground lifts the low areas into a surface. Relief 0
  is bit-identical to before: 0 differing view pixels against HEAD in all
  three modes (GPU, same state fed to both).
- **Growth: reaction-diffusion seeded by Draw (source 33).** Gray-Scott on
  RGBA32F ping-pong targets (src/inputs/GrowthRD.js, shaders GROWTH_RD_*):
  coral, lichen, mazes, fingerprints, dividing cells growing OUT of a seed.
  Seed src (default Draw) inoculates wherever it is bright, every frame —
  paint a line and coral grows from it; Plant drops one spore at
  (PlantX, PlantY). Field src (default Noise) blends Pattern A → B per
  pixel, so one colony grows several textures in zones, like lichen on
  stone. Feed ± / Kill ± (in thousandths: ±10 / ±5) / Scale are the
  performable knobs. Seeding moves a
  cell toward the classic A 0.5 / B 0.25 inoculum (B only rises, A only
  falls); raising B alone on full food let Spots die from a spore. Scale is
  the diffusion rate: at a fixed Da = 1 three of ten patterns died from a
  drawn line; at the 0.21 default all ten take from a line (measured on GPU;
  Worms re-tuned to f .050 / k .063 — the common .078 / .061 died at every
  Scale). Mitosis and Spots still need more than a small spore.
  Steps are fixed-size and counted against real dt, so frame rate changes
  smoothness, not speed; the grid follows the canvas aspect. Allocated on
  first use, stepped only when the consumption fixpoint says it is needed.
  Panel: Draw workspace → Growth.
- **Growth: Frost mode — growing crystals.** Kobayashi's phase-field model
  of dendritic solidification (1993): phase p and temperature T, latent heat
  K slowing the crowded front, j-fold anisotropy ε = ε̄(1 + δcos j(θ − θ0)),
  noise splitting the tips. Two passes a step (ε terms, then the step — the
  anisotropic terms differentiate products of ε and ∇p). Isotropic 9-point
  Laplacian: with the 5-point one a 6-fold crystal grew as a cross.
  Fold / Aniso / CrysAngle / Heat / Branching; Field lowers the local melt
  temperature. Half rate: ~8 s for a whole crystal. Measured (Intel UHD 630,
  A/B alternated after warm-up): 11 ms/frame at 256, 18 at 512×288 — about
  twice Single.
- **Growth: Grow time + Fade time — fade at max grow time.** Each planting
  grows for Grow time, stops (frozen, and it may not colonise further),
  fades over Fade time and clears. Per colony, through a lineage stamp in
  the state's alpha: Plant and fresh strokes write "now", colonised cells
  inherit their colonisers' stamp. Verified on GPU, two plantings 2 s apart:
  each grows 3 s, holds its size while fading 2 s, clears, 2 s apart
  (Single and Frost). In Frost the stamp travels through the diffuse
  interface (p > 2%): carried only by solid cells, front cells crossed 0.5
  unstamped and regrew the crystal after its reset.
- **Growth: Nested mode — patterns made of patterns.** McCabe's multi-scale
  Turing patterns (2010) beside Gray-Scott (growth.mode Single / Nested): five
  activator/inhibitor pairs at doubling radii; per pixel the pair with the
  smallest |activator − inhibitor| moves the value toward its winning side,
  coarse pairs stepping further, so large structure forms first and finer
  grows inside it. Blurs from a six-level HalfFloat pyramid rebuilt each
  step, sampled with a cubic B-spline (four bilinear taps) so coarse levels
  show no grid. Starts from a uniform −1, which is exactly stable, so it
  grows outward from Plant / Draw / a noise seed. Field → per-pixel
  fine↔coarse bias; HueSpread colours by the winning scale. Runs at a
  quarter of Speed (a step moves far more than a Gray-Scott step): a spore
  fills the frame in ~10 s. Measured on Intel UHD 630, 512×288, Speed 16,
  alternating conditions after warm-up: Multi-scale 5.1–5.5 ms/frame,
  Gray-Scott 6.7–7.2. iPad not measured.
  An untouched grid must stay still, and did not: a seed of faint residue
  (1/255) lifted every cell off −1, and the pyramid's half-float rounding
  (~1e-4 between "equal" blurs) then patterned the whole frame at once.
  Seeds now ignore luminance below 5% and a step needs a difference above
  2e-3; still-grid cases (no seed, black, 1/255, 12/255, mode switch) stay
  at exactly −1 while spores and strokes still grow.
- **Growth dies from its oldest part: Lifetime + Regrow delay.** The state's
  spare blue channel holds each cell's age in real seconds (the frame's dt
  shared across its steps, so Speed does not change it and a paused colony
  stops ageing). Past 75% of Lifetime a cell gets extra kill; one that dies
  of age goes barren (negative age) for Regrow delay seconds, held dead,
  then the living edge may take it back. Long delay → an expanding ring
  with a dead centre, as lichen and fairy rings grow; short delay → the
  colony renews itself from the inside. Verified on GPU: with Lifetime 0
  the oldest cell reaches 16 s and nothing dies; with 4 s the oldest stays
  near 4 s and barren ground grows 232 → 9302 cells over 16 s.
- **⇢ Grow** in the Draw workspace (next to ⇢ Warp / ⇢ Key): one click
  routes Foreground → Growth seeded by Draw. Growth only steps while
  something consumes it, so without a route its whole panel was inert.
- **The consumption fixpoint's pullers are now a closure, not hand terms.**
  Motion, Particles and Growth each read other sources only while needed
  themselves; `_pullers` in main.js lists them as rows and a loop closes the
  set. Two pullers were hand-closed; a third would have been nine terms.
- **Beats: lock an animation loop to the tempo.** *Beats* (Off / 1 / 2 / 4
  / 8 / 16) on M1 and M2–M4: one loop of the current take lasts exactly N
  beats of global.bpm, phase-locked to main.js's beat counter (passed to
  ModelSlots.apply and in scene3d.render's inputs), as the movie decks' BPM
  Sync. RangePlayer SETS each lane's phase from the beat clock instead of
  advancing it; Anim Speed keeps only its direction. Loop counting is now in
  cycles (phase ÷ the take's period) and restarts after the frame's phases
  are set — measured in raw phase, a take of another length looked as if it
  had played many loops and Advance fired every frame — and under Beats the
  restart snaps to the bar line so changes do not drift. Verified: node —
  Loop / Ping-pong / reverse on the grid, Advance every 8 beats for ten
  changes; real SceneManager + Haraldur6 — take every 2.00 s at 4 beats,
  120 bpm; app — 14 @0.9 s, 15 @2.9 s, 16 @4.9 s.

- **Star the takes you like.** Right-click a take on the timeline strip to
  star it (gold stripe; ★ in the Segment menu; right-click again to unstar).
  While any are starred, Advance Next / Random choose only among them — all
  takes while none are. Stars are kept per model file + clip in
  localStorage `imweb.takeFavs` (src/state/TakeFavs.js), so a file finds
  its stars in any slot; advanceTake asks for them only when it advances.
  Choreography offsets still count all takes. Verified: node — Next 1→2→4→2,
  reverse 1→4→2→4, Random only 2 / 4, none starred = all; app — stars on
  14 and 16 from the strip, ★ in the menu, Next from 13: 14 → 16 → 14 → 16.

- **Mirror a model.** *Mirror* (M1 in Transform: scene3d.mirror; M2–M4 after
  Wire: modelN.mirror) flips the model left↔right about its own centre —
  scale x negated before rotation, so it is the model's own axis, not the
  screen's. For a rigged figure that is its motion with the sides swapped,
  doubling the takes; three flips the face winding for the negative scale.
  A toggle, so a controller can flip it on a beat. Verified on WebGL2 with a
  deliberately lopsided fixture: unmirrored matches its own reflection 94 %,
  mirrored 99.9 %; same pixel count and brightness (winding right).

- **Keep a speed per model file.** A line under Anim Speed (M1, M2–M4):
  *Keep* remembers the current speed for that file, and importing it again —
  button or drop, any slot — plays it at that speed; ✕ forgets. Saved only
  by pressing Keep (a controller on Anim Speed must not rewrite it), applied
  only on import (a recalled state carries its own speed). localStorage
  `imweb.modelSpeed`, per origin. Verified in the app: keep 0.30 for
  Haraldur6 in M2, set 1.00, re-import → 0.30; ✕ forgets.

- **M1 can follow too — and a closed loop is a round.** M1 gets Follow /
  Offset / Delay (scene3d.anim.follow / .offset / .delay); its own Advance
  waits while it follows. A follow loop with a Delay in it is a round: one
  change travels round the models forever. A loop with no Delay is broken at
  its lowest model, which conducts. Round members join without copying their
  leader (all copying at once made them march in unison), and followers now
  watch a per-model change count rather than the take value, so a wave that
  lands a model on the take it already holds still passes on. Verified in
  node (zero-delay loop conducts, round carries one wave through a wrap,
  M1 following M2, all chain checks unchanged) and in the app (M2 Advance,
  M1 Follow M2 at −1: 13/14 → … → 18/19).

- **Choreography across M1–M4.** M2–M4 get *Follow* (Own / M1–M4),
  *Offset* (−16…+16 takes) and *Delay* (0–10 s): a follower plays its
  leader's take + Offset, Delay seconds after the leader changes — a canon
  from one controller on M1's Segment, or from M1's Advance. The leader is
  polled each frame (hand, controller and Advance all count; changes queue,
  so quick ones replay in order behind the delay); chains settle one frame
  per link; offsets wrap within the follower's own takes; whole clip maps to
  whole clip; a follower's own Advance is paused. Verified in node (offsets,
  wrap, chain with delay, ordered replay, Own freezes, self-follow ignored)
  and in the app (M1 Next + M2 Follow M1 at +1: 14/15 → … → 18/19).

- **Auto-advance through the takes.** *Advance* (Off / Next / Random) and
  *Loops* (1–16, default 2) on M1 and M2–M4: after Loops cycles of the
  current take, Next moves to the following one (backwards while Anim Speed
  is negative), Random to any other. It goes through the Segment param, so
  Morph blends the change and the row and timeline follow. A cycle is a wrap
  in Loop mode (length − seam with a Seam), a there-and-back in Ping-pong and
  Sine; any range change restarts the count, measured in phase so a restart
  mid-cycle still waits for full loops. Needs two takes or more.

### Changed
- **A take of the same length as the current one starts at its beginning.**
  The Length work treated any same-length range change as "the window moved"
  and kept the loop's phase, so with Length off, picking a take as long as
  the current one started it mid-way. Phase is now kept only while Length is
  on (sliding Start), as intended.

- **Texture = Image: a model can wear a picture of your own.** *Image* is
  appended to M1's Texture Source and to M2–M4's Texture; choosing it shows
  a *Load image* picker under the row, and loading a picture selects Image.
  SceneManager.setModelImage keeps one texture per model (sRGB, repeat;
  flipY by the model's format — glTF unflipped, COLLADA / OBJ / STL flipped).
  Pictures are stored in the same IndexedDB store as models under their own
  `image:` keys; states record the names (extra.modelImages) and restore them
  after the slot models, flagging one this browser does not hold. T-Disp
  Source does not mirror Image yet. Verified: WebGL2 render with the real
  SceneManager / ModelSlots (M1 green, M2 red — pixels where each model is);
  headless app flow (picker hidden until Image, load → ✓ name + Texture =
  Image; state saved, image and texture changed, recall restores both).

- **Each model can wear its own texture.** M2–M4 get *Texture*: *Shared*
  (default — the main Material, as before) or any texture source, which gives
  the model its own copy of the main Material wearing that source. The copy
  is built with the same shader hook and synced from the main one every frame
  (standard properties by copy(), the hook's uniforms by value), so colour,
  roughness, glow, warp, blob and displace still apply to every model; the
  map, glow map and mapping are the model's own. A recompile is asked for only
  when the main material's version, map presence or mapping changes. Stays
  shared while the Hypercube instancer is adopted. Verified on WebGL2 with the
  real SceneManager / ModelSlots: M1 green camera, M2 red noise — pixels red
  where M2 is, green where M1 is; roughness change reaches M2; no shader
  errors; back to Shared restores the main material.

- **Animation timeline strip.** Under each model's Segment row (M1–M4), the
  clip as a bar: takes as alternating bands (⟲ tinted), cut lines, a motion
  curve (per-frame speed, splice frames left out), the playing range and a
  live playhead. Click a take to play it — through the Segment param, so
  Morph applies; drag to set a range or trim its edges (with Length on, drag
  moves Start); pinch / ⌥-scroll zooms, shift-scroll pans, double-click
  zooms out; hover reads time and take. Static layers are cached per clip,
  view and width; the loop idles while the strip is off screen.
  (src/ui/components/ClipStrip.js)

- **Seam and Length for animation loops.** *Seam* (s): in Loop mode the
  last Seam seconds of the range blend into its first, as an audio loop
  crossfades its splice, so any take loops forward without a jump — a
  second action per loop plays the start region under the fade (capped at a
  third of the range). *Length* (s, 0 = off) replaces Anim End: the loop has
  a fixed length and Start is its start point; sliding Start moves the
  window keeping the loop's phase, and a jump of more than 0.1 s in a frame
  blends with Morph. Synthetic test: the per-frame step through a wrap falls
  from 0.98 to 0.022 (0.017 is plain playback); weights stay summed to 1
  through seams and rapid morphs.

- **Segment menu for animations.** On M1 and M2–M4, under Anim Start /
  End, a menu of the takes inside the clip. A baked Poser animation is short
  takes spliced by hard cuts — single frames where the pose jumps 4–15 rad —
  so the clip is sampled at 30 fps and a cut is a frame that moves more than
  1 rad and 3× both its neighbours. Each take is a segment, played exactly as
  the file has it: Haraldur6 (98 s) gives 53, found in ~30 ms, some half a
  second long. A clip with no cuts falls back to cutting where the figure
  nearly stops. ⟲ marks a take whose last pose matches its first. Segment
  is a parameter (`scene3d.anim.segment`, `model2/3/4.animSegment`), so a
  controller can pick takes — right-click / Ctrl+click its row. Group
  'global', not captured: states capture Start / End, and the row follows
  them (an exact take shows as that take, anything else dims it). Anim
  Start / End no longer round to 0.1 %: that is 3 frames of a 98 s clip.
  Dragging still steps by 0.1.

- **Loop mode and Morph for animations.** *Loop* (as before), *Ping-pong*,
  or *Sine* — back and forth, easing to rest at each end so the turn has no
  jolt; neither of the last two ever jumps. *Morph* (s, default 0 = cut):
  when a new range would make the figure jump, the old loop keeps playing
  while the new one blends in, weights summing to 1 so the pose never sags
  toward rest. Up to four loops blend at once. The player now sets each
  action's time itself and draws that pose, instead of letting three advance
  the time and pulling it back afterwards — which drew one frame outside the
  range at every wrap.

- **Anchor: Follow body.** On M1 and M2–M4, *Follow body* keeps an
  animated model on its rotation point: the body is held in place while
  the animation plays, so a walk happens on the spot and a spinning figure
  turns about itself instead of about where it started. *Load centre* (the
  default) is the old behaviour. A rigged model follows the moving bone
  nearest its centre, found by playing the clip through once. On a Poser
  figure the plain nearest bone was the root, which never moves. An unrigged
  model follows its own centre. On Haraldur12 the worst distance of the body
  from the rotation point fell from 31% of the figure's size to 15%; what
  remains is the pose itself, arms and legs reaching out.

- **Play part of an animation: Anim Start / Anim End.** On M1 and on each
  of M2–M4, the clip plays and loops only between Start and End (in % of
  its length), forward or in reverse. The slot panel shows the clip's
  length and the part being played. M2–M4 also get **Normalize**, like M1's
  Normalization; its default matches the old fixed size.

- **M1 joins the model tabs, and a drop goes where you are looking.** The
  Import section is now one strip of tabs, M1–M4. M1 is the main object, with
  its Import, Folder, Back to Geometry, size and animation controls plus
  Wireframe and placement. Dropping a model file loads it into the selected
  tab. It used to always replace M1; ⌥-drop still fills the first empty slot.
  M1's Transform (position, rotation, spin, scale, normalization) now lives
  in its tab rather than a separate section, and its animation controls
  appear whenever the model has animation, however it was loaded. Before,
  they showed only after the Import button, never after a drop or a recall,
  and the clip menu stayed at "None".

- **Model slots: Wire and animation.** Each of Model 2–4 can be solid, wireframe
  or follow the main object's Wireframe, independently of the others. A
  model with animations gets Play, Clip (with the clip's name shown) and Anim
  Speed, like the main object. Node animation plays; bone deformation does
  not, the same limit as the main object. Checked on a test model with two
  clips: each clip moved the node it animates, and Play off froze it; the
  renderer drew the model's edges only when that slot was set to Wire.

- **3D scene: up to four models at once.** Three extra model slots
  (Model 2–4) sit in the scene next to the main object. Each has its own
  Import, Clear, show/hide, position, rotation, spin and scale, all
  mappable to controllers. ⌥-drop a model file to put it in the first empty
  slot. For now the slots share the main Material; per-slot material and
  animation come next. Display States remember which model is in each slot
  and where it sits, and imported files are kept in the browser, so the whole
  arrangement comes back after a reload. Checked by counting what the
  renderer draws: each model adds exactly its own triangles, and hiding it
  removes exactly those.

- **Noise › Tile — seamless textures.** Turn it on and the noise repeats
  exactly across the edges of the frame, so it can wrap a 3D object or tile
  as a material without a visible join. The whole chain tiles, not just the
  base pattern: fractal layers, warp, and Layer B too. Scale and the other
  size controls snap to whole cells while it is on. Simplex and Hex can't
  tile (their grids are slanted), and the panel says so when one is chosen.
  Noise on the 3D material now uses Tile automatically — before, only the
  Psrd type tiled there, and only at even Scales. Checked by rendering each
  type, then again shifted by exactly one tile: identical, pixel for pixel,
  for every supported type (a difference of 25–56 without Tile).

- **Displace › Edge** chooses what fills the part of the frame that the
  displacement pushes away: Mirror (the default), Wrap, Clamp (the old
  streaks) or Black. A nearly flat displace source shifts the whole picture,
  so there is always an edge to fill. Wrap together with Noise › Tile makes
  the join invisible.

- **Noise › Stretch, and 28 more recipes.** Stretch pulls the noise long
  along the Rotate direction and fine across it — the missing ingredient for
  hair, fur, grass, wood grain, rain and brushed metal, none of which could be
  built before. The recipe menu is now 45 entries grouped as Nature, Organic,
  Materials, Patterns and Signal (plus your own), and hovering one says what
  it is built from. The original 17 keep their positions, so controllers
  mapped to them still recall the same looks.

- **Noise warns when Full resolution meets a heavy setting.** At Full, a
  note under Resolution names what makes the current settings expensive —
  high octave counts, warp, Layer B, RGB — so you know what to trim if the
  frame rate drops. Measured on a Radeon Pro 5500M: at 512 every
  combination stayed under about 5 ms, while at Full the heaviest (RGB with
  Double warp and Layer B) took 19.5 ms — more than a 60 fps frame by itself.

### Changed
- **Noise is rebuilt as stages you combine, with recipes.** The old list of 41
  types held exact duplicates (White = TVStatic = WhiteNoise, Perlin = fBm,
  DomainWarp = DomainWarp2, all measured pixel-identical), several broken
  patterns (a one-arc Truchet, a "hex" grid of slanted ovals, a Gabor that was
  a flat repeating tile, all invisible below Scale ≈ 20), and gradient noises
  washed out to a standard deviation of 13/255. It is now 19 types in four
  families — Smooth, Cells, Pattern, Grain — and every type goes through the
  same stages: coordinates (rotate, Polar, Tunnel, aspect lock), warp (Domain,
  Double, Curl), fractal (Off, fBm, Turbulence, Ridged), a second **Layer B**
  combined with the first (Mix, Add, Multiply, Screen, Difference, Min, Max,
  Mask, or B warping A), shaping (Contrast, Brightness, Contours, Posterize,
  Gamma) and colour (Two-Tone, RGB, Spectrum). Voronoi, Hex and Grid share an
  Output choice — Distance, Round, Edges, Cell ID. **Recipes** give 17 named
  combinations, from Marble and Cracked Earth to Stained Glass and Tunnel. Each
  one is complete, stays fully editable after you pick it, and can be saved
  as your own.
- Smooth types now all have the same contrast, and it holds at any octave
  count. Speed and the new Drift X/Y are integrated per frame, so an LFO on
  Speed changes the rate instead of scrubbing back and forth. Colour 1 is now
  the low end and Colour 2 the high end, so Gamma darkens as you'd expect.
  Grain types can render at full output resolution (Resolution: Full) rather
  than being magnified from 512².
- Saved states, banks and projects are translated on load to the nearest new
  settings, including the factory bank.

### Fixed
- **Growth: Gloss and Branching barely did anything.** A per-control audit
  (same start, one control changed, GPU) found every control wired and
  effective except these: Gloss 20 → 90 moved the picture 1–2/255 (a
  pow-48 highlight only steep slopes ever reached — now pow 16, ×1.5:
  10–13/255), and Branching 0 → 0.04 moved Frost 5/255 (range now 0–0.5,
  where it saturates at 13/255; default unchanged).
- **Growth: a new Plant or stroke in a dead centre did not grow.** Barren
  ground (Regrow delay) killed ALL growth, including the owner's new
  planting. Letting "young" neighbours in failed (measured: a re-colonised
  cell inside the old colony is young too, and the dead centre never died)
  and was reverted. Now barren ground keeps the lineage stamp of what died
  there and opens only to a living neighbour with a newer one: the dead
  centre stays dead (60% → 0%), a replant spreads over it (barren 96% → 0%
  in 2 s around it).
- **Draw fade left a grey ghost of every stroke.** The fade multiplies an
  8-bit canvas by (1 − a), so values under 0.5/a levels rounded to no change:
  at the Fade button's 0.04 everything below 25/255 stayed forever, and fades
  under ~0.004 did nothing at all. The decay is now accumulated and applied
  in ≥2% chunks (floor ≤ 25 levels), and a color-burn pass (254/255 source:
  v → (v − 1/255)/(254/255), exactly one level at the bottom) clears below
  that at the chunked fade's own floor rate. Measured in Chrome for Testing:
  0.04 reaches true black in 136 frames (was: stuck at 25), 0.001 in ~90 s
  (was: never moved); the fade curve above the floor is unchanged.
- **A state recall scrambled a choreography round.** A recall restores
  every model's take in one frame, and choreography passed that on as a
  performance change — a round started a wave from every member at once.
  Now, for a second after any recall (extended each frame while a recall
  morph glides — from the frame loop, since a morph can be cancelled without
  a morphEnded event), followers adopt their leaders' restored takes and pass
  nothing on. Node: before, a round turned to four waves; after, the restored
  arrangement holds and the next change travels as one wave.

- **Animations leaked mixer actions when the clip kept changing.** The
  player rebuilt its pool of twin actions (Morph, Seam) every time a clip
  came back, and the mixer keeps a cached action per twin — a controller
  flipping the Animation / Clip choice grew that cache without bound (8 → 32
  → 152 actions over 50 flips). One pool per clip is now kept and reused:
  8 after 50 flips.

- **A model's image could come back upside down after a state recall.** An
  image's orientation was decided when it loaded, from whatever model was
  there at that moment — and a state restores M1's model separately, so a
  glTF M1 could get its picture flipped the COLLADA way. Orientation now
  follows the model the image is on every frame (SceneManager.syncImageFlip,
  M1 and M2–M4), re-uploading only when it changes, so restore order no
  longer matters.

- **A model wearing Noise as its own Texture got no noise.** Noise is drawn
  only when something uses it, and that check read M1's Texture Source only —
  so M2–M4 wearing Noise while M1 did not showed a texture nobody drew. The
  check now includes any loaded, visible slot wearing Noise, which also forces
  Tile on as the 3D material needs.

- **Second screen blank after refreshing the main page.** The output window
  is found by name, so after a refresh the click handed back the OLD window
  and wrote the page into it again; its previous script's global scope was
  still there, the second `const c` threw "already declared", and nothing
  ran. A reused window is now navigated to about:blank first (a fresh
  global) and written once that document is ready. Verified headless with
  real clicks: open, reload, open again — same window, fresh scope, frames
  arriving.

- **Recordings now match what you see.** With a fixed record size (720p,
  1080p…), a recording of layers that leave parts of the picture see-through
  (a 3D scene over Particles, for example) built up every earlier frame in
  those parts: a washed-out haze with frozen ghosts of the 3D scene that the
  live output never showed. The live view hid it because the canvas sits on
  a black page; the recorder copied the frame without clearing first. Each
  frame is now copied over black, as the page shows it. The same fix applies
  to four other copies of the output: the spectral-image grab, Draw's
  Output ink, the AI vision frame and the change-detection hash. Checked
  with real recordings, before and after: the particle area's brightness
  crept from 141 to 147 before, and stays steady at about 80 now, matching
  the live view.

- **Rigged models now rotate about their own centre, at the right size.** An
  imported model is centred on its rotation point and normalised by its
  bounding box, which was measured from the skin's raw vertices rather than
  where the bones actually draw them. For a Poser figure that put the
  rotation point 90% of the figure's size away from the body, so it swung
  round an empty point, and it came in at about a third of its proper size.
  The box is now measured as drawn: the rotation point sits 0.2% from the
  body's centre, and the figure normalises to the same size as any other
  model. Unrigged models are unaffected.

- **Poser animations now play.** A COLLADA file from Poser loaded as a still
  pose, while one from 3ds Max moved. The reason isn't the skeleton: Poser
  writes each bone's rotation axis and position as separate channels
  (rotateX.ANGLE, translate.X…), and three.js's COLLADA loader only
  understands whole-matrix channels, so it quietly dropped them all. ImWeb
  now rebuilds those channels into a playable animation, for M1 and for
  M2–M4. Checked on Haraldur12.dae: the loader alone built 0 tracks, now
  225 (75 joints, 98 s). The rebuilt rest pose matches the loader's own
  exactly, and the figure walks, turns and gestures with its skin following.
  avatar.dae (3ds Max) still plays through the loader, unchanged.

- **Back to Geometry briefly showed a sphere whatever shape was selected.**
  It passed the menu label ("Basic: Torus") where a geometry name was needed,
  which fell back to a sphere with a warning until the next frame corrected
  it. It now leaves the rebuild to the next frame, which uses the right name.

- **An imported 3D model now survives a reload.** A model you dropped in or
  picked with Import was remembered only by its file name, so after a reload
  the scene showed a placeholder and asked for the file again. The model and
  its companion files (.bin, .mtl, textures) are now kept in the browser and
  come back when a state that used it is recalled, or a project that names it
  is opened. The Import button now also records the model in the state, which
  it never did. The "please load manually" warning now appears only when a
  model genuinely can't come back. Checked: a renamed model, dropped in and
  saved into a state, came back after a reload; with its stored copy removed,
  the same recall showed the warning instead.

- **Noise Scale now zooms from the centre of the frame, not the bottom-left
  corner.** Checked with Offset at 0 across Scale 2–13: the centre pixel holds
  its value (111–116) while the bottom-left one swings from 45 to 190. Tiling
  is unaffected — every type still repeats exactly.

- **Displacement no longer smears streaks along the edge of the picture.**
  Wherever the displacement pushed a pixel past the border, it read the
  border row itself — every such pixel the same row — so strong displacement
  drew a band of vertical streaks along the top (or bottom, or sides). The
  displaced picture is now mirrored at the border instead. Measured on a
  random test image: 51 of 63 row pairs in the edge band were identical
  copies before, 1 after (the fold line). Anything not pushed past an edge is
  unchanged.

- **Entering edit mode showed no curve handles until you moved something.**
  The handles are only sent to the output window while edit mode is on, but
  the check deciding whether to send them looked at the mesh and not at edit
  mode — so on a mesh that was sitting still, switching edit on sent nothing
  and the handles simply did not appear. Nudging any point made them show up,
  which made it look as though they had been there all along.

- **Dragging a point too far no longer smears the picture across the screen.**
  Push a control point far enough inside its own cell and the perspective
  maths for that cell runs out of room — past a certain point it folds through
  infinity, which showed up as a fan of lines and a torn image. There was a
  safety net, but it only caught the case where the arithmetic had already
  failed completely, by which time the picture was seventeen screen-widths
  across. It now measures how much room a cell has left and eases over to a
  simpler mapping as that runs out, smoothly, so nothing jumps while you drag
  through it. Measured: the image stayed fully on screen at every depth of
  the drag that used to break it. Healthy mappings are untouched — the
  threshold sits well below anything a working mesh reaches.

- **Arrow keys now nudge a curve handle**, not only a control point. Click a
  handle and the arrows move it a pixel at a time (Shift for ten); click a
  point, or anywhere else, and they go back to moving the point. The handle
  was the one thing on the mesh with no fine adjustment, and it is the most
  delicate — a pixel of drag is three pixels of curve.

- **A bowed edge now bows, instead of bending all in one place.** Raising the
  middle of an edge gave a shape that ran almost straight out of each corner
  and did its turning in the middle — a bow with a corner in it. The cause was
  the rule for how the curve leaves the LAST point of the mesh, which aimed it
  straight at its neighbour. It now continues the curve instead. Measured as
  how much the turn rate varies along the edge, where a true circle is 1.0:
  it was 12.2, it is now 1.3. A straight mesh is completely unaffected.

- **Adjusting a curve handle could black out the whole instrument.** A handle
  drag divides by the output window's width, and a window reports width 0 for
  one frame as it goes fullscreen — so a tangent could come out infinite.
  Nothing rejected it, and the surface then produced hundreds of non-finite
  points, which is not a wrong picture but a graphics-driver fault. The
  browser runs one graphics process for every window, so the output window
  faulting took the main window's canvas down with it and everything went
  black. Bad values are now refused where they are made, where they are
  received, where they are loaded from a file, and again at the last step
  before the graphics card — and an over-large handle is limited rather than
  refused, so a drag that leaves the window still works.

### Added
- **Mesh Curve — projection mapping onto curved surfaces.** Until now the
  mapping mesh joined its control points with straight lines, so a cylinder, a
  curved wall or a dome slice could only ever be approximated by adding more
  and more points. **Mesh Curve** (Mapping panel, 0–100 %) blends the surface
  from straight toward a smooth curve running through the same points. It is a
  continuous control, not a switch, so it can be automated, mapped to a
  controller and bent over eight bars like anything else here.

  The points stay where you put them at every setting — 0 % and 100 % and
  everything between pass exactly through each handle, so raising the curve
  never pulls a calibrated point off the object. At 0 % the picture is
  identical to before, to the last bit, so every existing project opens
  unchanged.

  Curvature needs something to curve, and four corners carry no shape between
  them, so the first time you lift Mesh Curve off 0 on a plain corner-pinned
  mapping the grid goes to 3×3 for you. That costs nothing: raising the mesh
  resolution has never moved a pixel. The calibration grid bows with the
  surface, as does the projected image — the output window is handed a
  ready-made curved net rather than working the shape out for itself, so the
  guide and the picture cannot disagree.

  One thing to know: the curve trades a little perspective for smoothness. On
  a genuinely flat, strongly angled surface, leave it at 0 and keep the exact
  keystone; on a curved surface, raise it. Partway is a real setting, not a
  compromise. It also keeps the mesh out of trouble: a control point dragged
  a long way inside its own cell can push the flat mapping past the point
  where perspective stops being defined, which shows up as a fan of lines and
  a smeared image. Raising the curve removes that — a curve has no vanishing
  line to cross.

- **Edge Fade** and **Edge Gamma** (Mapping panel). Fades the projected image
  out toward the border of the mesh, so a mapping ends by melting into the
  surface instead of on a hard rectangle edge — and so two projectors can be
  overlapped and blended into one image. **Edge Fade** is the width of the
  band as a percentage of the image, from each edge inward; **Edge Gamma**
  shapes the falloff, which is what lets two overlapping projectors add up to
  even brightness rather than a bright seam. Both start at off.

  The fade is measured in the mesh's own coordinates, so the band follows the
  surface wherever the points are dragged rather than sitting in a fixed
  rectangle on the screen. Corners fade once, not twice, so there is no
  vignette. Saved with the project like the rest of the mapping, and left
  alone by Display State recall while the mapping lock is on.

  One limit worth knowing: if the output window ever falls back from WebGL to
  its plain-canvas path — which only happens when the graphics context is
  lost — the fade is not applied, and the edge is hard until it recovers.

- **Curve handles.** With Mesh Curve up, clicking a control point now shows
  four small handles — gold for across, blue for down — with an arm through
  the point. Drag one to set how the surface leaves that point, instead of
  taking the shape the neighbours imply. **Double-click a handle to put it
  back.** Hollow means the curve is still derived; filled means you have
  shaped it, so you can see at a glance which parts of a mesh are hand-made.

  Handles are per point and per direction, and the two arms move together —
  that keeps the surface smooth through the point. They are a view on the
  same numbers the renderer reads, so a handle can never point somewhere the
  image is not going, and the control points themselves stay exactly where
  you put them however far a handle is pulled.

  **All Handles** shows the curve handles for every visible control point at
  once, instead of only the selected one — so a silhouette can be shaped
  without clicking point by point. It is a row in the Mapping panel and a
  **⌁ Handles** button on the output window's toolbar, and the two are one
  switch. Everything but the point you have selected is dimmed, so showing
  them all does not cost you sight of the one you are working on. It follows
  the control points' own visibility rule — the boundary ring plus the
  selected cell — so the count grows with the edge of the mesh, not its area.

  **Clear Handles** (Mapping panel) puts every handle on the mesh back to
  derived in one press, and can be mapped to a button like anything else.

  They save with the mesh, into slots and into a project, and they crossfade
  with everything else when you fade between mesh slots. Changing Mesh Cols
  or Rows clears them — the new grid has different points, so the old handles
  would belong to nothing, and the shape they produced is already in the
  resampled points. A mesh with no handles saves exactly the file it did
  before, so nothing you have already saved changes.

### Changed
- **One Hypercube panel, grouped the way the cube is built.** The hand-built
  rows and the "Parameters · controllers" list showed the same settings twice,
  with different names and units, and the hand-built half went stale when a
  controller moved something. Now there is one set of standard rows, each with
  its badge and live value. Dimension and Morph Time sit under the dimension
  buttons, and the active dimension is highlighted. Below them come
  **Projection**, **Rotation**, **Edges & Points**, **Faces** and
  **Instancer**. Faces and Instancer stay folded while switched off and open
  when switched on. Rotation planes without a parameter, 5D and up, are under
  "More planes" with the same names and units. Render Mode is now **Draw**,
  and its "none" is now **off**. Saved files are unchanged.

### Added
- **Orbit centre: object** (3D Camera). The camera can circle the object
  instead of the world's centre, so moving the object with Transform Position
  no longer makes an orbit swing it across the frame. Off by default.
- **Plane Bank — play any of the 66 rotation planes.** Rotation now has 8
  slots, each a **plane** menu (XY … up to PO) and a **speed**, all saved and
  controllable. Slots 1–4 are the old Rot XY/XZ/YZ/XW rows, with the same
  settings and bindings, so saved states spin exactly as before. Slots 5–8
  fold away until needed. Any plane can go in a slot, including ones above
  the current dimension, which start turning once the cube morphs up to
  them. Two slots on the same plane add together. A plane in no slot turns
  at its default speed. The live-only "More planes" rows are gone, and with
  them the last panel rows that didn't work on the iPad. The plane menu is
  grouped by the dimension each plane needs ("Ordinary 3D spins", "4D —
  through W", "5D — through V" …). Hovering a plane for a moment explains it,
  for example "XW — turns X into the 4th dimension (W). Moves once the cube
  has 4 dimensions or more." The Slot rows explain themselves the same way.
- **Hypercube Easing is saved.** It's now a regular row under Dimension, kept
  in Display States and projects, with a badge like every other setting, so
  a controller can switch it. Before, it lasted only until reload.
- **Inst Budget — a GPU limit you can set.** In the Hypercube Instancer
  section, in millions of vertices per frame across all instances (default
  9M). When a shape is too heavy for every vertex of the cube, fewer instances
  are drawn, spread evenly over the whole cube, and the stats line under the
  dimension buttons turns yellow and
  says "instances 50/64 (Inst Budget)". The default is measured on the
  studio machine: 8.5M ran clean, 11.5M stuttered. Raise it on a faster
  machine.
- **Depth Cue for the Hypercube** (Edges & Points). Points and edges fade and
  thin the farther they sit in the extra dimensions, so a rotating high-D
  cube reads as depth instead of a flat tangle. Each edge fades along its
  length between its two ends. 0 is off; 1 takes the farthest vertices to
  dark. It has no effect in orthographic, which has no depth in the extra
  dimensions. It costs nothing at 0.
- **An imported model as the instance shape.** Hypercube **Inst geo** has a new
  last entry, **Model**, which puts the 3D scene's imported model on every
  vertex. The model is merged into one shape, sized like the built-in shapes
  and coloured by Inst tex. It updates when you load another model, and
  becomes a sphere after Back to Geometry. A detailed model is capped so it
  stays within **Inst Budget** (see above): the bundled Harabara model draws
  50 copies at the default.
- **Show geometry — instances and geometry together.** A new **Show geometry**
  switch for the Hypercube Instancer keeps the 3D scene's geometry or imported
  model visible alongside the instances. Transform (rotation, spin, scale,
  position) moves both. Material stays on the geometry, and the instances keep
  their own Inst tex and opacity. Off, the default, is the old behaviour: the
  instances replace the geometry.
- **Hypercube Dimension morphs when you play it.** Dragging Dimension, or
  driving it from an LFO, MIDI, OSC or any other controller, now morphs
  between dimensions over **Morph Time**, like the dimension buttons do. It
  used to jump. Recalling a Display State, a state-to-state morph or loading a
  project still jumps, so a recall lands exactly. A controller sweeping the
  dimension is followed rather than queued behind: the cube goes to the latest
  value once the running morph finishes.
- **Every Hypercube parameter can take a controller.** All 28 now have a
  standard row with a badge (see the new panel above), so LFO, Random, MIDI,
  OSC and response tables reach dimension, rotation, W distance, faces,
  instancer and the rest. Until now the whole subsystem was hand-only.
- **Four more face blend modes on the Hypercube: Screen, Lighten, Darken and
  Exclusion.** Face opacity fades each one toward "no effect". Faces draw straight into the scene, so every mode had
  to be something the GPU's blend stage can compute on its own. That rules out
  Difference; Exclusion is the closest look. Each mode was measured on real
  WebGL2 against its formula (exact to the 8-bit value). The options are appended, so saved
  states keep their mode.
- **Face tex, Face mask and Inst tex list every source** — all 33, not a
  hand-kept seven. A source routed onto a face (SlitScan, Rutt-Etra…) now
  renders because of it. Saved banks are migrated so each old choice still
  names the same source.

### Fixed
- **Hypercube instances are far lighter on the GPU.** Every instance used the
  3D scene's full-detail shape: a 16,641-vertex sphere, and a 25,350-vertex
  cube for a box that needs 24. Spheres stuttered at 10D. Instance shapes now
  use instance-sized detail, and look the same at the sizes they're drawn:
  sphere 2,145, torus 1,625, cube 24, plane 4, capsule 2,450, knot 2,737. The
  polyhedra keep their facets. A 10D sphere cloud is now 2.2M vertices instead
  of 17M.
- **Hypercube instances map their texture like the geometry.** Instances
  always used the model's own texture coordinates, so an imported model showed
  the texture in patches and spheres pinched it at the poles. The geometry uses
  **Seamless** for Noise. Instances now follow the same Material → **Mapping**
  setting (Auto, UV or Seamless) with the same projection, so a texture spans
  an instance the way it spans the geometry. Auto chooses Seamless when Inst
  tex is Noise.
- **Hypercube instances are lit like the geometry, and the stripes are
  gone.** Instances looked flat white next to the shaded geometry, with
  ragged horizontal stripes through the middle of the screen. The texture
  glowed at full strength, which drowned the lighting. It now glows at the
  same gentle level as the geometry's material, plus the Emissive slider.
  Instances also didn't hide what was behind them, so each one showed its own
  inside and overlapping instances drew in the wrong order. Those errors
  lined up in a band at eye level. They now block the view like the geometry
  does, and become see-through only when Inst Opacity is below 1.
- **Rot YZ and Rot XW turn the planes they name.** Rot YZ was turning the XW
  plane. Rot XW turned YZ at 4D, and a different plane again above 4D.
  Changing dimension also handed each plane its neighbour's speed and angle,
  which jolted the cube at the start of a morph. Every plane now keeps its own
  speed and angle through dimension changes. Saved states with Rot YZ or
  Rot XW set will now spin as their names say.
- **The Hypercube costs a fraction of what it did per frame.** At the default
  4D a frame took ~4 ms of CPU and uploaded 4.2 MB to the GPU to draw 24
  faces. It now takes 0.18 ms and uploads 1.5 KB. At 8D it went from 4.7 ms
  to 0.9 ms. Nothing drawn changes: the output was checked byte-for-byte
  against the old code through morphs up and down.
- **Orthographic stays orthographic.** Moving W distance while in
  orthographic quietly switched the projection back to perspective, though Proj
  still said orthographic. Choosing orthographic twice made perspective stay
  flat afterwards. W distance and the projection no longer share one value.
- **Geometry, Back to Geometry, Import and Material work while the Hypercube
  Instancer is on.** With the instancer on, "↩ Back to Geometry" did nothing,
  importing a model knocked the instancer out of the scene and gave the model
  the instancer's material, and Material stopped reaching the geometry. These
  now act on the scene's own object. While the instancer is on, that object
  waits behind it, and it comes back exactly as you left it when the instancer
  goes off.
- **Changing Inst Geo no longer detaches the instancer from the 3D scene.**
  The new shape stopped following the scene's rotation, spin and scale, and
  sat unrotated at size 1 until the instancer was switched off and on.
- **The Hypercube panel no longer piles up hidden listeners.** Every dimension
  change left the old rotation rows' mouse listeners on the page for good
  (24 → 48 in four changes). They now exist only while you drag.
- **Face opacity now works in Multiply and Subtract.** Both ignored it — a
  face multiplied or subtracted at full strength whatever the slider said.
  Opacity now fades them to no effect at 0. Multiply also no longer punches
  the 3D scene's transparency by the face opacity. That made a
  half-transparent hole in the scene wherever a face sat, visible once
  composited. Saved states using these two modes at less than full opacity
  will look lighter.
- **Hypercube Faces and Instancer show without a Render Mode.** Mode's default,
  "none", also switched both off, so turning Faces on showed nothing until Mode
  was changed as well. Mode now only chooses wireframe, points or both. A saved
  state with Faces on and Mode none now shows its faces.
- **Boot no longer stalls ~80 s building Hypercube faces.** Faces for every
  dimension were found by scanning every vertex for each candidate face; their
  corners are now computed directly from bits, in about 75 ms for all
  dimensions.

---

## [0.25.0] — 2026-09-16 — Hands On

### Fixed
- **The two page-step rows can be told apart.** "Map Page −" and "Map Page +"
  truncate from the end in the I/O panel, so both rendered as "Map Page..." —
  the one character that differed was the one cut off. They are now **Prev
  Page** and **Next Page**, which differ from the first letter at any panel
  width. Labels only: files, MIDI/OSC bindings and the tour store ids, so
  nothing saved changes. 1 mutation, 1/1 caught.
- **Settings made in the badge popover now stay on their mapping page.** A
  page keeps its own copy of each binding and a page switch projects that copy,
  but the popover wrote only the live binding — so Latch ticked on a page-2 OSC
  binding was gone after visiting page 1 and coming back, and it was missing
  from saved files, which store the pages. The MIDI CC#, Note# and channel
  fields had the same hole. Every field edit now goes through
  `ControllerManager.commitBindingEdit()`, which writes the live binding and the
  current page together; a keyboard binding stays unpaged. Ticking Latch also
  used to replace the controller object the popover was editing, so a CC# typed
  afterwards reached neither. `tests/audit-mapping-pages.mjs` opens the real
  popover over a fake DOM and ticks the real checkbox. 4 mutations, 4/4 caught —
  one survived at first because a later field's commit carried the earlier
  field along, which is why each field is now checked last and alone.
- **A cleared controller stops advertising itself on the row.**
  `clearAllAssignments()` writes `param.controller = null` directly and notifies
  nothing, while a row's badge is refreshed off the parameter's `onChange` —
  which fires on a *value* change. So clearing a binding repainted the badge
  only when the same act happened to move that parameter, and a Display State
  recall that restored the value already on screen repainted nothing at all:
  the row went on showing `OSC:/flic/1` over a null controller. States are
  self-contained by design, so dropping a mapping that was assigned but never
  saved into the state is correct — showing it afterwards is not, and it turns
  a forgotten save into what looks like dead hardware. All four callers had the
  hole (state recall, bank load, Reset All Parameters, the controller map's
  Clear All), so the repaint lives in the function that does the blanking; the
  restore half lives in `PresetManager._applyControllerBag`, which is now one
  function instead of three loose steps copied into two call sites.
  `tests/audit-state-recall-badges.mjs` drives a real badge element and reads
  the text back — the parameter model is correct throughout, so a check that
  reads the model passes while the instrument lies. 4 mutations, 4/4 caught.
- **A gamepad no longer pins the parameters bound to it.** The pad was polled
  every frame and wrote every binding from its current state whether or not
  anything had moved, so a resting stick held its parameter at 0.5 and a state
  recall or slider drag was overwritten within one frame (measured: 33 writes
  in 33 frames with the stick untouched). It now writes only on change, with a
  deadzone at stick centre, and a pad's first frame after connecting is read,
  not acted on.
- **Two parameters bound to one gamepad button both respond.** The press edge
  was recorded inside the per-parameter loop, so the first binding consumed it
  and the second never fired.
- **OSC can turn a toggle off.** `/imweb/<id>` is absolute, so a button that
  sends the same "pressed" every time (a Flic) could turn a toggle on and never
  off. The new `/imweb/toggle/<id>` flips on the press.
- **An OSC button fires a trigger once.** A momentary button sends 1, then 0 on
  release, and both fired. The release is now ignored on `/imweb/<id>` and
  `/imweb/trigger/<id>`.
- **The manual's OSC address was wrong.** It documented `/param/{paramId}`; the
  bridge has always listened on `/imweb/<paramId>`.
- **The status bar works on a first launch.** `await _loadMasterProject()` sat
  in front of the remaining ~7400 lines of `main()`, so on a fresh profile the
  panels were on screen while everything below that line — the OSC chip, the
  MIDI map-mode click, the Monty row — had no handlers yet. Clicking the OSC
  chip did nothing, which reads as a broken app. Measured headless:
  MasterProject landed at +470 ms, the first click was ignored, the second at
  ~2.2 s connected; a slow network makes that window arbitrarily long. Boot no
  longer waits for it. The three things that genuinely need the imported
  project — the mapping autosave's restore, and the GLSL and panel-layout
  stashes `ProjectFile` fills when their hooks are not yet registered — chain
  off it explicitly, and `tests/audit-boot-nonblocking.mjs` fails if a future
  stash is drained before the import lands, which is silent by nature.

### Added
- **Relative sticks.** A stick springs back to centre, so as a position it holds
  a value only while the hand holds the stick. Right-click the badge of a stick
  binding on a continuous row → tick *Relative (push, stays)*: deflection
  becomes a speed, and letting go leaves the value where it got to. A full push
  crosses the row's min..max in *Full range (s)* (default 2), a partial push
  proportionally slower; pushing up raises, and Invert reverses. The badge shows
  `↕`. It has a much wider dead zone than a position, because a stick resting
  off-centre would otherwise creep the value to its end with nobody touching the
  pad. The jog keeps its own unrounded position — reading it back from the
  parameter each frame rounds a gentle push to nothing on an integer-stepped row
  such as Pixelate — and re-seeds only when something else moved the value, so
  it continues from a recall or a drag. No response table (a table shapes a
  position), no soft takeover after a page switch (there is no position to pick
  up), and it stays on its mapping page. The unused `nudge` badge label (`NDG`),
  which named a controller nothing dispatched, is removed.
  `tests/audit-gamepad.mjs` and `tests/audit-mapping-pages.mjs`: 8 mutations,
  8/8 caught.
- **PAD IN monitor** in the I/O panel, under MIDI In: press or move anything on
  the pad and it shows what that control is called (`G:↑`, `G:LX 0.73`, `G:RT
  0.40`) and what it already drives on the live page. A pad printed 1–10 gives
  no hint which button is `G:A` and which is `G:LB`; this answers it before
  mapping. The name comes from `gamepadControlName()`, now the badge's own
  naming too, so the monitor says exactly what the row will say once mapped.
  Reports against the last value SHOWN with a 0.02 step, so a stick resting
  off-centre and 1/1024 jitter stay silent, and one control's movements
  coalesce into one row as in MIDI In. Painted from the render loop only when
  something changed. 4 mutations, 4/4 caught.
- **Gamepad Learn.** Right-click a row → *Gamepad Learn*, then move a stick or
  press a button. The menu's gamepad items name the standard layout (A/Cross,
  LB/L1…), which means nothing on a pad printed 1–10 such as a Logitech
  RumblePad 2, and nothing at all when the browser does not map a pad as
  standard; learn asks the pad instead. Controls are scored by how far they
  travelled from where learn first saw them — a press scores the same as a
  stick pushed to its end, and nothing under half travel qualifies, so stick
  drift cannot bind — and the best one after a short window wins, which is what
  makes a diagonal push bind the axis you meant. It binds into the current
  mapping page, and controls already mapped keep working while it is armed. A
  **PAD** chip in the status bar lights once the browser can see a pad (only
  after a button press on it) and pulses while learn waits.
  `tests/audit-gamepad.mjs` drives a non-standard ten-button pad with a hat
  D-pad. 5 mutations, 5/5 caught; one real defect found while writing it — a
  button held when learn armed could never be learned.
- **A page switch tells an OSC remote where its controls now are.** Feedback
  rides on a parameter's `onChange`, and switching mapping pages changes which
  parameter is behind an address without changing any value, so a TouchOSC
  layout kept showing the previous page until something happened to move.
  `ControllerManager.assign()` now queues every OSC binding it projects, which
  covers every door that rebinds — page switch, learn, Display State recall and
  bank load — and the remote is sent each control's new position once. What the
  remote is believed to show is now remembered per ADDRESS rather than per
  parameter: a param's last-sent value says nothing about the fader it has just
  been put behind, and keyed by id the push was suppressed whenever the value
  happened not to have moved (which also left a freshly learned fader
  unpositioned if that param had been addressed by id before). Any incoming
  message forgets its address's remembered value, so a fader moved on a page
  where it drives nothing is put back on returning. Measured at the receiver on
  a real build through `tools/osc-relay.mjs`: one message per switch, 0 in 3 s
  idle; the unmodified build sends nothing on any switch. A Flic bound by
  address receives one message per page switch, which it ignores.
  `tests/audit-mapping-pages.mjs` reads the socket, and its rig now wires the
  bridge through `ctrl.setOSCBridge()` as main.js does — the old one-way wiring
  left `cm.oscBridge` unset, so a manager-side push went nowhere in the test
  while working in the app. 3 mutations, 3/3 caught.
- **Every standard gamepad button is assignable**: LB/RB, the analog triggers
  LT/RT, Back, Start, both stick clicks and the D-pad join A/B/X/Y. Gamepad
  badges name the control (`G:LX`, `G:RT`, `G:↑`) instead of all reading `GAME`.
- **OSC feedback.** While connected, ImWeb sends each changed parameter as
  `/imweb/<id> <0..1>`, batched every 50 ms and not echoed back to the remote
  that set it, so a TouchOSC layout follows state recalls, LFOs and the mouse.
  This was documented in `OSCBridge.js` and never wired up: `sendParam` had no
  callers, and the relay only logged what ImWeb sent. The relay now encodes OSC
  and sends it over UDP, to a `host:port` third argument or back to the last
  device that sent.
- **OSC Learn.** Right-click a parameter → **OSC Learn**, press the button, and
  its address binds to that parameter — the OSC counterpart of MIDI Learn, and
  the end of typing parameter ids into a controller app. It binds **the control
  that moved**, not the first address to arrive: learn listens for 1.2 s and
  ranks candidates by movement, because an OSC rig is rarely quiet and
  first-wins would bind a streaming accelerometer instead of the fader you just
  swept. Where nothing moved — a button sends the same value every press — the
  tie goes to the address that spoke least, so one press beats a 60 Hz stream.
  `/imweb/...` addresses are excluded, since they already work by id and a
  device echoing our own feedback would otherwise compete. The badge names the
  address (`OSC:/flic/1`), the arm expires after 10 s, and traffic during the
  window does not drive the parameter being learned.

- **Latch: a button can drive a continuous parameter both ways.** A press-only
  device sends the same message every click, so a Flic could push a value up
  and never back. Latched, each press alternates between the row's **min and
  max fields** — the same fields that already bound every controller write, so
  the two ends are whatever you set them to. It lives in the shared input rule,
  so a Flic, a MIDI pad, a gamepad button and a key behave identically; it is
  off by default, offered only on continuous parameters (a toggle already flips
  on the press) and never on a stick axis (a position, not a button). The
  destination is chosen from where the value IS — the press travels to the end
  it is further from — so a state recall cannot leave the button out of step,
  which a remembered side would. The badge shows `⇄`, without which it would be
  invisible state; the checkbox is in the badge popover. Deliberately one
  option rather than a family of modes: "set to X" is already "set the row's
  max to X", and momentary already works for devices that send 1 then 0.

### Changed
- **Mapping pages hold every physical binding, not just MIDI.** The four pages
  were built for a desk — eight faders against hundreds of parameters — and OSC
  and gamepad bindings were written straight into `param.controller`, entering
  no page at all. On a rig with no MIDI on it the page controls moved, the
  indicator repainted, and nothing changed: pages read as unimplemented rather
  than broken. A learned OSC address and a gamepad assignment now land in the
  current page, project away and back with it, and are restored from a saved
  file the same way. **Soft takeover comes with them** — after a page switch a
  stick or fader does not move its parameter until it passes through the
  current value — for the controls that have a position to take up. A gamepad
  button, a latched row and **every OSC binding** are exempt: a control that
  cannot cross the parameter's value is not made smoother by pickup, it is made
  dead, and an address cannot say whether the far end is a TouchOSC fader or a
  Flic. A remote is also the one surface that can be *told* where to be, which
  is a better answer than pickup and is tracked separately.
  - The storage field keeps the name `midiPages`: saved states, banks, .imweb
    files and MIDI mappings all carry it.
  - **Clear All MIDI now clears MIDI entries, not the page array.** It would
    otherwise have taken a whole OSC layout with it, and counted those bindings
    as MIDI in the confirmation that promised to spare them.
  - Assigning a controller from the row menu — including "None" — goes through
    the same single writer as learning does. Typing a CC by hand used to bind
    it outside the pages, so the same mapping behaved differently depending on
    which door it came in by, and "None" left the page entry holding the
    binding for the next page switch to restore.
  - A generated controller (LFO, Random, Fixed, expression, audio, mouse, tilt)
    never enters a page, and neither does a keyboard binding: a keyboard has a
    hundred keys and is always attached, so it has none of the scarcity pages
    exist to relieve. `tests/audit-mapping-pages.mjs` pins all of it, calibrated
    against ten mutations, 10/10 caught — including the pickup regression above,
    which reached the owner's rig before the exemption was right.
- **One button rule for every input.** "Press acts, release does not" existed
  five times over — MIDI CC, MIDI note, the computer keyboard, the gamepad and
  a learned OSC address — and the copies did not agree: MIDI CC shipped without
  it (#83) and OSC shipped without it again months later, each found by a
  performer and fixed alone. The rule now lives in `src/controls/controlInput.js`
  and every path calls it, with `tests/audit-control-input.mjs` driving all five
  through one scenario table. Two asymmetries are kept deliberately: a gamepad
  **axis** is a position rather than a button, so a toggle bound to a stick
  still follows it across half scale. (When this landed, mapping pages and soft
  takeover were still MIDI-only; both reached every physical input later in
  this release — see *Mapping pages hold every physical binding* above.)
- **OSC feedback goes only to what the controller talks to.** It used to be
  every changing parameter, sent as `/imweb/<id>` — measured at **70–90
  messages a second** to a Flic, which has nothing to display and never asked.
  Now a learned binding reports to **its own address**, which is what the
  control listens on (a TouchOSC fader at `/1/fader1` tracks `/1/fader1`, not
  `/imweb/blend.amount`), a parameter the remote has driven by id still reports
  as `/imweb/<id>`, and everything else is silent. A freshly learned control is
  sent its parameter's current value once, so it jumps to where the parameter
  actually is. The trade-off: a display-only widget that never sends anything is
  never heard from, so it receives nothing until it is touched or learned.
  Learned bindings go through the mapping-page writer (`setPageBinding`), so
  they persist through mapping autosave, banks and project files with no new
  plumbing, and a learned control obeys the same button rules as MIDI and the
  gamepad.

---

## [0.24.0] — 2026-09-14 — Eyes on the Output

### Added
- **Coach suggestions are kept.** A `COACH SUGGESTIONS` list in the AI settings
  panel holds the last 8, newest first, each with a relative time, plus a Clear
  button. The toast over the canvas stays exactly as it was — 2.5 seconds,
  click-through, then fades — because it must not sit over the picture during a
  performance; that is precisely why a retrievable copy was needed, since a
  suggestion you glanced away from was otherwise gone for good.

  It updates live while the panel is open (the Coach fires a DOM event rather
  than main.js knowing the panel exists), persists per origin, and drops
  duplicates to the top rather than stacking them. Error toasts are **not**
  logged — filling the list with "⚠ Coach error" would bury the advice it exists
  to keep. Suggestion text is rendered with `textContent`, never `innerHTML`.

### Changed
- **The Coach only speaks when something has changed, too** — the same gate the
  Narrator got, now shared rather than copied. Measured in a browser: **1 call
  over ~7 ticks on an idle patch, where it was 6.** Going idle still earns one
  suggestion (the activity snapshot changes when the "recently changed" list
  empties, so it can still say "you've gone static, try X"); what stops is
  repeating that same advice every 45 seconds for as long as the button is lit.

  `makeChangeGate()` is written once and used by both features. Two copies of
  the same ten lines is how CLAUDE.md's near-duplicates accrue, and they would
  drift the first time the threshold is tuned.

### Fixed
- **The activity snapshot is deduped and sorted.** `recentChanges` holds one
  entry per `onChange`, and every parameter carrying a controller fires on every
  frame — so a single running LFO put its id in the list hundreds of times, in
  an order that shifted as entries aged out of the 30-second window. Two
  consequences: the model was handed `displace.amount, displace.amount, …` ×300
  instead of a legible summary, and the Coach's gate could **never** see two
  ticks as equal, so it suppressed nothing on any patch with a controller
  running. Found by measuring the gate rather than trusting it.

### Added
- **Shader generation streams.** The code now appears in the editor as the model
  writes it, and the modal closes on the first characters instead of sitting
  dead for 20+ seconds. Measured in a browser against a real chunked SSE
  response, the editor fills progressively (24 → 47 → 59 → 83 → 95 → 120 chars)
  rather than appearing at once.

  All four framings are handled, because they genuinely differ and a wrong
  parser yields no text with no error: Anthropic SSE (text in
  `content_block_delta`, stop reason in `message_delta`, and usage SPLIT across
  `message_start` and `message_delta`); Gemini SSE via `:streamGenerateContent
  ?alt=sse` where each event is a whole response and only the last carries
  usage; the OpenAI shape with its `[DONE]` sentinel and a usage-only final
  chunk whose `choices` array is empty — which arrives only because
  `stream_options.include_usage` is now requested; and Ollama, which is **not
  SSE at all** but newline-delimited JSON. Events split across network chunks
  are reassembled, which is tested by splitting one deliberately.

  Three properties are preserved through streaming, each with its own failure
  mode: the **stop reason** (it is what catches truncation — losing it would
  re-open the bug where a half-written shader passes as valid code), **usage**
  (streaming is the path the expensive calls take, so an unmetered stream would
  make the counter most wrong exactly where it matters), and **thinking deltas
  are ignored** (they are not code, and would fill the editor with prose that is
  then replaced).

  Streaming **falls back** to the non-streaming path on any transport failure —
  a buffering proxy, a runtime without `ReadableStream` — because a cosmetic
  feature must never be why a shader cannot be generated. A real provider error
  (401, a refusal) surfaces instead of being retried unstreamed, which would
  only spend a second request to fail identically. A stream that fails after
  writing partial text restores the shader it overwrote.
- `tests/audit-ai-streaming.mjs` (34 checks) and four more mutations.
  `npm run mutate`: **106/106**.

### Added
- **A home for the Narrator and Coach.** Both were reachable only as unlabelled
  glyphs in the status bar (`𝔸` and `⬡`) while everything that configures them
  lived in the AI panel. There are now labelled Run buttons beside those
  settings. They *delegate* to the toolbar buttons rather than keeping their own
  idea of on-ness — one source of truth, so the two can never disagree about
  whether the narrator is running, and either place reflects the other
  instantly.

### Changed
- **The Narrator only speaks when something has actually changed.** It fired on
  a timer regardless, so an untouched patch was re-described every interval for
  the life of the session — the same sentence, billed each time. Measured in a
  browser: **1 provider call over ~6 ticks on an idle patch, where it was 6.**

  The dirty check is not params-only, and that distinction is the whole
  difficulty: with vision on, a live camera, a playing movie, a feedback loop
  and any running LFO all move the picture while every parameter sits still, so
  a params-only skip would fall silent over exactly the most visually active
  patches — the ones most worth narrating. When vision is on it also compares an
  8×8 average hash of the frame, and narrates when either the patch or the
  picture has moved. An unreadable canvas counts as *changed*, so a failure can
  never silence the narrator permanently, and the state is recorded only after a
  successful call, so one network blip does not mute it until you happen to
  touch a parameter.

### Added
- **Refine with vision.** A `Let it see the canvas` checkbox in the AI Shader
  modal, shown only in Refine mode — "Start new" has no current output to judge.
  The frame is captured before the editor is touched, so it is the picture you
  were looking at when you asked. The prompt tells the model to read the image
  BEFORE the code, because the image says what the code actually does, which is
  often not what the code appears to do — a term that looks dominant may be
  invisible, and a subtle one may be all you can see. A black, blown-out or flat
  frame is treated as the first thing to fix whatever the instruction said.
  The choice is remembered.

  The compile-recovery retry deliberately drops the frame: the question there is
  "why did this not compile", which the compiler error answers exactly, and the
  last frame is of the shader that FAILED — misleading evidence bought at vision
  prices.
- **`tools/osc-relay.mjs`** — a dependency-free OSC→WebSocket relay. A browser
  cannot open a UDP socket, so ImWeb could not receive OSC from a Flic button,
  TouchOSC or Max without something in the middle, and nothing shipped. Run
  `node tools/osc-relay.mjs`, then click the OSC badge in the status bar. A bare
  button press carries no OSC argument, which ImWeb's dispatcher parses as NaN
  and drops — so the relay defaults a missing argument to 1, which is what makes
  a plain Flic click toggle anything at all.

### Fixed
- **A truncated State Generator patch is reported as truncated.** Reported from
  a real run: the reply was valid JSON cut off mid-string, and the error said
  "The reply contained no JSON object" — the same misdiagnosis already fixed on
  the shader path, missed here because `generatePreset` went through the
  text-only call that discards the stop reason. It now reads the stop reason,
  and independently detects a cut-off object for providers that report a clean
  stop on a reply the model simply stopped writing. Budget 2000 → 8000.

### Added
- **Canvas vision — the AI can look at the output.** Two toggles in the AI
  settings panel (`Canvas vision`): *Narrator sees canvas* and *Coach sees
  canvas*. With vision on, the Narrator describes **the picture** rather than
  the patch — colour, movement, texture, what dominates the frame — and the
  Coach can judge the image ("too dark", "gone static") instead of only your
  recent edits. The frame is a 512px-wide JPEG (q0.6) of `#output-canvas`,
  captured through the same path as the preset thumbnails.

  The prompt changes with the image, not just the payload: with a frame
  attached the signal path is demoted to vocabulary for naming what is on
  screen, and the model is told not to list parameters. Sending a picture while
  still asking "describe the signal path" returns the narration you already had,
  at vision prices — an expensive no-op, and one that looks like success.

  Each provider takes an image in its own envelope, mapped at the edge like the
  stop reasons and usage fields: Anthropic an `image` content block (raw
  base64), Gemini `inline_data` in `parts` (raw base64), the OpenAI shape
  `image_url` (a full `data:` URL — the one family that differs), Ollama a
  sibling `images[]` array (raw base64). A provider handed the wrong envelope
  does not error; it ignores the picture and answers from the text.

  **Off by default**, and the panel says what it costs (~1k extra input tokens
  per call). The narrator fires on a timer, so defaulting it on would spend
  money describing an unchanged frame. A tainted canvas (a cross-origin movie in
  the chain) degrades to text-only rather than killing the narrator.
- `tests/audit-ai-vision.mjs` (38 checks) and three more mutations.
  `npm run mutate`: **99/99 caught** — including the Ollama envelope bug this
  audit caught before it shipped.

### Added
- **The AI State Generator works again, and now reaches the whole instrument.**
  The parameter reference sent to the model is **derived from the live
  ParameterSystem** instead of being a hand-typed prose block. The block it
  replaces had rotted exactly as CLAUDE.md's `SOURCE_DEFS` lesson predicts:
  **17 of the 39 ids it advertised no longer existed** (`keyer.soft` for
  `keyer.softness`, `feedback.x/y` for `feedback.hor/ver`,
  `transfermode.mode` for the blend system that replaced it, `color.*` for
  `color1.*`, `effect.kaleid` for `effect.kaleidoscope`, `output.brightness`
  for `effect.outbright`, …), and its source table listed **20 of 33 sources
  with every index from 4 upward shifted by one** — so "put Noise on the
  foreground" routed Color2, and sources 20–32 (SDF, Analog, TimeDisp, Movie B,
  the three Mix buses, Rutt-Etra, RGB Delay, Motion) were invisible to the AI
  entirely. **Params reachable by the AI: 22 → 594.**
- **Token counter** in the AI settings panel: this session, the last call, a row
  per provider:model, and an all-time total. Counts come from each provider's
  own usage fields — Anthropic `usage.input_tokens` (plus both cache fields),
  Gemini `usageMetadata.promptTokenCount` and `thoughtsTokenCount`, the
  OpenAI-shaped `usage.prompt_tokens`, Ollama `prompt_eval_count` — never
  estimated locally, because a chars/4 guess cannot see thinking tokens, which
  are billed as output and dominate a shader refine. Cost is shown only where a
  published rate is on file (dated in source); an unpriced model shows `—`
  rather than a confident wrong number, and local Ollama is a real `$0.00`.
- `tests/audit-ai-param-reference.mjs` (73 checks) and `tests/audit-ai-usage.mjs`
  (32 checks), plus six entries in `tests/mutations.mjs`. `npm run mutate`
  reports **96/96 caught**.

### Fixed
- **"Bad response: no JSON found" is fixed.** The old parse was a greedy
  `/\{[\s\S]*\}/`, defeated by three shapes the models actually produce: a
  ```json fence, prose around the object, and — because greedy matching ends at
  the LAST brace in the message — any trailing commentary containing one. The
  replacement walks braces tracking string state and escapes, and tries every
  `{` in turn, returning the first candidate that parses AND carries `params`.
  (Found while testing: taking only the first `{` is not enough — prose like
  "I think {like this} you want: {…}" opens with a balanced pair that is not
  JSON at all.)
- **A parameter the model gets wrong is now reported, not silently dropped.**
  The apply loop was `if (p) ps.set(id, val)`, so an unresolvable id vanished
  while the readout still said "(N params set)" — the reason a year of drift
  went unnoticed. Values are validated against the descriptor before anything
  is written: ids must exist, `true/false` becomes 1/0, a SELECT answered with
  its label instead of its index is recovered, out-of-range SELECT indices are
  rejected, and continuous values are clamped. The panel now reports what was
  set, what was clamped and what was ignored.
- Preset generation budget 600 → 2000 tokens; 600 could not hold a patch plus
  an explanation.
- A zero cost renders as `$0.00`, not `<$0.01` — "a little" where the truth is
  "none".

### Added
- **AI Shader: Refine mode.** The ✨ Prompt AI modal now offers *Refine this
  shader* alongside *Start new*, and defaults to Refine whenever there is a
  custom shader in the editor. Refine sends the editor's current source with
  your instruction and asks for the complete edited shader back, so "add zoom
  in/out and 360 spin to this" adds to what is on screen instead of replacing
  it. Previously the modal only ever called `generateShader(prompt)` — the
  editor's code never reached the model at all, so every "add to current
  code …" request produced a brand-new shader. The failure was invisible: a
  valid, good-looking shader came back and compiled; only the thing you asked
  to keep was gone.
- **Undo for AI shader writes (`↩`, beside Prompt AI).** Restores the shader
  and the four knob labels as they were before the last generate or refine.
  Refining live is only usable if a bad result is one click back; the snapshot
  is taken *before* the request, so a call that never returns leaves the editor
  untouched and arms no stale undo.
- **Dictate the shader prompt (🎤, in the AI Shader modal).** Uses the browser's
  built-in Web Speech API — no key, no provider call, no audio leaves the
  browser's own speech path. Interim words appear in the textarea as you speak
  so a misheard term is caught early; click the mic again to stop. Recognition
  is pinned to `en-US` because the prompt vocabulary is English shader jargon.
  The button renders only where the API exists, and every failure reports a
  plain reason in the status line (permission denied, no speech service, no
  network, no mic) rather than sitting there dead. The mic is stopped by all
  four exits — mic click, Cancel, click-outside, Escape — and by committing the
  prompt: a live mic must never outlive the panel that opened it.
- `tests/audit-shader-refine.mjs` — stubs `fetch` and asserts the refine request
  body actually carries the editor's source (and that plain generation does
  not), including on the compile-recovery retry. The bug this replaces could not
  be seen in the output, only in the request.

### Fixed
- **A truncated shader is now detected and reported, not injected.** Every
  provider caller returns a normalised stop reason (`end` / `max_tokens` /
  `refusal` / `unknown`) mapped from its own field — Anthropic's `stop_reason`,
  Gemini's `finishReason` (plus `promptFeedback.blockReason`, which is the only
  signal when a prompt is blocked before any candidate exists), the
  OpenAI-shaped `finish_reason`, Ollama's `done_reason`. A `max_tokens` stop now
  says *"the model ran out of room at N tokens, so the shader came back
  unfinished — this is not a quota or key problem"* and names the fix (ask for a
  smaller change, or shorten the shader first).

  Two distinct bugs are closed. A thinking model that exhausts its budget while
  still *thinking* returns a 200 with **no text block at all**, which read as
  "Empty response from the AI provider — check the model name, quota, or content
  filters": the model, key and quota were all fine. And a truncation that *does*
  return partial code was previously **injected** — `extractGlsl` slices to the
  last closing brace and a half-written shader has plenty of those, so it passed
  as valid code and could replace a working shader with a broken one. Truncation
  now throws before extraction, so the shader on screen survives.
- **Token ceilings raised: generate 4000 → 8000, refine 6000 → 16000.**
  `max_tokens` is a ceiling, not a charge — you pay for tokens produced, so
  headroom is free while hitting the ceiling wastes the entire request. A real
  refine of a ~60-line shader died at 6000. `tests/audit-shader-refine.mjs`
  holds a 12000 floor so a future trim has to argue with that line.
- **Refusals are reported as refusals** ("the provider declined this request —
  rephrase the prompt") instead of arriving as an empty response.
- **Errors name the mode that failed.** "Generation failed" on a refine sent the
  reader looking for the wrong problem.

### Changed
- **The busy panel shows elapsed seconds** (`Refining shader…  7s`). A refine on
  a thinking model can take 20s+, and a still panel is indistinguishable from a
  hung one — the temptation is to click Refine again, which spends a second
  request and races the first. The interval is cleared on close, on error and on
  completion, so nothing ticks against a hidden element.
- `_call` is now a text-only wrapper over `_callRaw`, which returns
  `{ text, stop }`. The Narrator, Coach, preset generator and connection test
  cannot act on a stop reason and keep their unchanged string contract.
- `SHADER_CONTRACT` in `AIFeatures.js` now holds the uniform list and output
  rules once, shared by the generate and refine system prompts. A refine prompt
  with its own hand-copied uniform list is the `SOURCE_DEFS` failure in prompt
  form — the two drift the first time a uniform is added, and the only symptom
  is refined shaders failing to compile against a uniform they were never told
  about.
- Refine gets a larger token budget than generate (6000 vs 4000): it must
  re-emit the whole shader, where generate only writes a new one.

---

## [0.23.0] — 2026-09-10 — Within Reach

### Added
- **Learning a control gives a continuous parameter a default slew
  (`midi.slew`, 0.3 s).** A hardware fader sends 7-bit steps, so a bare binding
  moves a value in 128 visible jumps; a little lag makes it read as a move
  rather than a staircase. Switches are excluded — there is nothing to smooth
  between two states, and a slewed TRIGGER just fires late. It applies only
  when the parameter's slew is still 0, so a value set by hand, adjusted
  afterwards through the badge popover, or restored from a file is never
  overwritten by the act of mapping a control onto it. Set Learn Slew to 0 for
  the previous behaviour. Sits beside Pickup in Sources → I/O.

- **MIDI mapping pages, switchable from hardware and from the app.** Four pages
  of bindings, so eight faders become 32 controls. `param.midiPages[i]` holds
  the binding for page *i* and is the source of truth; `param.controller` is the
  live projection of the current page, with `setPageBinding()` as the single
  writer so the two cannot drift.
  - **The page-switch controls are page-EXEMPT** (`midi.page`, `midi.pagePrev`,
    `midi.pageNext`, `midi.pickup`). A paged page-switch control could strand
    you on a page with no way back, leaving the desk unusable until you reached
    for the mouse — the same escape-hatch reasoning as Esc leaving map mode.
    On a nanoKONTROL2 the TRACK ◀ ▶ pair is the natural home for them.
  - **Switching never eats a non-MIDI controller.** Only parameters paging owns
    — those with a binding on some page — are touched, so an LFO on an unpaged
    parameter survives every switch.
  - **Soft takeover (`midi.pickup`, on by default).** These faders are absolute
    and not motorised, so after a switch fader 1 sits at 80% while its new
    parameter reads 20% and the first touch jumps it — a visible glitch on a
    live instrument, multiplied by every page. With pickup on, a parameter does
    not move until the control passes THROUGH its current value. Buttons are
    deliberately above the gate: a button has no position to pick up, and
    gating one would make it look dead until pressed twice.
  - **A file written before pages becomes page 1** rather than staying unpaged,
    so no existing mapping is lost to the upgrade. The absence of the key
    answers "has this been migrated?", so no version stamp is needed — and a
    non-MIDI controller is never dragged into a page by it.
  - Covered by `tests/audit-midi-map-mode.mjs`, mutation-calibrated 9/9 (empty
    exempt set, learn bypassing the page, unmap clearing only the projection,
    pickup gate removed, pickup never arming, every param treated as paged,
    pickup ignoring its off switch, `midiPages` not persisted, legacy migration
    dropped). Two of those first "passed" by throwing rather than asserting and
    were rewritten — a mutation that trips an exception calibrates nothing.

- **Switching movie clips is now a parameter (`movie.clip`, `movieB.clip`), so
  a MIDI key can do what ⇧0–8 already did.** Clip selection existed only as a
  keyboard handler calling `selectClip()` directly — it never went near the
  parameter system, so there was nothing for MIDI to bind to and no amount of
  map-mode work could reach it. The shortcut, the rack rows and a mapped key
  now all write the same parameter, which is the rule `buildCueRow` already
  states for cues: route the click through the param "so a MIDI note mapped to
  CueSlot and a click take exactly the same path". Rack rows are tagged as
  map-mode targets too. `group: 'global'`, so Display States do not capture it —
  the rack differs between projects, so a captured index would recall a
  different movie, and not capturing it preserves today's behaviour exactly.
- **Clicking an option button in map mode now walks the whole SELECT.** It armed
  only the clicked option, which read as consistent with the right-click
  gesture but made the sequential walk unreachable: a button group FILLS its
  row, so in map mode you always land on a button, and eight intended bindings
  became one. Right-click outside map mode still binds exactly one.

- **MIDI learn accepts NOTES, so keyboards and pad controllers work at all.**
  The learn branch gated on `type === 0xB0`, so on a Launchkey Mini — whose keys
  and pads send notes — *nothing could be learned*: the arm sat waiting while
  every press went unheard. The `midi-note` type already existed and dispatched
  correctly; nothing could create one. Note-ON only, so a release cannot bind.
- **A movie cue now carries the clip its region belongs to, and recalling one
  switches the deck to it.** This is what makes "one key per movie clip"
  possible at all: loading a clip is an ACTION taking a file
  (`deck.addClip`), not a parameter, so there was nothing for MIDI to bind —
  and a cue stored only `start`/`end`/`pos`, so recalling one after loading a
  different movie landed you in a window that measured nothing. CueBank's own
  docstring names the failure: *"a region recalled without its partition points
  at a different piece of tape entirely."* Store eight clips to the eight cue
  slots and map eight keys to `movie.cueSlot`, which already had a row, eight
  options and per-option learn.
  - The cue holds the **library entry id** (`preload:Dive.mp4`), not an index
    into the library. A library-index SELECT would repoint every mapping the
    moment a movie is added, removed or reordered, because SELECT values persist
    as integers — the append-only hazard. An id is stable and already designed
    to survive in a saved `.imweb`.
  - Recall resolves the **deck rack first** and only loads when the clip is not
    already racked: selecting a racked clip is instant, and a rack switch is the
    common case mid-performance.
  - It stays **synchronous** for a legacy cue or one whose clip is already up.
    Only a real clip change awaits, because the async path leaves one frame in
    which the new region is applied to the old clip.
  - A clip missing from the library recalls the region anyway and warns —
    silently doing nothing reads as a dead pad.
  - `CueBank` gained `extraKeys` for this: `restore()` coerces every key to
    Number, which would have captured and saved the clip id and then dropped it
    on the next load — a cue that came back pointing at no clip.

- **Custom widgets can declare themselves as map-mode targets.** The cue rows
  under Movie A, Movie B and the Playback Zone are tagged too — that eight-button
  bar is the cue surface people actually look at, while the `cueSlot` parameter
  row sits collapsed inside the deck's section, so clicking the visible one in
  map mode did nothing and the feature read as broken. One tag in `buildCueRow`
  covers all three decks. Any element
  carrying `data-param-id` + `data-opt-index` arms that parameter's option.
  The Clip Library is the first user: its slot grid is a hand-built widget, not
  parameter rows, so `clip.slot` — the one SELECT a pad bank most obviously
  wants — had nothing for map mode to click and was unmappable at any length.
  Clicking a slot cell now starts the sequential walk from it, so sixteen pads
  bind to sixteen slots in one pass, and the armed cell is highlighted (the row
  progress badge cannot reach a widget that is not a row, and walking sixteen
  options unmarked means pressing sixteen pads blind). A generic hook rather
  than a branch for this widget: the next custom surface opts in by tagging.

- **Sequential option learn: one key per SELECT option, in a single pass.**
  Clicking a SELECT row in map mode arms option 0 and advances after each bind,
  so sixteen pads map to sixteen clip slots by pressing them in order. The
  per-option right-click only ever existed on the button group, which ParamRow
  builds for ≤ 8 options — `clip.slot` has 16, so it had no per-option
  affordance at all, and the alternative was right-clicking sixteen dropdown
  items and reopening the menu each time. The armed option shows as `3/16` on
  the row. TOGGLE and TRIGGER still take a whole-param binding.
  - Per-option maps gained an optional `notes` array beside `ccs`. A number in
    `ccs` has meant a CC in every saved file, so overloading it would need a
    migration and a way to tell note 60 from CC 60; a new optional key needs
    neither, since its absence says "CC only" — exactly what an older file
    meant. Re-learning an option from note to CC releases the note, or it would
    answer to both controls for ever.

- **Clear All MIDI, in Sources → I/O.** Narrower than the Active Controllers
  panel's Clear All, which calls `clearAllAssignments()` and drops every
  controller type — this one takes only MIDI bindings, across all pages, and
  leaves LFO, mouse, sound and expression controllers alone. It counts first,
  confirms, and reports what it removed.

### Fixed
- **Both clear paths left mapping pages behind.** Since pages arrived,
  `param.controller` is only the CURRENT page's projection, so nulling it
  cleared nothing durable: every binding returned on the next page switch.
  `clearAllMIDI()` also under-counted, because a parameter bound on a page you
  were not looking at was invisible to it. `clearAllAssignments()` had the same
  hole, and `Preset.js` calls that when loading a bank precisely to avoid
  leftovers from the previous one — so stale page bindings would have
  reappeared on the new bank. Both now clear `midiPages` as well.
- **The mapping-page controls were on the wrong tab.** All four are group
  `global`, so they auto-placed into Output → Global / BPM / Morph while the
  page selector was hand-built in Sources → I/O — `midi.page` therefore
  rendered twice, and binding TRACK −/+ meant hunting on another tab. They are
  now excluded from the auto-built Global panel (the treatment `glsl.preset`
  and `displace.warpSlot` already get) and built in I/O as real parameter rows,
  which also gives each page option its own right-click learn for free.

- **Incoming-MIDI monitor, in the top bar and in Sources → I/O.** A
  nanoKONTROL2 has no display, so the CC a control sends is otherwise
  unknowable. The top bar shows the last message (`CC21 ch1 ▸ 96`); the I/O
  panel keeps the last 16 controls touched, newest first, each with **what it
  already drives** — which answers "is this knob already taken?" before you map
  over it.
  - **System Real-Time is filtered.** The clock branch returns early only when
    clock sync is ENABLED, so with it off 0xF8 arrives at 24 ppq — 48 messages a
    second at 120 bpm — plus active sensing every ~300 ms. Either alone scrolls
    a 16-row monitor into uselessness in under a second, and it would look
    broken rather than flooded.
  - **Consecutive messages from one control coalesce** into a single row with a
    rising count, so a fader sweep cannot evict every other row — measured at
    200 messages leaving the other controls in place.
  - Recording is DOM-free and both views repaint from the render loop, at most
    once a frame and only when something arrived. A DOM write per message would
    put MIDI traffic on the render thread and surface as a mysterious frame-rate
    drop while a fader moves.

- **MIDI Map Mode — a latching learn, so a desk maps in one pass.** Assigning a
  controller with 8 knobs, 8 faders and 24 buttons meant **40 trips through the
  context menu**, because `startMIDILearn` is one-shot: the handler calls
  `cancelMIDILearn()` the instant a control moves. Click the **MIDI** indicator
  in the top bar to latch learn on, then click a row and move a control,
  repeatedly — the mode survives each bind. `Esc` or a second click on the
  indicator leaves it. The mechanism is that `cancelMIDILearn()` clears only the
  TARGET and never touches the mode flag, so a bind re-arms rather than exits;
  the one-shot learn from the context menu is untouched.
  - The 10-second auto-cancel is **not** armed in map mode. Ten seconds is right
    for a one-shot fired from a menu and wrong for a mode — reaching across a
    desk to the far end of a fader bank routinely takes longer, and an arm dying
    mid-reach reads as the mode being broken.
  - Clicking an individual option of a SELECT arms **that option**, building a
    `midi-cc-map` — the right grammar for a bank of buttons, and the path that
    already existed behind a per-option right-click.
  - **Alt/Cmd-click a mapped row to unmap it**, and `clearAllMIDI()` drops every
    MIDI binding while leaving LFO, mouse and audio controllers alone. Bulk
    mapping is only safe with a cheap way back out of a bad pass.
  - The panel wears an accent frame and a caption while the mode is on. This is
    not decoration: in map mode a plain left-click means "arm this row" instead
    of "drag this value", and a mode that silently changes what the primary
    gesture does has to be unmissable. `pointerdown` is intercepted alongside
    `click`, because sliders drag on pointerdown with pointer capture and
    swallowing the click alone would still let a drag edit the value.
  - `tests/audit-midi-map-mode.mjs` holds the line, mutation-calibrated 3/3
    against a removed re-arm, a timeout armed in map mode, and an `unmapMIDI`
    that lost its type guard. Every failure here is silent — a broken re-arm
    still lights the indicator and still binds the first control, then quietly
    stops accepting the second, which reads as the hardware dropping out.

### Fixed
- **The app was serving a manual two releases out of date.**
  `public/docs/ImWeb_Full_Manual.md` was last synced in #78 while `docs/` had
  been rewritten twice since, so the served copy was missing the entire 3D
  camera parameter table, **Transparent BG**, and **Mapping** — a reader
  looking up a control they could see on screen found nothing, which reads as
  the feature not existing. `audit-guide-targets` checked only the Guide for
  the same drift; it now checks **every** file `npm run sync-docs` copies, with
  the list derived from the script rather than written out, because an audit
  that enumerates its own subjects fails open the day someone adds one — which
  is exactly how three of these four escaped.
- **Two tour steps named a control that is not on the tab they open.** "Motion
  Extraction into the keyer" lands the reader on Mix and its first instruction
  is to set **Motion src**, which lives on Sources; the step now says so
  instead of leaving them to hunt. "The parameter row" pointed its example at a
  row on the Effects tab while opening Mix, so the "show me" chip jumped the
  reader off the tab for no reason — it now points at **Crossfade**, which is
  on the tab the step opens. The chip always revealed both correctly, which is
  the trap: every mechanical check passed and the only failing observer was a
  person reading top to bottom.
- **Keyer → Alpha no longer takes the background with it.** The emissive
  composite emitted the *foreground's* alpha as the finished frame's alpha.
  That was invisible for as long as every foreground was opaque — the two are
  the same number when the foreground covers everything — but the moment a
  source carried real coverage (the 3D scene's Transparent BG), the frame
  reported itself as empty everywhere the object wasn't, and the background
  vanished. It looks like the background is being keyed out, which is the wrong
  layer to go looking in. The output alpha is now the composite's own coverage;
  over an opaque background that is exactly 1, so nothing that composited
  correctly before moves.
- **Seamless mapping stays seamless with the emissive lighting.** Making
  Emissive follow the texture wired the same image in as an emissive map — and
  three samples that one with plain UV coordinates, so a UV-mapped copy of the
  texture, seam and pole pinch included, was laid over the seamless triplanar
  version at a third strength. The emissive map now goes through the same
  projection as the diffuse map, from the same shader function, so the two
  cannot disagree.
- **Putting a texture on the object no longer makes it darker.** An untextured
  object got a free self-lit boost of 0.35; a textured one got whatever the
  Emissive slider said, which is 0 by default — so switching a texture *on*
  silently removed a lighting contribution. Emissive could not bring it back
  either, because there was no emissive map outside the Hypercube path, so the
  slider added flat colour instead of lighting the picture. **Emissive now
  follows the texture** — it means "self-illuminate what is on the surface" —
  and the 0.35 is a floor for every object rather than a special case.
- **The 3D scene is lit properly out of the box.** three divides every diffuse
  contribution by π (`BRDF_Lambert` returns `RECIPROCAL_PI * diffuseColor`), so
  the old defaults of 1.0 directional and 0.4 ambient put the *brightest* point
  of a textured object at 0.45 of the texture's own brightness, and the shadow
  side at 0.13 — which is why everything looked dim until Light Int. was pushed
  to 2. Defaults are now 1.6 and 0.45, derived rather than dialled: the lit peak
  lands at 1.00 and the shadow side at 0.49, so the picture stays readable all
  the way round. Saved projects keep their own values and are unaffected.
- **Ambient reaches 5.** Its ceiling was 2, and hitting it was how you worked
  around the dimness above. Now the same range as Light Int. and Point Int.
- **Clearcoat, Transmit and IOR are dimmed unless the shader is Physical.**
  They are the *only* things `MeshPhysicalMaterial` adds to Standard, and they
  are applied nowhere else — so on every other shader the sliders moved and
  nothing rendered differently. It also explains why Standard and Physical look
  identical until one of them is raised. Dimmed, not hidden, and still
  interactive, with a tooltip saying which shader they need.

### Added
- **Detached panels stay where you put them.** The floating windows you tear off
  with ⊞ now survive a reload — which sections are open, where each one sits and
  how big it is. Two stores, two jobs: a per-origin autosave, rewritten on every
  detach, drag, resize and re-attach, is what a plain reload restores; the
  `.imweb` project file carries the same arrangement to another machine.
  Deliberately **not** a Display State — states are recalled live from MIDI, and
  layout in a state would rearrange the windows mid-performance. Restored
  positions are clamped to the current viewport, so a window placed on a second
  monitor comes back on screen when only the laptop is attached rather than
  opening somewhere you cannot reach it.

- **DeepSeek and Kimi join the switchable AI providers.** Both speak the OpenAI
  `/chat/completions` shape verbatim, so the four OpenAI-shaped providers
  (OpenAI, OpenRouter, DeepSeek, Kimi) now share one caller with the endpoint,
  label and extra headers as data, rather than two more near-copies of it.
  Anthropic, Gemini and Ollama keep their own callers — they differ in request
  body, not just address. Kimi's seed model list is a starting point rather
  than a claim: its lineup moves faster than anything shipped in source, and
  both new providers serve OpenAI's `/models` listing, so **Refresh models**
  replaces the seed with what your account can actually reach. Neither has been
  exercised against its live API here — base URL, auth header and response
  shape are the verified parts.
- **The advertised default model is the one you get.** `buildDefaultConfig`
  carried a hand-written second copy of the per-provider defaults and the two
  had drifted: it pinned Anthropic to `claude-sonnet-4-6` while the provider
  list advertised `claude-sonnet-5`, so the advertised default was one nothing
  could ever select. Nothing catches that by itself — both ids are real, both
  resolve, and the call succeeds against the wrong model. Defaults now derive
  from `PROVIDERS`, so adding a provider needs no edit in a second place.
- **Pos Play — the Playback zone finally has a playhead.** `aplay.pos`, a
  fraction of the region (0 = its start, 1 = its end), matching MoviePos being
  a fraction of the in/out window. Until now the zone always read from the
  start of its region and there was no way to drop the needle anywhere else:
  the read head lived in the worklet with no address at all.
  It is a **seek**, not a slewed target — sliding the read position
  continuously is what moving Start already does. It rides the same duck a
  partition change does, so a jump lands in the silence rather than clicking.
  A stopped zone takes it immediately, and an LFO or MIDI knob on it is a
  playhead you can sweep.
- **Two audits promoted out of the verification-instrument cluster in
  `docs/LEARNED.md`.** Six entries there were the same mistake — a reading
  believed without first checking that the thing producing it could answer the
  question — and they were the most expensive recurring class in the project,
  because a broken instrument does not error, it returns a plausible number.
  `tests/audit-readout-resolution.mjs` drives the real `displayValue` over all
  257 stepped parameters and fails if a row cannot print two adjacent step
  values differently, which is what made `agrain.pos` (`step: 0.001` under a
  2-decimal row) unverifiable and its verification plan incapable of showing
  either result. `tests/audit-audit-hygiene.mjs` gains a fourth check: an audit
  that slices a window out of a source file must anchor on a needle that occurs
  ONCE in it, because `indexOf` silently takes the first match — a bare
  `_ensureBokehMaskRT` hits the call site 1200 lines above the definition and
  reports "not FloatType" about a target that is. The remaining four entries
  are technique rather than invariants and became a preflight section in the
  `verify` skill instead of a weak test.
- **Negated source-text assertions now require a mutation behind them.** A
  positive assertion fails safe — rearrange the tokens and it stops matching, so
  it goes red. A negated one fails **open**: the same rearrangement makes it pass
  over code containing the exact fault it names. Measuring found 14 such
  assertions across 8 audits, not the 3 a first pass reported, and all three that
  first pass did find were walked around on the first try — `__APP_VERSION__`
  by `import.meta.env.VITE_APP_VERSION` (equally fatal, since `public/` never
  passes through Vite), `/^\s*import\s/m` by an awaited mid-line `import()`, and
  `serializeControllers()` by `serializeControllers(ps)`. Those three checks are
  now structural and carry mutations; five audits with the same shape sit on a
  debt list that may only shrink, and the audit asserts each name on it is still
  genuinely uncovered so an exemption cannot go stale. Three of those five came
  off the list the same day: a worklet importing an app module through
  `await import()`, a resolved curve applied in `AudioBinding` as `_t.map(v)`
  rather than `.apply(v)` — which would shape every value twice, once on the way
  to the engine and once inside the worklet — and the `param-ctrl-setup` class
  set by `classList.toggle` where the check looked only for `.add`. All three
  survived on the first mutation run; all three checks now ask about structure.
- **Disp. Smooth** — stops an animated texture boiling when it drives
  displacement. A surface normal is the *derivative* of the height field, and
  the normals were measured over a fixed baseline of half a percent of the
  object's size — so a 0.001 wobble in the texture tilted the normal 11.3° and
  swung a specular highlight by 47%. That is why noise which looks perfectly
  calm as a background turns into a field of tiny fast glints the moment it is
  displacing something: the derivative amplifies exactly the high-frequency
  flicker the eye ignores in a flat image. At the new default the same wobble
  gives 2.1° and 2%. **The geometry is untouched** — every bump stays, only the
  shading is measured over a wider span. Set it to 0 for the old behaviour.
- **Blend Sharp** — how abruptly Seamless mapping hands over between its three
  projections. It was fixed at 6, which is a reasonable choice for colour and a
  poor one for displacement: a sharp handover in geometry is a physical ridge,
  which is the radial star that appears on a displaced sphere. Measured on a
  sphere, 6 leaves 30.7% of the surface in a blend zone, 3 leaves 55.8%, 2
  leaves 72.9% — wider is smoother but flatter, since it averages three samples
  over more of the surface. No setting is free, which is why it is a control
  rather than a better constant. One value drives colour *and* displacement, so
  the relief cannot drift out of register with the picture on it. Defaults to 6,
  so nothing existing moves.
- **Transparent BG** — the 3D scene can render on nothing, so its layer carries
  real alpha and **Opacity finally reveals what is underneath** instead of
  fading the object into the scene's own dark backdrop, which read as "Opacity
  turns the object black". Off by default, deliberately: it changes what the
  compositor receives — empty space goes from opaque near-black to nothing — and
  every existing project keys this layer by luma, so no saved project moves
  until its author turns it on.

  With it on, set **Keyer → Alpha** and **Alpha Emissive**. The target is
  premultiplied, and `bg*(1-a)+fg` is the exact composite for premultiplied
  sources — the same path the Text layer uses, for the same reason.
- **Roll** — the camera turns about its own view axis, so the whole image
  rotates while the viewpoint stays put. Orbit, Elevation and Distance place the
  camera; Roll is the fourth degree of freedom, and nothing could reach it
  before.
- **Spin Orbit, Spin Elev and Spin Roll** turn the camera on their own, in
  degrees per second — one per angular axis, the way the mesh has Spin X/Y/Z for
  its three rotations. (A camera's three are not x/y/z: two carry it over the
  sphere, the third turns it in place.) Each accumulates its own angle rather
  than writing its parameter, so the angle stays a live offset you can still
  move while it turns, and a saved state captures the angle you set rather than
  wherever the spin had drifted to.
- **A guard against whole-tree staging, and a tool that answers "is this branch
  merged?" correctly.** `.claude/hooks/guard-git-add.sh` blocks `git add -A`,
  `git add .`, `--all`, `-u` and their bundled forms when nothing bounds them,
  printing `git status --short` so the blast radius is read rather than the
  count; explicit paths and `git add -A -- <path>` pass untouched. This repo has
  lost real work to an unthinking `-A` twice — another agent's commit swept onto
  the wrong branch, and a `node_modules` symlink that reached main because
  `.gitignore` says `node_modules/` and a trailing slash matches a directory,
  not a link. `scripts/branch-merged.sh` (`npm run branch-check`) answers
  merged-ness from the forge record plus a content check, because a squash
  merge severs ancestry and every intuitive test then lies in the direction
  that leaves work open — verified live against PR #103, where
  `merge-base --is-ancestor`, `git log main..tip` and `git cherry` all report
  six unmerged commits on a branch whose work is entirely in main. It also
  flags any open PR stacked on a base that has already merged and prints the
  `git rebase --onto` fix.

### Changed
- **Playback Zone cues now capture Start, Length, Rate and Level** (they held
  Partition, Start and Length). So a cue recalls a stretch of tape *and* the
  speed and loudness it was played at — including reverse, since Rate is
  signed. Run is still left alone, so a recall never starts or stops the zone.
  **Partition is no longer captured**, which makes a cue partition-relative:
  the same eight apply to whichever partition is selected, so you get eight
  shapes across four partitions rather than eight fixed places on the tape.
  Pos is not captured either — a cue that moved the playhead would restart the
  read every time.
  Cues saved before this **still load**. A bank whose key list can change now
  accepts a cue that is missing keys and writes only what it has, leaving the
  rest of the zone alone. The movie decks stay strict on purpose: their three
  keys are only meaningful together.
- **The verify skill now covers the dead-AudioWorklet environment.** The in-app
  browser pane may run Chrome with `--disable-audio`; with no output device the
  render thread never pulls, so `process()` is never called while
  `AudioContext.state` reads `'running'`, `addModule()` resolves, and the
  message port answers normally in both directions. One harness had 29 of 31
  checks green against a completely frozen audio thread. The skill now leads
  with a liveness proof — a message only the callback can emit — and skips the
  audio-dependent checks when it does not arrive, rather than asserting either
  that audio works there or that it never does. `AudioBinding.js` already
  implements the same proof for the app's own status display.
- **Camera Distance reaches from 0.1 to 100, and slows down as it closes in.**
  It ran 0.1–30 linearly, which put every close-up framing in the first
  millimetre of the fader. Distance is perceived as a ratio — 1→2 is the same
  move as 10→20 — so the control is now exponential: half the travel lands at
  3.16 rather than 50, and the bottom tenth covers 0.1–0.20 where linear gave
  0.1–10. Controllers sweep the same taper, so an LFO and a hand agree.
- **Elevation no longer jumps, and now goes over the top.** At exactly 90° the
  camera sits on the Y axis looking straight down it — parallel to the fixed up
  vector three.js uses by default, where there is no basis to build and the
  image flips. The camera now derives its up from the orbit frame instead, which
  is a unit vector at *every* elevation (measured: the camera's right vector is
  1.000000 throughout, against 0.000000 at the pole and 0.017 by 89° with a
  fixed up). So the pole is simply gone: Elevation keeps its full ±180 and
  sweeps continuously over the top and down the far side, with no clamp and no
  twitchy zone approaching one. Level views are untouched — at elevation 0 the
  derived up is exactly (0,1,0), the same vector as before.

- **The 3D camera orbits.** It had Cam X / Y / Z in world units, but the camera
  has always looked at the origin — so those three numbers were never a free
  position, only a point on a sphere written in the least playable coordinates
  available. Circling the object meant moving three sliders along a coordinated
  arc, which is not doable by hand and is meaningless under a controller: an
  LFO on Cam X slides the camera *through* the object, not around it. Now
  **Orbit**, **Elevation** and **Distance** — put an LFO on Orbit and the scene
  turns. Same names, ranges and defaults as the SDF camera, so the two cameras
  in the instrument finally behave alike.

  Saved projects convert automatically and open on the frame they were saved
  on: the conversion is an exact inverse, verified against the renderer's own
  placement over every camera in MasterProject and FactoryBank. Controllers,
  rates and response tables move across with the parameter; **recall ranges are
  reset**, because a min/max in world units means nothing on an axis that runs
  to 360°.
- **Math Displace and T-Displace are finely adjustable.** Both ran 0–2 in steps
  of 0.01, but anything past ~0.15 turns the mesh inside out — so every usable
  setting lived in the bottom 7% of the fader, and one step was worth a fifth of
  a working value. Now 0–0.5 in steps of 0.001: the whole travel is playable and
  the fine end is ten times finer.
- **Value readouts show as many decimals as the control can actually move.**
  The row picked its decimals from the range alone, so any parameter quantised
  finer than that printed a column of identical numbers while the value really
  moved — indistinguishable from a dead control. Fourteen parameters were
  affected, including Grain Pos. None loses precision; the readout simply stops
  hiding what the control is doing.

### Fixed
- **The 3D Transform section listed every control twice**, and included three
  that belong elsewhere. `#transform-params` was filled by two different
  builders — the container→params map *and* the explicit list further down —
  so each row rendered once per writer. The map's entry also matched by
  substring, so `id.includes('scale')` swept in CloneScale, ScaleStep and
  Metaball Scale, which belong to Cloner and Metaballs. The explicit builder is
  now the only writer: 12 rows, in a fixed order, each appearing once.
- **Text is clean now without turning BlackBG on.** Glyph edges were hard and
  blocky the moment the Text source was switched on, and the only known cure was
  a black background. The layer draws onto a transparent canvas, and the blend
  modes composite RGB only — so every antialiased edge pixel arrived at full
  colour intensity no matter how little of it the glyph actually covered, and
  the antialiasing was thrown away before it reached the screen. Switching
  BlackBG on did the compositing inside the canvas instead, which is why it
  worked. The texture is now uploaded premultiplied, so the edge softening
  survives to the output whatever the background is.

  If you have projects that use BlackBG purely to make text legible, you can
  turn it off — the text will look the same or better, and whatever is behind it
  will come back.

- **A texture on a Plane is recognisable again.** The seamless mapping that
  removed the pinch at a sphere's poles took *both* its blend weights and its
  sample coordinates from `normalize(position)` — the direction from the
  object's centre. That is only meaningful where the surface is radial from
  the origin, which is true of a sphere and of nothing else. A plane lies flat
  in z=0, so that direction has z=0 everywhere: the weights collapsed onto two
  planes that both sampled a single line of the texture, indexed by angle
  around the middle. Measured over a 64×64 plane, 4096 surface points reached
  just **46 distinct texels**, with up to **152 points landing on the same
  one** — the picture smeared out of the centre with all radial detail gone.
  Weights now come from the **normal** and coordinates from the **position**,
  which is what triplanar mapping actually is; the same 4096 points now reach
  4096 texels, one each. On the unit sphere position and normal coincide, so
  that mapping is unchanged to 2.2e-16 — one double ulp, i.e. exactly.
- **T-Displace displaces by the texture you can see.** It read the global
  Displace Source layer (`layer.ds`), with a special case that switched to
  Noise only when the *surface* was Noise — so by default the relief came from
  a different image than the object was showing. New **T-Disp Source** control,
  defaulting to *Same as Surface*; *Displace Layer* keeps the old route for
  displacing by one source while showing another.
- **Displacement follows the texture's own UVs.** The colour path samples
  `vMapUv` — the uv after the map's offset/repeat, including the UVSpeedX/Y
  scroll — while displacement sampled the raw `uv` attribute. Scrolling a
  texture therefore slid the picture over bumps that stood still. Both now
  read the same coordinates.
- **Disp. Tex Scale works in seamless mode.** It was computed into a uv that
  the triplanar branch never read, so the control was inert whenever the
  seamless path was active while still reading as set.

> **Note on existing projects:** T-Disp Source defaults to *Same as Surface*, so
> a saved project whose T-Displace relied on the DS layer will change. Set
> T-Disp Source to *Displace Layer* to restore it exactly.

### Added
- **Mapping — the seamless projection is no longer Noise-only.** Whether a
  texture was projected seamlessly used to be *inferred* from the source: you
  got it if and only if you picked Noise. So the mapping that removes the pinch
  at a sphere's poles was unreachable for a movie or the camera, which pinch
  just as badly. It is now a control on the material: *UV* follows the model's
  own coordinates, *Seamless* projects from three axes and blends, and *Auto*
  (the default) reproduces the old rule exactly, so nothing existing moves.
  Both explicit modes earn their place — Seamless has no poles and no seam, but
  it mirrors the far side of the object and softens the 45° diagonals, which is
  right for noise and texture and wrong for a picture with faces or text in it.
  The displacement path follows the same choice, so relief and picture stay in
  the same projection.
- **Fourteen typefaces**, bundled with the app rather than fetched from the web,
  so they work offline and in a venue: Inter, Space Grotesk, Archivo, Oswald,
  Playfair, JetBrains Mono, Bebas, Anton, Orbitron, Monoton, Major Mono, VT323,
  DotGothic16 and Silkscreen. The five original options are untouched and keep
  their places, so nothing you have saved changes.
- **Weight and Italic are their own controls.** Weight is continuous across
  100–900, which means an LFO or a MIDI fader can play it.
- **Resolution** (512 / 1024 / 2048, defaulting to 1024). Text was rendered at
  512 and stretched to your output; at 1024 it is sharp. Sizes, spacing, shadow
  and outline all scale with it, so raising it sharpens the text without
  resizing anything.
- **Stagger** — the transition runs across the glyphs one at a time instead of
  moving the line as a block, from the Start, Center, End or in Random order.
  It works with every existing In and Out mode. The transition still takes
  exactly as long as AnimDur says.
- **Glitch** (AnimMode) scrambles characters continuously, and **Decode**
  (AnimIn) resolves the text out of noise as it enters. Four character sets:
  Symbols, ASCII, Blocks, Katakana.
- **Marquee.** ScrollX and ScrollY crawl the text continuously and repeat it,
  so a short word tiles across the frame and a long line runs on forever.
  ScrollGap sets the space between repeats. You could already slide text by
  putting a sawtooth LFO on TextX — what you could not do was make it wrap.
- **Paths** — Circle, Arc, Spiral and Wave lay the text along a shape instead
  of a line. PathAngle is the one to reach for: put an LFO on it and the ring
  spins. PathFlip rights the glyphs along the bottom of a ring, PathUpright
  keeps them vertical while their positions still follow the curve, and
  PathWidth stretches the shape into an ellipse on purpose — at 100 % a circle
  is round on screen, which it would not otherwise be, since the text canvas
  is square and your output is not.

  Scroll and paths combine: the text crawls **around** the ring.
- **The text listens.** AudioTarget drives Scale, Rise, Hue, Weight, Rotate or
  Opacity from whatever the analyser is pointed at — and it is **per glyph**:
  on the default Spectrum band each letter reads its own slice of the
  frequency range, so a word turns into a bank of meters. Point the tap at the
  master bus and the text moves to the instrument itself.

  AudioBand switches to Level, Bass, Mid or High if you want the whole word
  moving as one. AudioRange sets how much of the spectrum is spread across the
  letters — the top of an FFT is nearly always empty, so the default of 50 %
  keeps every letter alive. AudioSmooth is a release time only: the attack
  stays fast, because that is what makes it look played rather than animated.

  This needs the audio engine running with something for it to hear. It
  composes with everything else — a ring of text that pulses on the beat is
  AudioTarget Scale plus Path Circle.

### Changed
- **The Text preview is playable.** Drag it to move the text, Shift+drag to
  rotate, wheel to size, Alt+wheel for weight — it was already showing the live
  layer, it just could not be touched.
- **The Text panel is in four sections** — Type, Colour, Motion, Transition —
  instead of one list of thirty-nine rows.

---

## [0.22.1] — 2026-08-31 — The Mapping You Had

### Fixed
- **ImWeb no longer fails to start if you have saved MIDI mappings.** v0.22.0
  introduced remembering learned mappings across a reload, and the code that
  reports what it restored called a function that was not in scope where it was
  called — `ReferenceError: setStatus is not defined`, thrown during startup, so
  the app came up blank.

  The reference was always wrong; the crash was not always reached. Restoring
  only announces itself when it actually restored something, so a fresh install
  started perfectly, the test suite passed, and every automated check was clean.
  It broke only for people who had already learned a mapping — that is, only for
  people using the feature it shipped with.

  If you hit it: this release fixes it outright, and no mappings were lost. They
  were being restored correctly; it was the message about them that failed.

### Changed
- **Bokeh is much cheaper at large radii.** Past about a third of the Radius
  range the effect now works at quarter resolution off a downsampled copy of the
  picture. Nothing visible changes — detail finer than a few pixels cannot
  survive a blur that wide — but there are four times fewer pixels to compute
  and the sampling stops thrashing the GPU's texture cache. Measured on the
  development machine: **21 fps back to 60** at Max quality with a wide radius.

- **Bokeh.Discs now does something.** Its two shader inputs were never connected,
  so the control had no effect at all — while still running a highlight extract
  and a second full gather every frame and discarding the result, which was most
  of the cost above. The discs you could already see were coming from
  **Bokeh.Ring** alone. With this connected, settings from v0.22.0 will read
  stronger; pull Discs down rather than Ring if it is too much.

---

## [0.22.0] — 2026-08-30 — Out of Focus

### Added
- **Bokeh — a lens defocus in Effects › Optics.** Not a blur with a hole in it:
  bright points spread into real discs, and **Bokeh.Ring** decides where the
  energy sits across each one. Positive puts a bright rim on every highlight and
  reads as nearly hollow at the extreme — the soap-bubble bokeh of a fast lens
  or a mirror lens. Negative is centre-weighted and soft. **Bokeh.Blades** shapes
  the disc into a 5, 6 or 8-sided iris, with **Bokeh.Iris** to rotate it.

  What decides *where* it defocuses is **Bokeh.Mask** — any routable source, not
  a depth buffer. Video carries no depth, so the effect reads a mask instead and
  does not care what the mask means: Motion by default, so a moving subject stays
  sharp while the static background goes soft. **Bokeh.Focus** picks the mask
  value that stays sharp, in either direction — 100 % keeps white sharp, 0 %
  keeps black sharp, and a value in between keeps a band sharp and defocuses away
  from it on both sides. That is why there is no Invert control; Focus already
  covers both polarities.

  **Bokeh.Radius** is a percentage of frame height rather than pixels, so a look
  survives a change of resolution instead of halving in strength between 1080p
  and 4K. **Bokeh.Quality** (Draft/Good/Fine/Max) sets the sample count. Good is
  the default and costs roughly one Bloom; a large radius at Draft will show
  rings, because radius and sample count are coupled by nature.

  **Bokeh.Discs** is what makes discs appear on ordinary footage. A plain
  gather images what is actually there, so it only forms a disc from a
  highlight *smaller* than the blur radius — and spreading a point across a
  disc divides its energy by the sample count, leaving a disc too faint to see.
  Discs extracts the highlights above **Bokeh.Thresh**, gathers those
  separately, and adds them back with gain. Raising Thresh shrinks each
  highlight to its brightest core, which is what lets a large soft highlight
  become a ring at all: measured on a highlight twice the blur radius, the
  direct gather gives a rim/centre contrast of 1.00 (no ring possible) while
  extracting at 93 % gives 14.19. **For visible discs, Thresh wants to be high
  — 85 % or above — not low.** Set Discs to 0 for a purely optical defocus,
  which also skips both extra passes.

  **Bokeh.Smooth** eases the mask over time so focus glides in and lets go
  instead of snapping with every twitch of a motion matte. In seconds, on the
  same "time to visually gone" convention Motion Extraction uses.

  Bokeh sits immediately before Bloom in the chain, which is where a lens would
  put it — the boosted highlights feed Bloom's threshold and the two compose as
  one optical stage. It is fully reorderable like any other effect.
- **Learned MIDI mappings survive a reload.** They used to live in memory until
  you remembered to save a preset, bank or project; learn a control, refresh,
  and it was gone. They are now remembered per origin and restored at startup.
  **Mappings only — never values.** A controller record carries the parameter's
  current value as well as its mapping, so persisting the whole thing would
  boot the instrument into a partial version of however you left it: Run Rec
  still on, a swept Level still where a knob left it. The value is stripped on
  the way out and again on the way in.
  Restored *after* the boot bank or project, because the autosave is the more
  recent truth — a bank carries whatever was mapped when it was last saved.
  Anything you import afterwards still wins, and becomes the new autosave.
  **⌫ Clear saved MIDI mappings** in the Project panel forgets them; live
  mappings are untouched until the next reload. The status line names the
  origin they came from, because localStorage is per-origin and ":5173 vs
  :4173" is the usual reason mappings look lost.

### Fixed
- **A MIDI button no longer fires twice — once on press and again on release.**
  Hardware buttons are momentary: a Korg nanoKONTROL2 sends CC 127 on press and
  CC 0 on release, and the CC path fed both straight into the parameter. On a
  toggle that meant press → on, release → off, so Run Rec only recorded while
  you held the button. On a trigger it fired twice per press.
  CC buttons now act on the **press** and ignore the release, which is what
  MIDI notes and gamepad buttons have always done — MIDI CC was the one input
  path that never got edge detection. Knobs and sliders are unaffected:
  anything continuous still follows the value, including a legitimate return
  to 0.

### Added
- **One MIDI control per option on a button-group parameter.** Right-click P2
  on Partition Rec → its button pulses → move any control → that button now
  selects P2. Four buttons for four partitions, on a controller with no pads.
  Previously a SELECT could only take one controller sweeping every option
  across a CC's 0–127 range, which is the wrong grammar for a bank of buttons
  and impossible on a nanoKONTROL2.
  Works on every button-group SELECT, not just Partition — Tap, Monitoring,
  CueSlot and the rest. A bound option gets an accent underline; the row badge
  reads `1:CC×3` counting the options actually bound, so a half-mapped bank
  looks different from a finished one. Re-using a control moves it rather than
  leaving one button selecting two options.
  Still exactly one controller object per parameter — it holds a CC per option
  rather than a single CC — so serialization, Display States and the badge are
  unchanged.
- **Eight region cues for the Playback Zone**, the same eight the movie decks
  have, in a row under the Playback Zone panel. Same grammar: an empty slot
  stores, a filled slot recalls, Shift overwrites, Alt clears. `aplay.cueSlot`
  and `aplay.cueStore` are mappable, so a MIDI note recalls a region.
  A cue is **Partition + Start + Length** — where the zone reads, not how it
  sounds. Rate, Level, Unsafe and Run are untouched by a recall, so you can
  jump regions without stopping the zone or changing its speed. Partition is in
  the set because Start and Length are fractions *of* it: a region recalled
  without its partition points at a different piece of tape entirely, which is
  the same trap as a movie in/out without its playhead.
  Contents travel in the `.imweb` project file, not localStorage, so slot 3 is
  the same slot wherever the project is opened. The slot index stays out of
  Display States — a state already captures part/start/len directly, and
  capturing the index too would give them a second writer.
  The mechanism moved to `src/core/CueBank.js`; `MovieCues` is now a
  configuration of it rather than a second copy, with its behaviour, exports
  and stored JSON unchanged.
- **Level Play — the Playback zone finally has a fader.** `aplay.level`, 0–1,
  defaulting to 1, sitting after Rate in the Playback Zone panel. It is a real
  controller target, so an LFO on it is a tremolo or a fade and a MIDI CC on it
  is a hand on the zone.
  It multiplies the engine's anti-click gain ramp rather than replacing it, and
  that distinction is the whole design: `gainCur` is driven every sample from
  `on` and ducked to swap partitions, so a fader that reused it would be
  overwritten before it was ever heard. Turning the zone off is still silent
  whatever the fader says, and the fader still reads 0.5 on the far side of a
  partition change.
  Only Playback gets one. A Recording zone's level would be an input gain — a
  different decision at a different point in the chain — so no address reaches
  the field on a Rec zone.
- **ClipFade — switching clips on a deck can dissolve instead of cutting.**
  `movie.clipfade` / `movieB.clipfade` set the length in seconds; 0 is a hard
  cut and stays the default. Jump from clip 1 to 3 and the deck crossfades,
  with the outgoing clip still *playing* through the dissolve rather than
  holding a frozen frame. Switching again mid-fade retires whatever was
  fading out and anchors the new dissolve on the clip being left, so chaining
  1→2→3 never leaves three videos decoding.
  The outgoing clip is driven the same way the incoming one is, against its
  own duration — including under a controller on MoviePos, where the deck is
  paused every tick and the outgoing clip would otherwise have nothing driving
  it at all.
  The dissolve is substituted for the deck's texture before any source is
  resolved, so layers, all three mix buses and the TimeDisplace capture path
  get it without knowing it happened — no new source index; a deck mid-fade
  is still that deck. Targets allocate on first use, so a project that never
  sets ClipFade pays no VRAM.
- **MovieLen — the loop window's length as a control instead of an outcome.**
  A two-way view of (MovieEnd − MovieStart): dial it and End moves to
  Start + Len; move either mark and Len re-reads, so it can never drift into
  being a stale second copy. It anchors on MovieStart, so growing the window
  keeps the in-point you just found. Pair it with SlideRange — set the length
  you want, then MoviePos sweeps exactly that length through the clip. Cues
  need no change to carry it: Len is derived, so recalling Start/End restores
  it.
- **SlideRange — MoviePos can drag the whole in/out window through the clip.**
  By default MoviePos is a fraction *within* the Start–End window. With
  `movie.posslide` on it becomes the window's *position*, and MovieStart and
  MovieEnd move with it keeping their length: set a tight in/out — 28.4 % to
  28.6 %, about 60 ms of a 30-second clip — and dragging Pos sweeps that short
  loop through the whole piece. An LFO on MoviePos sweeps it on its own.
  The window keeps its length rather than being squashed, so near the tail it
  stops sliding at 100 % instead of collapsing, and the playhead travels with
  the window by the same offset so a slide never restarts the loop. Default
  off, so every existing project, controller mapping and cue keeps the old
  meaning of MoviePos exactly.
- **Eight cue slots per movie deck.** A cue captures MovieStart, MovieEnd and
  MoviePos together — recalling an in/out pair without the playhead that
  belongs to it lands you outside your own loop, so the three only mean
  anything as a set. The row sits under each deck's rack: clicking an *empty*
  slot stores (there is nothing to recall, so storing is the only thing a
  click can mean), clicking a *filled* one recalls, Shift-click overwrites,
  Alt-click clears. `movie.cueSlot` / `movieB.cueSlot` are real params, so a
  MIDI note recalls a cue by exactly the path a click takes; `cueStore` is a
  mappable trigger.
  Cue contents live in the **`.imweb` project file**, not localStorage — the
  deliberate difference from warp-map slots, whose per-origin contents mean
  different things on 5173 and 4173. The slot *index* is still group `global`
  and uncaptured, for a different reason: a Display State already captures
  start/end/pos directly, and capturing the index too would give those three
  values a second writer whose onChange fires after the restore.

### Changed
- **MovieSpeed now spans −5 – 5** (was −3 – 3), on both decks. Saved projects
  are unaffected: `captureState()` stores raw values, and the widening is
  symmetric so a controller's normalized centre is still 0.

### Fixed
- **Trimming a loop no longer strands the playhead outside it.** MoviePos is a
  fraction *of* the Start–End window, but the seek only fired when Pos itself
  changed, so raising MovieStart past a playing head left it behind the loop
  with nothing to recover it — Loop's wrap test only looks at the *end*.
  Moving a mark now leaves a playing head alone as long as it is still inside
  the window, and steps it back to the nearest edge only when the trim passes
  it. Trim while it plays and it keeps playing; trim past it and it steps in.
  Unchanged when SlideRange is on, where Pos drives the window instead.
- **Shift+0 selects the first clip; Neutral State moved to Cmd+Shift+0.**
  `Shift+0` used to reset the entire patch — no confirmation — from one key
  away from `Shift+1–8` clip select, so reaching for the first clip repainted
  the screen with the neutral palette (red). `Shift+0` is now an alias for
  clip 1, and `Option+0` is the same on Deck B. Note the app already had a
  second, *confirmed* reset on `Shift+Esc`, which additionally clears
  controller assignments; Neutral State is the one that keeps them.
- **Shift+0 says what it did.** It resets every parameter to defaults — which
  paints the neutral red — and it sits one key away from `Shift+1–8` clip
  select while doing something far larger. It used to do it in total silence.
  It now flashes "Neutral State — all parameters reset". The binding is
  unchanged; only the silence is.
- **MovieSpeed 0 threw inside the render loop.** `v.playbackRate =
  Math.max(0.01, speed)` wrote 0.01 whenever speed was 0 — the documented
  "0 = pause" — and Chrome raises `NotSupportedError` for any rate outside
  [0.0625, 16]. `tick()` runs in the render loop with nothing catching it.
  Speed 0 now pauses, which is what holding a frame actually is; anything
  below the browser's floor plays at the floor, and the assignment is guarded
  so an engine with a narrower range can never kill the loop.
- **An inverted MovieStart/MovieEnd froze the clip and killed MoviePos.**
  Nothing stopped End being dragged below Start, and `Math.max(endT - startT,
  0.001)` then collapsed the range to a millisecond: every MoviePos value
  mapped onto startT, and Loop's wrap test was already true on arrival so it
  re-seeked every frame. Both controls still moved, and neither did anything —
  indistinguishable from a broken binding. The pair is now ordered at the one
  read site, so an inverted range simply plays as the window between the marks
  and whatever you typed is left intact.
- **The keyboard help overlay listed 24 of the 34 bound keys.** `Option+1–8`
  (Movie B clip select) was missing entirely and `Shift+1–8` was labelled
  without naming Movie A, so the second deck read as having no keyboard at
  all. Also added `g`, `i`, `u`, `⇧Esc`, `✱ 0–9`, `⌘O`, `⌘F`. The box had no
  height limit, so a long list fell off short windows unreachable; it is now
  three columns with `max-height` and scroll.
- **Clip select on an empty slot said nothing.** `Shift+1–8` and `Option+1–8`
  silently swallowed the key when the rack had no clip there — and Deck B's
  rack is empty on every fresh launch, since only Deck A auto-loads from the
  manifest. Both decks now flash the reason.
- **The recorder writes MP4/H.264 in hardware instead of WebM/VP9 in software.**
  VP9 has no hardware encoder on Intel Macs with AMD graphics — it is libvpx on
  the CPU, and it was the measured limiter on recording frame rate (57.6 fps at
  0.58 MP falling to 19.0 at 4.67). H.264 and HEVC both encode in hardware at
  1080p, 1440p and 4K. The preference order is now
  `mp4;avc1.640033,mp4a.40.2` → `avc1.640032,mp4a.40.2` →
  `webm;vp9,opus` → `webm`, and the saved file's extension follows whatever
  container was actually written rather than always saying `.webm`.
  VP8 is deliberately absent: it is faster than VP9 below ~2 MP and roughly
  **7× slower** at 1440p, so promoting it — as an earlier document
  recommended — would have been a large regression at a resolution this app
  now ships.
- **Recording bitrate scales with the frame size.** A flat 8 Mbit/s starved a
  4K take four times harder than a 1080p one. Now ~0.16 bits per pixel per
  frame, clamped to 8–60 Mbit/s: about 20 Mbit/s at 1080p, 35 at 1440p.
- **The recorder no longer asks for a data chunk every 100 ms.** That was the
  timeslice from the MDN example, carried in with the first recorder in v0.1
  and never revisited; nothing in the app read the chunks before the recording
  stopped, so it was a dead parameter. Removing it changes no behaviour and no
  memory usage.

### Fixed
- **Recording no longer gets slower the longer you use it — and this was the
  frame-rate ceiling.** The object URL created to trigger each download was
  never revoked, so every completed recording stayed resident for the life of
  the page: four 60-second 1080p takes retained 162 → 281 → 391 → 487 MB, and
  the frame rate fell 31 → 21 → 22 → 18 fps with a 120–190 ms stall recurring
  twice a second. With the URL released, **five consecutive 60-second takes
  hold 55.9–58.1 fps** with stalls at 0.02–0.22/s and a flat rate inside every
  take. Every other download path in the app already revoked its URL; the
  recorder, whose blobs are by far the largest, was the one that did not.

### Added
- **Independent record resolution.** The I/O panel's `Record` select used to
  write the *same* parameter as `Display` — its own comment admitted it was
  linked "until an independent REC target is built" — so recording cost tracked
  whatever size the window happened to be, which was the largest variable in
  the frame-rate measurements. It now records through a fixed-size canvas at
  720p/1080p/540p/1440p/4K, or `Disp` to capture the output canvas as before.
  The output is stretched to fill the chosen size, so recordings are always
  standard dimensions with no black bars and nothing cropped; size the window
  16:9, or set `Display` to a 16:9 preset, if a piece needs exact geometry.
- **`tests/audit-recorder.mjs`** — the recorder's codec order, container-correct
  naming, resolution decoupling, absence of a chunk cadence, and post-limiter
  audio tap are all decisions that fail *silently* when undone: the file still
  records, it is just slower, mis-named, window-sized, or not the signal the
  audience heard. 12 mutations, all caught.

### Known
- Recording with the audio engine running costs about **3%** of the frame rate
  — 57.9 fps average without, 55.9 with, measured over five 60-second takes.
  Small, consistent, and not worth trading the sound for.

---

## [0.21.1] — 2026-08-15 — Reaching the Second Screen

v0.21.0 raised the output ceiling to 4K and left the one display that matters
most to a performer still capped at 1080p. Both items here came straight back
from the tester it was built for, within hours of him pulling it.

### Fixed
- **The second screen can receive 1440p and 4K.** `2Display` is a separate list
  from `Display`/`Record` and was never extended: it offered `Same/1080p/720p/540p`
  and **defaulted to 1080p**, so a 4K project was silently downscaled on its way
  to a projector. The picture the audience sees was the one place the new
  resolutions could not reach. The list is now largest-first —
  `Same/4K/1440p/1080p/720p/540p` — and the default is unchanged at 1080p,
  because raising a ceiling is not the same as raising a default: 4K readback on
  every other frame is a real cost, and it should be asked for rather than
  assumed.
- **`2Display` says what it does.** It was a row of resolution-looking values
  with no indication of their meaning, and the first question about it was "what
  exactly does it refer to?". It is not the second screen's resolution — it is
  the size the picture is resized to *before being transferred* to that window,
  a detail/cost dial, with `Same` meaning no resize at all. Both the row and the
  control now carry that explanation.
- **Second-screen fullscreen no longer leaves a white bar at the top** in
  Chromium browsers. The output window called `requestFullscreen()` on `<body>`
  rather than on the document element, which leaves the html element visible
  behind it as a strip. Reported on Brave and Zen; Safari tolerated it, which is
  how a bug like this survives being tested in one browser. The main window has
  always fullscreened the document element — the popup was the only place that
  did not.

---

## [0.21.0] — 2026-08-15 — The Resolution

A beta tester on a 4K monitor reported that the Rutt-Etra was "not convincing"
and asked for higher output resolution. Both halves of that were true, and
neither was the whole story: he had also, separately, been *changing his
monitor's resolution* in order to read the interface at all — which is what made
the picture look soft in the first place. One cause, two symptoms, and the
symptom that got reported was the downstream one.

So this release is about resolution in three senses: the interface at a legible
size on a dense display, the output at 1440p and 4K, and a Rutt-Etra scan that
finally keeps gaining detail across the whole range of its Lines knob.

### Added
- **UI scale, and an interface that survives a 4K monitor.** New `UI Size`
  control in the I/O panel (Auto / 100–200%). On a display the OS is *not*
  scaling — a 4K panel run at native 3840×2160, where `devicePixelRatio` is 1 —
  the panel's 8–10px type was rendering at half its intended physical size, to
  the point that a tester was dropping his monitor's resolution just to read it,
  which is what made the picture look soft in the first place. Auto detects the
  case from pixel density and applies 1.5× or 2×; it is a no-op on every HiDPI
  display, where CSS pixels are already the right size. Stored per-origin in
  localStorage and deliberately *not* a captured parameter — the correct value
  belongs to the monitor, not to the patch.
- **1440p and 4K output resolutions.** `Display`/`Record` in the I/O panel now
  reach 2560×1440 and 3840×2160, appended after `¼` so existing saved states
  keep their indices. These are fixed render sizes, not display-derived — the
  canvas gets a true 4K backing buffer and letterboxes into whatever container
  it is in, so a 4K screen is needed to *see* it 1:1 but not to *produce* it.

### Fixed
- **The output recorder now records the sound too.** `canvas.captureStream()`
  returns video only, so every recording ImWeb has ever made had no audio track
  at all — confirmed on four real files, each of which `ffprobe` reports as a
  single `codec_type=video` stream. Not a silent track: no track. The recorder
  now taps the audio engine post-limiter through a
  `MediaStreamAudioDestinationNode` on the engine's own `AudioContext` (the
  one-context decision from the audio build is what keeps this a second edge on
  an existing graph rather than two clocks to align), adds that track to the same
  `MediaStream`, and records `video/webm;codecs=vp9,opus` at 192 kbit/s audio.
  Monitoring keeps playing while recording. With the audio engine off, the
  recording is video-only as before and the console says so — a track of digital
  silence would look like captured audio that came out empty.

- **A display change no longer quadruples the cost of every frame.**
  `renderer.setPixelRatio(1)` is a deliberate decision — on a Retina display
  DPR 2 doubles every dimension, quadrupling fill cost across 35+ shader passes
  for no perceptible gain on moving video. `_onDPRChange()` then adopted
  `window.devicePixelRatio`, undoing it permanently the first time the window
  met a display of a different density, with nothing to put it back. The picture
  is identical either way, so the only symptom was an instrument that became four
  times more expensive to draw at a moment nothing correlated with. Found by
  reading frame timestamps out of four real recordings: the only DPR-2 file in
  the set ran at 19 fps against 30 for DPR-1 files at half the pixels. The
  handler now re-asserts `1` and keeps doing the two things it is actually for.
- **Floating surfaces land where you click them at any UI scale.** Found in code
  review, not testing — at 100% the bug is invisible by construction. The
  parameter context menu, controller popover, detached panels, the floating
  signal path, the on-screen keyboard, the slot picker and the buffer slot menu
  all wrote a viewport coordinate straight into `style.left`, which a zoomed
  element then multiplies again: at 200% the badge menu opened twice as far from
  the pointer as the click, and a detached panel opened off the right edge of a
  4K screen with its own drag handle out of reach. All now go through one
  conversion helper.
- **Modals fit the screen at any UI scale.** The docs viewer's fixed `80vh`
  became 160vh at 200%, clipping its own titlebar and close button off the top.
  Viewport units and safe-area insets inside scaled chrome now divide out.

### Changed
- **The `≥2560px` breakpoint no longer claims to fix type size.** Its
  `body { font-size: 14px }` was measured to reach zero visible elements — all
  198 `font-size` declarations in `style.css` are set on the elements
  themselves, and a declaration always beats inheritance — so the block was
  growing spacing while leaving every glyph untouched. `--ui-scale` does that
  job now; the wider panel and taller rows remain.
- **Rutt-Etra reaches a real scan density.** `rutt.lines` now goes to 1080
  (was 480), and the horizontal sample count is no longer pinned at 512 — above
  256 lines the scan used to get denser vertically while staying exactly as
  coarse horizontally, so the top half of the Lines knob added nothing. Columns
  now track lines 2:1 up to 2048, and the slew history follows at 2048² so it
  is never the limiting term. The top of the range is heavy on purpose:
  1080 lines is a 1080×2048 lattice, ~4.4M vertices, and re-dragging Lines up
  there stalls while the grid rebuilds. The default stays 120.

### Tests
- `tests/audit-pixel-ratio.mjs` — every `setPixelRatio` call in `src/` must pass
  the literal `1`, and `_onDPRChange` must still re-assert the ratio, re-sync
  through `applyResolution`, and re-arm its own `{ once: true }` listener. Runs
  against sanitized source, because the fix's comment quotes the forbidden call
  while explaining why it is gone. Three mutations registered and 3/3 caught.

### Docs
- `docs/Recorder-Frame-Rate-Investigation.md` — frame-timing measurements from
  five real recordings. **The recorder's low frame rate is the capture/encode
  path, not the render loop**: the loop holds 60 fps with zero jank whether
  recording or not, while the recording itself runs at 57.6 fps at 0.58 MP,
  30.3 at 2.06 MP and 19.0 at 4.67 MP. No frame-rate fix applied yet — the two
  candidates (VP8 instead of VP9, a fixed export resolution through an
  intermediate canvas) are named and left to be measured the same way.

---

## [0.20.0] — 2026-08-15 — The Other Half

ImWeb has been a video instrument that could *listen* — sound-reactive
controllers have driven the picture since early on. This release gives it the
other half: a tape it can record onto, scrub, paint into and play back, with the
picture deciding what it sounds like.

Two things are worth knowing before the list. **The audio engine never starts by
itself** — it takes a deliberate Audio On, because an AudioContext created
without a gesture is silently suspended, and because an instrument should not
seize the sound card merely by being open. And **it will tell you when the room
is a wire**: with a microphone open and monitoring set to speakers, the signal
path draws the closed `mic → tape → speakers → mic` loop rather than leaving you
to discover it at volume.

### Fixed
- **Changing the recording partition while recording now springs back and says
  why, instead of showing a change that did not happen.** `Partition Rec` was
  silently ignored whenever `Run Rec` was on: the button moved, the take went on
  landing in the old partition, and nothing reported it — so recording to P0,
  P1, P2 and P3 in turn put everything in P0. The button now returns to where
  the recording actually is, and the status line says *"recording — stop Run Rec
  to change its partition."* Stop the recorder, move it, start it again.

  Refused rather than applied, because a recorder mid-take has write state a
  playback zone does not: the write head would be reinterpreted against the new
  region and resume in the middle of it, and a dynamic recording's finish line
  would move mid-capture. Punch-in — end this take, start one over there — is a
  real thing to want and will be its own control, not a reinterpretation of this
  one.

  The first attempt at this fix only made the *engine* refuse, which kept the
  audio right and left every visible surface wrong together: the button read P1,
  the tape display drew the REC band over P1 because it reads the parameter, and
  the recording was still in P0. The parameter now goes back too, so there is no
  moment where the interface claims something that did not happen.

- **The master Fade works.** Raising Fade above 0 — by the slider, by **`h`
  (Hold / fade to black)**, by a controller, by a Display State recall or by a
  loaded project — threw `ReferenceError: interlaced is not defined` inside the
  render loop, stopping the picture on its last good frame. The Fade pass was
  still reading a variable that ceased to exist when interlace became
  `_FX.interlace` and moved into the reorderable chain. It went unnoticed
  because Fade defaults to 0, the one value that keeps the branch shut — so the
  most ordinary performance move there is, fading to black, was the trigger.

### Added
- **The spectral writer paints in stereo** (audio §4.5, §8.14). **Audio →
  Spectral Writer → Pan Image** decides where each part of the picture sits
  between the speakers, with **Pan Width** for how far out it goes.

  Four choices. **Colour** reads the red-to-blue balance — the channel the
  writer otherwise throws away — so warm and cool parts of the same frame land
  on opposite sides. **Spread** puts pitch across the image, lowest left. **Sweep**
  travels left to right across the render's own duration. **Off** is the default
  and renders mono, exactly as before, so nothing you have already made changes.

  Colour asks where the *sound* in each cell is rather than where the pixels
  are: a bright stroke keeps its position instead of drifting toward centre
  because it happens to be surrounded by black. The pan law is equal-power, so
  moving a stroke across the stereo field does not change how loud it is.
- **The audio graph is in the signal path display, and the loop is drawn**
  (audio §8.6, §8.13). While the engine runs, a second row appears under the
  video chain: `mic → rec P0 → tape 60s → play P0 → limit → ▶ speakers`. When
  the room closes the path, a bracket is drawn underneath it, returning from the
  monitors to the microphone — the one edge that cannot be a row of nodes,
  because it goes backwards.

  It distinguishes two states the warning line could not. **Dashed and grey**:
  the room is a wire, but nothing is driving it — no recorder writing the mic,
  or no reader reading it back. You are one Run toggle from a howl, and the row
  says which toggle. **Solid and red**: a recorder and a reader on the same
  material, and you are in it. That is the whole point of drawing a loop rather
  than announcing one — you can see *which link to open*.

  The monitoring line stays where it was, beside the switch. The signal path
  strip can be hidden, and is by default; a safety marking whose only surface is
  optional is one that is off for most people.
- **A monitoring switch** (audio §8.6) — **Audio → Monitoring**, Headphones or
  Speakers, sitting directly under Mic because the two are the halves of one
  question. It tells ImWeb whether `mic → tape → speakers → mic` is a real
  acoustic path, and when it is, a persistent line names that whole closed path
  so you can see which link to open. It replaces a warning that used to fire
  unconditionally — "USE HEADPHONES" was advice rather than information, and
  said the same thing whether or not anything was actually looping.

  Speakers is the default deliberately: the instrument assumes the loop is
  closed until told otherwise, so the safe state needs no selection from you.
  The switch changes no level and no routing — only what the instrument knows,
  and therefore what it can tell you.
- **Setup acts can now refuse controllers.** Some controls are part of setting up
  a session rather than of playing it, and assigning an LFO to one is a hazard
  rather than a feature — a monitoring switch swept at 2 Hz is your own feedback
  exposure being modulated. Such parameters now show an inert controller badge
  ("Setup act — takes no controller"), offer no controller menu, and refuse
  assignment from **every** path — the badge, the context menu, the
  controller-of-controller layer, and a loaded project file, which could
  otherwise put back what the UI refuses. A setup act's value does not come from
  a file either: it describes the room you are in today, and a project authored
  on headphones must not silence the loop warning at a venue on a PA. Monitoring
  is the first; the rule was written down in the audio blueprint long before
  anything could enforce it.
- **The corpus index** (audio §4.6) — two new panels under **Audio**. Press
  **Analyse** and the tape is measured grain by grain into four descriptors:
  loudness, brightness, pitch and periodicity. The **Corpus** pad then plots
  every grain as a point in a 2D space whose axes you choose from those four,
  and dragging through the cloud picks the grain nearest your finger.

  The **Grain Player** is what plays it — a bank of overlapping windowed grains
  rather than a single playhead, because a playhead jumping between timestamps
  is a scrub: you hear the jumps, and holding still gives you one short loop
  buzzing at its own length. Grains let a *position* be held and come out as a
  texture. **Spray** scatters where each grain starts, which is what stops a
  held position being a buzz at the grain rate.

  Changing which descriptors are the axes **re-projects the measurements
  already held** — 3 ms on a 1332-grain corpus, against roughly twenty seconds
  to measure it. That is the whole point of an index rather than a second
  buffer. The pad writes ordinary parameters, so a hand, an LFO, a MIDI knob or
  the stroke looper all navigate by the same path.

  The analysis is **paced across audio quanta** like the spectral render, so it
  never interrupts what is playing, reports progress, and can be cancelled.
- **The spectral writer** (audio §4.5) — a new panel under **Audio → Spectral
  Writer** that turns the picture into tape. Whatever the instrument is
  currently showing, with the whole effect chain already in it, is read as a
  frequency-time image and rendered once into a partition, after which it is
  ordinary tape: scrubbed, played backwards, displaced from, like anything else
  you recorded. There is no transform in the playback path.

  The vertical axis is quantized to a **musical scale** — ten of them, including
  the harmonic series, with a Root, a row count and a column count. That
  quantization is the whole difference between this and noise, which is what
  Metasynth and UPIC found forty and fifty years ago. **Contrast** and **Floor**
  decide how much of the picture counts as sound; a camera frame is never
  actually black, and without a floor every pitch is faintly on at once.

  It renders **additively, one oscillator per row, not through an inverse FFT** —
  see §8.10 of the audio blueprint. FFT bins are evenly spaced and a scale is
  not, so an inverse transform rounds every degree onto the nearest bin and
  undoes the quantization the feature exists for. Measured: up to 73 cents off.

  The render is **paced across audio quanta**, so a fifteen-second render never
  interrupts what is already playing, reports progress while it runs, and can be
  cancelled. It cannot clip and it cannot write outside the region it was given.
- `tests/audit-unresolved-identifiers.mjs` — asserts that every free identifier
  in `src/core/` resolves to a declaration in its own file, which is the family
  the Fade bug belonged to rather than the single instance.
- `tests/audit-audio-spectral.mjs` — 50 checks on the spectral writer, every one
  measured on the samples it produced (pitch off interpolated zero crossings,
  energy by Goertzel) rather than asserted about the source. Calibrated by
  mutation: twelve deliberate breakages of the engine, twelve caught.
- `tests/audit-audio-monitoring.mjs` — 39 checks pinning the two rules §8.6 said
  would drift: the switch is not captured, and takes no controller by any path.
  Mutation-calibrated: twenty-one breakages, twenty-one caught.
- `tests/audit-audio-corpus.mjs` — 73 checks on the corpus index. The
  descriptors are checked against synthesized signals whose answers are
  arithmetic (a 220 Hz sine must read 220 Hz), and the nearest-neighbour search
  against brute force over 60 random corpora. Mutation-calibrated: eighteen
  breakages, seventeen caught, and the one that survives is documented in the
  file rather than papered over.
- `tests/audit-audio-pan.mjs` and `tests/audit-audio-signalpath.mjs` — 56 and 84
  checks on the pan image and the drawn loop. Two of the pan mutations found real
  faults rather than confirming absent ones: an even-sized gain table that put
  "centre" 0.15% to the left, and a crossfade check that passed on correct code
  by luck because two beating partials moved its measurement windows more than
  the effect did.

### Changed — for people working on ImWeb

- **`npm run mutate` — the mutation harness is committed.** Every audio audit
  claimed to be "mutation-calibrated", and every one of those numbers came from
  shell one-liners typed once and thrown away. An uncommitted calibration is
  indistinguishable from no calibration. There are now 48 registered defects with
  a stated consequence each; the runner asserts each one turns its audit red,
  restores from bytes held in memory (so uncommitted work in a mutated file
  survives), and proves the tree is green before it starts and after it finishes.
- **CI, a pre-push hook, and promotion pressure on the lessons log.** `npm test`
  runs on every PR, a pre-push hook blocks a red tree from leaving the machine,
  and `docs/LEARNED.md` entries tagged `[advisory]` — the one tag with no
  mechanism behind it — now fail an audit once they reach 90 days. The exits are
  promotion to a mechanism, refinement, or an in-entry explanation of why it must
  stay prose; deleting the lesson is not one of them.
- **`AGENTS.md` and `GEMINI.md` ship with the repo.** They were gitignored, which
  meant the instruction files for non-Claude agents existed on exactly one
  machine. Both now carry a pointer to the live advisory lessons, and an audit
  keeps it there.

---

## [0.19.0] — 2026-08-10 — The Second Pair of Hands

Everything here is the controller layer: being able to *assign* one, and the
shape of how it moves once assigned.

### Added
- **`⌘K` / `Ctrl+K` opens parameter search on any keyboard layout.** `/` is
  unreachable on Nordic layouts — there it is `Shift`+`7`, which clip select
  claims first — and the `þ` alias is something only an Icelandic user would
  ever discover. Matched on the physical key, so it works whatever the keycap
  says. `/` and `þ` are unchanged.
- **The LUT panel heading explains itself** on hover: a look-up table is a
  colour recipe in a `.cube` file that remaps the whole picture at once.

- **Slew curves.** Slew gains a response curve, set in the badge popover
  (*Slew curve*) or by appending a word to Set Slew: `0.4 bounce`. The menu is
  in two groups because the split is structural, not cosmetic.

  ***Any source*** — filters, with no clock and no fixed endpoint. They chase
  whatever the target currently is, so they behave the same on a stepped source
  and a sweeping one.
  - **Lag** (`lag`) — unchanged, still the default. One-pole exponential:
    fastest at the instant the target moves, crawling the last of the way in.
    That opening lunge is what made a change of direction from S+H, Random or
    Square read as a snap.
  - **Ease in/out** (`ease`) — critically damped spring. Carries velocity across
    frames, so movement leaves at zero speed, gathers, and sets down without
    overshoot.
  - **Elastic** (`elastic`) — the same spring underdamped. Sets off from rest,
    overshoots by ~19% of the move and rings into place. Implemented as a spring
    rather than the textbook `easeOutElastic`, which covered **39% of the whole
    move in its first frame** at 60 fps — a snap with a wobble after it, and the
    one curve in the set that did not ease in at all. The spring also halves the
    overshoot (37% → 19%), most of which used to go into the `min`/`max` clamp
    rather than into the picture, and being a filter it now works on swept
    sources as well as stepped ones.

  ***Stepped sources*** — timed curves running a clock from a captured start to
  the target over exactly the slew time. That clock is the only way to overshoot,
  ring or bounce, and it is also the limitation: on a continuously sweeping
  source these add ripple instead of smoothing it (roughly 25–50× the
  frame-to-frame jerk of Lag or Ease against a 0.5 Hz sine). Built for S&H,
  Random, Square and MIDI notes.
  - **Super Ease in/out** (`ease2`) — quintic; a much longer loiter at each end.
  - **Exponential** (`expo`) — barely moves, then rushes through the middle.
  - **Bounce** (`bounce`) — arrives, then settles in four decreasing hops.
  - **Back** (`back`) — pulls backwards first, then overshoots and eases back.

  The timed curves land *exactly* on the target and in exactly the slew time,
  where the filters are asymptotic and arrive a hair short.

- **Back gains Strength** (0–3, default 1), scaling the single constant that
  governs both of its lobes, so its anticipation and overshoot grow together:
  ±3.1% of the move at 0.5, ±10.0% at 1, ±27.0% at 2, ±45.3% at 3, and no
  excursion at all at 0 (a plain in/out ease). It gets **no Damp** by design —
  damping describes how a *ring* decays and Back has no ring, making one
  excursion at each end and stopping. The excursion measurements that drive the
  rail fit are keyed by Strength and memoised, since they are markedly
  non-linear in it and a table computed once would mis-fit every non-default
  setting.

- **Elastic gains Strength and Damp**, the two constants of a spring, shown in
  the badge popover when Elastic is selected (and settable from Set Slew as
  `0.4 elastic 1.5 0.3`). **Strength** (0.25–4, default 1) is stiffness: higher
  is tighter and faster, more rings inside the same slew time. **Damp**
  (0.05–1, default 0.45) is damping: lower throws further past the target and
  rings longer, and at 1.00 the overshoot disappears entirely, which is Ease.
  The two are independent — Damp owns how far, Strength owns how fast.

- **Elastic now bounces off `min` and `max`** instead of pressing flat against
  them. Overshoot is a fraction of the *move*, so a large move landing near a
  rail throws well past it; clipping that silently meant the value parked on the
  limit for around a third of a second and the character disappeared exactly
  where S&H puts it most often. The spring now collides with the rail, reversing
  and keeping part of its speed, so the excursion that cannot be shown outwards
  is shown inwards as a rebound — 21 consecutive frames on the limit becomes 1.
  Restitution follows Damp, so a springier spring rebounds further and a fully
  damped one does not bounce at all. A move that had headroom is unaffected.

### Fixed
- **Ctrl+click can reach the controller menus again.** macOS fires `contextmenu`
  on *mousedown* for Ctrl+click and then still sends a `click` on release, so
  the close-on-outside-click handler shut both the row's assignment menu and the
  badge's settings popover the instant the button came back up. Anyone whose
  pointer has no secondary button — every trackpad at its default settings —
  could see the menu appear and never reach an item in it, which left the whole
  controller-assignment grammar unusable. Both now close on the next
  *pointerdown*, which can only be a new gesture. Reported by a beta tester on an
  M1 MacBook Air.
- **Ctrl+click on a state tile opens its menu instead of recalling the state.**
  The same mousedown/release mismatch, on the surface where it costs most: the
  menu closed on the release *and* the tile's own click handler fired, so
  reaching for Save here / Export / Clear jumped the whole instrument to that
  state mid-performance. Same fix on the Stills Buffer slot menu, where the
  stray click selected a different frame.
- **Ctrl+click on a value still only opens the type-in editor.** Ctrl+click is
  two gestures at once on macOS — `contextmenu` on the press, `click` on the
  release — so with the menus no longer closing themselves, the value column had
  to claim the press for itself. A real right-click on the value still opens the
  assignment menu.
- **Sub-headings in Effects (and LUT, and others) actually collapse now.** The
  arrow flipped ▾→▸ and the rows stayed exactly where they were, because the
  handler styled from a `.panel-subsection` ancestor that those sections do not
  have. A moving arrow that does nothing reads as broken rather than as
  unsupported, so the run of rows under a bare heading is now folded directly.
- **An empty parameter-search filter says why it is empty.** *Active* on a fresh
  session showed a blank box; it now says that no parameter has a controller yet
  and how to give one. Same for every other filter chip.
- **The guided tour's highlight is visible.** The flash was one 1.6 s pulse of
  the same yellow that means "this row has a controller", so it both said the
  wrong thing and disappeared into the rows that are legitimately yellow. It is
  now three pulses of blue over 2.6 s, with an outline and a glow.
- **Back no longer stalls when a move starts on a rail.** Back dips below its
  start before setting off; beginning a move at `min` makes that impossible, and
  letting the clamp absorb it froze the value for **ten frames at 60 fps** — a
  sixth of a second of nothing at the head of every move starting from the
  bottom of the range. Each lobe is now fitted to the room in front of it, and
  the opening dip is scaled in *time* as well, so travel begins on the first
  frame. The fit is gradual (a move from 0.02 gets a small dip, one from 0.20
  the full one) and a move with room at both ends is bit-identical to before.

  Back has no velocity to reverse, so it cannot bounce the way Elastic now does.
  A move that *ends* on a rail still cannot overshoot — nothing can travel past
  a maximum. Use a min/max sub-range if you want that overshoot everywhere; a
  shorter slew does not help, the overshoot being a fraction of the move rather
  than of the time.

  `slewShape` serializes with the parameter and defaults to `lag` on both
  construction and deserialize, so every existing state, bank and `.imweb` file
  recalls exactly as before; an unrecognised name also falls back to `lag`
  rather than breaking the tick.

### Changed
- **LFO and Random rate floor is now 0.001 Hz** (one cycle per ~17 minutes),
  down from a documented 0.01. The LFO field already accepted 0.001 but
  displayed it as `0.00`, so the slowest rates were invisible and read as a
  no-op; rate fields and the badge overlay now show 3 decimals. The free-Hz
  prompt path also gained the 0.001 floor it was missing — it previously
  accepted 0 or a negative rate, which stalled the LFO or ran its phase
  backwards.

- **X-Map onto an LFO's rate is now logarithmic**, over 0.05–20 Hz, and floored.
  Rate is heard as a ratio, so the old linear `travel × 20 Hz` wasted the
  control: everything below 0.5 Hz lived in the bottom 2.5% of the travel, which
  is not playable by hand. Equal moves now give equal frequency ratios — 0.01 Hz
  sits at 23% of travel, 0.1 Hz at 47%, 1 Hz at 70%. The floor matters
  independently: the bottom of the range used to be exactly 0 Hz, which *stops*
  the LFO rather than running it slowly, and nothing about the control tells you
  which of the two you have. Per-mapping `minHz`/`maxHz` override the defaults.

  **This changes existing patches.** An X-map targeting `hz` will play much
  slower than before — mid-travel moves from 10 Hz to 1 Hz. Re-dial affected
  patches.

### Fixed
- **The Phase control did nothing on a free-running LFO.** `phase` is read at
  construction and on retrigger only — a free-running LFO advances its own
  accumulator and never looks at the field again — so dragging Phase moved a
  number nothing consulted until the next Display State recall. It now shifts
  the running waveform immediately, by the delta rather than absolutely, so the
  knob slides the wave under the playhead instead of restarting the cycle.
  Beat-synced LFOs always read it live and are unchanged.
- **The LFO rate prompt could silently stop the LFO.** Its default was built with
  `toFixed(2)`, so opening it on a rate below 0.005 Hz pre-filled `0.00`; pressing
  OK unchanged then parsed to 0. The default now round-trips exactly at any legal
  rate, and the parse floors at 0.001 Hz.
- **Slow modulation no longer stutters.** `step` was doing double duty as both
  the UI drag increment and a hard quantization of the stored value, so a
  controller driving a `step: 0.01` parameter over a 0–1 range had only 100
  places to land. Measured over 10 s at 60 fps, a sine LFO changed the value on
  560/600 frames at 1 Hz but only 30/600 at 0.01 Hz and 4/600 at 0.001 Hz —
  roughly three visible jumps a second while the fps counter read a healthy 60,
  which is why this never looked like a rendering problem. Controller-driven
  writes now run at full float resolution. Integer steps are unaffected and
  still snap: `noise.octaves`, `sdf.count`, `rutt.lines` and friends *are*
  integers, and a controller sweeping them should step.
  Locked in by `tests/audit-modulation-resolution.mjs`.

---

## [0.18.0] — 2026-08-07 — The Way In

### Added
- **Help menu** — a `?` button in the status bar holding Guided Tour, Keyboard
  Shortcuts, the three manuals and About. It is now the only *persistent* route
  into the documentation: the first-run splash offers the tour once and then
  sets `imweb-onboarding-dismissed` forever, and the doc links previously lived
  at the bottom of the AI provider settings panel, where nobody configuring an
  API key is looking for a guided tour. Entries reuse the existing docs viewer
  and the `?` shortcut overlay rather than adding new surfaces.
- **Guided tour** (`⇧G`, the splash's Guided Tour button, or the `?` menu).
  Twenty-seven steps in three tracks, as a panel rather than a
  modal — it points *at* the control panel, so it must not cover it, and the
  instrument stays playable with the tour open.
  - **Basics** (9) — the panel, the parameter row, what min/max actually mean,
    assigning and editing a controller, response curves, states and morph, the
    performance keys.
  - **Principles** (6) — small patches, three or four moves each, one idea
    apiece: a composite is two layers; any source can drive any other; any
    parameter can be driven; the output is a source; time is an axis you point
    at; then all five in one patch. The examples are deliberately built from
    controls the Basics track has already covered.
  - **Instruments** (12) — the machines, as before.
  - Three tracks rather than one list because they are three different kinds of
    not-knowing: someone who cannot work a parameter row is not helped by a tour
    of the Rutt-Etra, and someone who has used the instrument for a year should
    not have to page through drag directions to reach it. The splash button
    opens Basics from the top; `⇧G` resumes where you left off.
  - **It points; it never sets.** Every step names its targets and gives you a
    chip per name that switches to the owning tab (opening a workspace if the
    target lives in one), expands the collapsed section, scrolls the row into
    view and flashes it. Your hand moves the control. A tour that set values
    would wreck a patch someone was halfway through, and it teaches nothing,
    because the hand that moved the control was not theirs.
  - **The content is one markdown file**, `docs/ImWeb-Guide.md`, parsed at
    runtime — readable on GitHub, sendable as an email, and editable without
    touching JavaScript. Steps are not duplicated into a JS array; that second
    copy is how six copies of the source list once drifted apart.
  - `tests/audit-guide-targets.mjs` fails the build if a step names a parameter
    that does not exist, a selector that is not in `index.html`, an unknown
    track, or if the served copy under `public/docs/` has drifted from the
    edited one. The failure it exists to catch is quiet: the tour still opens
    and the step still reads correctly, and only the chip does nothing.

### Changed
- **`Blend Amt` is a three-stop crossfade**: `0 %` Background alone → `50 %` the
  blend mode at full strength → `100 %` Foreground alone, defaulting to 50 %. It
  was a plain layer opacity (0 → BG, 100 % → the blended result), which is what
  every compositing program means by opacity but left no way to fade the
  Background out at all — with `Screen` at 100 % the Background was still
  plainly there. Only the FG layer takes the new curve, selected per-pass with
  `uCurve`: the BG self-process passes the same texture as both inputs, so its
  "Foreground end" would just be the Background again, and the feedback blend's
  saved amounts have to keep meaning what they meant.
- **Layer blend amounts are percent params** (`0–100 %`, schema 2). They were
  `0–1` while `blend.amount` beside them in the OSD was `0–100 %`. Legacy values
  migrate on every load path, scaling FG by **50** and BG by **100** — the old
  two-stop `mix(BG, blended, v)` is exactly the first *half* of the new FG
  curve, so an old `1.0` is 50 % (full blend), not 100 % (raw Foreground).
  Verified across `MasterProject.imweb` and `FactoryBank.imbank`: every saved
  value lands on the blend detent, so nothing changes appearance.
  `tests/audit-blend-percent.mjs` covers the conversion, the stamp gating, both
  path sets and the curve endpoints.
- **Layers panel** — the blend select sits on its layer's own row under `SOURCE`
  / `BLEND` column captions, and the amounts moved out of Layer Color to follow
  the mode they scale. `layer.bg.blend` is labelled **BG Self-process**, because
  it is one: Pipeline passes the Background as both `uFG` and `uBG`, making it a
  tone treatment of one picture rather than a meeting of two.
- **Documentation is served network-first** by the service worker. Cache-first
  served whatever revision a reader opened once and never refreshed it, so an
  edited manual could not reach anyone who had already read the old one. Falls
  back to cache when offline, which is the case cache-first was for.

### Fixed
- **`layer.bg.blendAmount` did nothing.** The BG self-blend hardcoded
  `uBlendAmount: 1`, so a control that was registered, documented, captured by
  Display States and MIDI-mappable moved nothing. It now drives the pass; its
  default is unchanged, so no existing patch renders differently.
- **A focused slider killed every single-key shortcut.** The keydown guard bailed
  on any `<input>`, and every param slider is an `input type=range` — so touching
  one slider disabled `q`/`a`/`z`/`v`/`m` for the rest of the session until focus
  moved elsewhere. It read as "the keys don't work on this tab", the tab being
  whichever one you touched a slider on. The guard now blocks only real text
  entry, and still yields arrows/space/Home/End to a focused widget.
- **The service worker could turn a storage hiccup into a phantom network
  failure.** Neither `caches.match()` nor `caches.open()` was guarded, and a
  rejection from either rejects the promise passed to `respondWith()` — which
  reaches the page as a bare `Failed to fetch`, with no status behind it and
  indistinguishable from the server being down. Every path is now wrapped, and
  the docs viewer retries once past the cache before reporting an error.
- **Service worker install failed on every built site.** `APP_SHELL` lists
  dev-only paths (`/src/main.js`, `/src/style.css`); `addAll()` is
  all-or-nothing, so one 404 rejected the install and the worker never
  activated. The shell is now cached best-effort, entry by entry.
- **`ImWeb_Quick_Start.md` was served but never synced.** It sat in
  `public/docs/` outside the `sync-docs` list, so the copy readers saw drifted
  from the edited one with nothing to flag it.
- **Guided tour corrections.** Principle 1 claimed `Blend Amt` crossfaded one
  picture into the other, which it did not; it also never mentioned that
  `FG Blend` defaults to `Copy`, which Pipeline skips entirely — so following
  the step exactly left the control inert. `g` was documented as cycling three
  canvas modes when there are five, and the warp-drawing step asked for "Pad or
  Locked" when warp drawing needs `Warp`.
- **The parameter search's ⌖ button did nothing on continuous rows** — every
  row with a slider, i.e. most of them. The row captures the pointer for its
  value drag, which retargets the pointer stream away from any button inside it,
  so the click never arrived. Buttons in a row now own their own gesture, the
  same exemption `.param-slider` already had.
- **⌖ also had nothing to find for four of the most-used controls.** Rows that
  are hand-built rather than produced by `buildParamRow` — Foreground,
  Background, DisplaceSrc, the Camera on/off row and the GLSL Preset row — never
  claimed their `data-param-id`, so search listed them and jumping to them
  silently failed.
- **Jumping to a search result now actually reveals it.** The old path only
  scrolled and drew an outline, so it did nothing whenever the target sat on
  another tab or inside a collapsed section — and sections boot collapsed, so
  that was most of them. It now shares one reveal with the guided tour: tab or
  workspace, expand, scroll, flash.

---

## [0.17.0] — 2026-08-05 — The Chain

*Everything downstream of the layers, gone over end to end. The feedback loop
gets the decay knob it never had — and stops occasionally deleting the live
picture. The effects chain gets five new effects, four more that were already
written and wired to something else, a master bypass, and labels that say what
their numbers mean. Three of the fixes here are the same shape: a control that
was live in the panel and dead in the render, or a chain that quietly dropped
what it did not recognise.*

### Added
- **All FX** — a master bypass for the whole post-FX chain. Not a mute: every
  parameter keeps its value and the chain keeps its order, so switching back on
  returns exactly the look you left. It skips the loop rather than each handler,
  so a bypassed chain costs nothing. A real parameter, not a panel button, so it
  is MIDI-mappable, controller-drivable and captured by Display States.
- **Clear All FX** — resets every effect parameter to its default. It does *not*
  touch the chain order (an arrangement you built on purpose) or the master
  toggle (clearing the effects and leaving them bypassed would look like the
  reset had failed).
- **Five new effects.** All default to off.
  - **Polar** — maps the frame between rectangular and polar coordinates, in
    both directions. It turns every other effect in the chain into a different
    one: a scanline becomes a ring, a horizontal wipe becomes a sweep.
  - **Wave** — sine displacement per axis, with frequency, amplitude and a
    phase made to be driven by an LFO. Each axis is displaced by the *other*
    axis's coordinate, which is what makes it a wave rather than a smear.
  - **Halftone** — ordered dot screen, mono or per-channel. The colour mode
    gives each channel its own screen angle, so the three grids rosette instead
    of beating into moiré.
  - **Duotone** — remaps luminance through a two-colour ramp. Shadows to one
    hue, highlights to the other.
  - **Lens** — barrel and pincushion on one signed control, plus twirl. With
    Scanlines it is a CRT; with Halftone it is a printed page photographed off
    one.
  - Polar, Wave and Lens share one centre and one edge mode (`Warp.Center`,
    `Warp.Edge`) — they are the three that sample outside the frame.
- **Four effects the codebase already had, now in the chain.** No new shader
  code behind any of them: **Sharpen** (`SHARPEN` drove only the noise
  generator), **Out.Hue / Out.Sat / Out.Bright** (`COLOR_CORRECT` drove only the
  per-layer tint, so the composite could never be turned), **Flip** (`MIRROR`
  was per-layer only), and **Interlace**, which moves from a fixed pass after
  the chain into the chain itself — same position, but reorderable.
- **Controls for things that were hardcoded**: Bloom radius, Scanline count,
  Solarize softness, Edge keep-colour, and a centre for both Kaleidoscope and
  Vignette, plus a vignette tint.

### Fixed
- **A saved fxOrder silently dropped effects it had never heard of.** The chain
  order is captured by Display States and written into `.imweb` files, and
  `setFxOrder` filtered to known ids — so every state saved before an effect
  existed recalled with that effect *absent from the chain*: row in the panel,
  slider moves, readout updates, nothing renders. Unknown effects are now
  appended at their default position. This is what makes the rest of this
  release reach existing patches at all.
- **Kaleidoscope worked in raw UV**, so its wedges were sheared on any
  non-square output, and `fract()` wrapped a hard seam through everything
  outside the disc. Aspect-corrected, with a real edge mode. **This changes how
  an existing kaleidoscope patch renders** — it is the one intentional visual
  change in this release.
- **Posterize and Solarize are OFF at their maximum**, the opposite of every
  other row in the panel. The mappings can't move without moving saved patches,
  so the labels now say what the number is: **Post.Levels** and **Sol.Thresh**.
- **Scanlines were pinned to 400 lines** regardless of output resolution, so the
  pitch meant something different on every display.
- **Film grain crawled instead of scintillating** — the seed offset the same
  amount on both axes, sliding one fixed noise field diagonally rather than
  drawing a new one each frame.
- **The signal-flow display claimed a LUT pass with no LUT loaded** — the node
  appeared whenever LUT Amount was above zero, which is true out of the box,
  while `_FX.lut` returns immediately without a `.cube`. It now asks the
  pipeline. The flow also listed every effect while the chain was bypassed;
  it shows a single `fx bypass` node instead.
- **The Effects panel was 29 rows in registration order**, mixing geometry,
  colour, texture and timing. It is five subsections now — Geometry, Optics,
  Quantise, Texture, Time — and Levels / White Balance move to the **LUT /
  Colour Grade** section that had been sitting under them holding a single row.
- **Transforming the feedback could delete the live picture.** The prev-frame
  rotate/zoom and offset/scale passes ping-ponged through the same two render
  targets that held the composited live frame, so whether the second transform
  overwrote it came down to how many passes the keyer/chroma/warp chain had run
  earlier that frame — parity, not intent. When it landed wrong, the blend got
  the transformed prev frame as *both* inputs and the live image vanished from
  the output. The feedback transforms now render to dedicated targets, allocated
  lazily so a project that never transforms its feedback pays no VRAM. The
  identity guard in `_pass()` could not have caught this: nothing is aliased at
  the moment of the write — the clobbered texture is read by a later pass.
- **BlendAmount was dead in XOR, OR and AND.** The bitwise branch of the
  transfer-mode shader returned before the mix, so three of the twenty-one modes
  ignored their own strength control, in the feedback blend and in the FG/BG
  layer blend alike. Copy (mode 0) still returns untouched — it is the identity
  pass, not a blend.
- **The BG self-blend ran at whatever strength another pass set last.** Its
  `uBlendAmount` was never passed, and the material is shared with the FG blend
  and the feedback blend.
- **The signal-flow diagram under-reported feedback** — it asked only about
  offset and scale, so a rig driven by FBZoom or FBRotate alone drew as "no
  feedback", and the Feedback toggle was not consulted at all.
- **Two units were lying.** FBRotate was labelled `°` but is percent of a turn
  (50 = 180°, not 50°), and the offsets were labelled `px` but are ‰ of the
  frame and fully resolution-independent. Labels only — no stored value or
  mapping changed, so every saved state renders exactly as before.

### Added
- **Feedback loop shaping** — seven parameters acting on the *recirculated*
  frame alone. `output.fade` and `output.colorshift` already sat inside the loop
  and could damp or tint a trail, but only by damping or tinting the live
  picture with it.
  - **FBDecay** — the missing knob. Nothing attenuated the recirculating image,
    so Add/Screen/Dodge blew out to white within a few frames and Multiply/Burn
    crushed to black; decay is what makes those modes playable.
  - **FBCenterX / FBCenterY** — FBZoom and FBRotate were pinned to the middle of
    the frame. The difference between one tunnel and a steerable one.
  - **FBEdge** (Clamp / Mirror / Wrap / Black) — what the loop finds outside the
    frame once it is shifted. Clamp is the smear it has always produced.
  - **FBBlur** — softens the trail per generation: the classic glow tunnel, and
    it suppresses the pixel-grid aliasing that builds up over long chains.
  - **FBHue** — hue rotation per generation, compounding around the loop, so a
    trail can walk through the spectrum as it decays.
  - **FBMirror** (Off / H / V / Both) — kaleidoscopic feedback.
  - Every default is the identity — decay 100 %, centre 50/50, Clamp, blur 0,
    hue 0, mirror Off — so existing patches render unchanged.

### Changed
- **Particle luma mask (PMaskSrc) now offers every source.** It had carried an
  eleven-entry hand-written menu since v0.11 — Camera, Movie, Buffer, Output,
  Draw, FG/BG/DS Src, Noise, Vectorscope — while every other selector grew to
  the full list, so masking particles with SDF, Motion, Rutt-Etra, a mix bus or
  Movie B was not expressible. The menu is now derived from `CAPTURE_SOURCES`
  (`PARTICLE_MASK_SRC` in ParameterSystem.js) and the texture resolves through
  the same `_resolveLayerTex()` every other selector uses.
  - Indices 0–10 are **frozen** in their original order, so saved states, banks,
    `.imweb` files and MIDI mappings keep pointing at the same thing. Two labels
    move to the canonical ones: *Movie* → **Movie A**, *Vectorscope* → **Scope**.
  - The mask is now part of the consumption fixpoint: picking a conditionally
    ticked generator (SDF, Rutt-Etra, Noise, 3D) keeps it running instead of
    handing the particles a target nobody updates.

---

## [0.16.0] — 2026-08-05 — The Motion Matte

*Two new sources, and the discovery that the instrument already knew how to make
things transparent — it just had nothing that produced a matte. Also two
verification debts from v0.12 closed on real hardware, and a colour-grade panel
that turned out never to have worked in WebGL2 at all.*

### Added
- **Motion Extraction** (Sources ▸ Warp ▸ Motion Extraction, source index 32) —
  a **matte**, not a picture: white where the source moves, black where it does
  not. Route it to the keyer's new Key src and the moving part of one layer
  shows over another, the rest transparent. That is the whole feature, and the
  reason it is one source rather than a subsystem: layers do not composite by
  alpha in ImWeb (`BLEND` is `mix(curr, prev, amount)`), so transparency only
  ever comes from the keyer — which already knew how to take an external matte.
- **One control spans both classical methods, instead of a mode select.** The
  background is an exponential running average of the source; comparing the live
  frame against it is background subtraction, and shortening the adapt time to
  zero makes the background exactly the previous frame, which is frame
  differencing. Same shader, no branch. This matters for the intended use:
  frame differencing alone shows only the *edges* of change and collapses the
  moment motion stops, so a person who pauses disappears — which reads as the
  effect breaking rather than as a property of the method.
- `motion.source`, `motion.gain`, `motion.bgtime` (background half-life in
  seconds, 0 = frame differencing) and `motion.trail` (seconds until a trail is
  gone). Deliberately **no threshold and no softness** — the keyer already has
  White / Black / Softness and this matte is its input, so a second set would be
  two controls doing one job.
- **`motion.blur` ("Smoothness")** — blurs the source *before* the comparison,
  reusing the bloom kernel rather than growing a second Gaussian. This is the
  control that makes a live camera usable: sensor grain is high-frequency, and
  before the difference is the only place it can be removed cheaply, because
  downstream it has already been multiplied by Sensitivity and accumulated into
  the trail. It also fills interiors — a blurred moving object differs from the
  blurred background across its whole *area* rather than only at its edges, so
  silhouettes come out solid instead of hollow. Its targets are allocated on
  first use, and the default of 0 reproduces the previous picture exactly.

  Both frames must be blurred: the matte, the background update and the priming
  blit all read the same processed frame. Comparing a blurred current against
  an unblurred background is a constant mismatch at every edge in the picture,
  which reads as permanent motion that no setting turns off.

  **Brightness and contrast were considered and rejected as dead controls.**
  Brightness shifts the live frame and the background by the same amount — the
  background is an average of past frames — so it cancels in `|cur - bg|` and
  would do nothing at any setting. Contrast scales both, giving `k·|cur - bg|`,
  which is exactly what Sensitivity already does.
- Trail is `max(motion, trail * decay)`, never `+=`: instant attack, exponential
  release, and bounded by construction, so where two moving things cross the
  matte holds at 1 instead of compounding toward white. Both time constants are
  in seconds against the real `dt`, following `rutt.rise`/`rutt.fall`, and `dt`
  is clamped so a tab regaining focus cannot wipe the trail in one step.

- **RGB Channel Delay** (Sources ▸ Warp ▸ RGB Channel Delay, source index 31) —
  per-channel time offset. Red, green and blue are each read from a different
  frame of history and packed into one picture, so a moving edge separates into
  coloured fringes trailing its own past. Anything still stays exactly itself:
  where three frames agree, taking one channel from each reproduces the pixel,
  which makes equal values on all three a bit-exact passthrough rather than a
  near-miss.
- It owns **no history**. It reads the `VideoDelayLine` ring that is already
  captured every frame for Video Delay, so it costs one render target and one
  pass instead of a second ring — the expensive part of a time effect is the
  buffer, and this one is second-hand. The consequence is deliberate: the
  channels come from `delay.source`, so `Delay src`, `Ring depth` and
  `Buffer res` are its controls too. One ring, two views of it. The design note
  that proposed this as "three `SpacetimeTap`s" was wrong about the mechanism —
  `getTexture(framesAgo)` already returns any frame by age, so no Spacetime
  machinery is involved at all.
- `rgbdelay.r` / `rgbdelay.g` / `rgbdelay.b`, 1–480 frames, defaulting to a
  visible 1 / 5 / 9. **Minimum is 1, not 0**, because `getTexture()` clamps with
  `Math.max(1, framesAgo)` — ages 0 and 1 are the same frame, so a 0-based range
  would alias its bottom two steps and sample two frames while appearing to
  offer three. That is not a theoretical concern: a 0/1/2 test came back grey
  because red and green were identical by construction, and it reads as "the
  effect barely works" rather than as an off-by-one.
- The output target **sizes itself from the ring every frame** rather than from
  the canvas at construction. `setBufferResolution` fires only on *change*, so
  anything sized once at boot inherits `canvas.parentElement.clientWidth` —
  which is 0 in a page that boots hidden, leaving a 0×0 target that draws into
  nothing and never errors.
- **`?soak=1` instrumentation** (`src/soak.js`) — inert without the URL param.
  Installs `window.__dbg` (a one-call readout of every patch precondition) and
  POSTs `window.__perfStats` to a `/__soak` sink on the vite server every 5s,
  appended as NDJSON to a gitignored `soak.log`. This exists because a remote
  Safari Web Inspector is a single point of failure for a 40-minute run: when it
  drops, the phase becomes unreadable even though the page is still sampling
  fine. Registered on the dev **and** preview servers, for the same reason the
  raw-video route is. Gated on a URL param rather than `import.meta.env.DEV`,
  because soak runs are verified against `vite preview` — a production build, so
  a DEV guard would be dead code at the only line that evaluates it.
- **Per-deck upload counters** — `MovieInput.stats` (`ticks`/`gated`/`uploads`),
  carried on every telemetry row as `upA`/`gA`/`upB`/`gB`, cumulative so a
  dropped row costs nothing. Every telemetry row also carries the phase-defining
  parameters, so a run proves its own conditions instead of relying on memory.

### Changed
- **The keyer's external key has its own source selector** (`keyer.keysrc`,
  Mix ▸ Keyer ▸ Key src). ExtKey was hardwired to the DisplaceSrc texture, so
  keying externally *cost* you displacement — one slot doing two unrelated jobs.
  Default is "DS Src", the old wiring, so every saved state, bank and `.imweb`
  project keys exactly as before. Declared against `CAPTURE_SOURCES`, which is
  what enrols it in the capture-base migration: a param declared against a
  hand-written copy of that list would be silently absent from it.

  Worth knowing when keying on a matte — the keyer passes a *band*, so it
  rejects the very bright as well as the very dark. At the default
  KeyLevelWhite of 80% a fully lit matte is keyed **out**, which looks like the
  strongest motion being the one thing that fails to show. Set KeyLevelWhite to
  100% and let KeyLevelBlack do the cutting.

### Verified
- **Dual-deck thermal + decoder budget — PASS.** Four phases, ~55 min on a real
  iPad over LAN, full chain (keyer + 91% displacement + Displace-mode mix bus):
  avg_ms 16.675 / 16.670 / 16.670 / 16.670 for deck-B-empty, loaded-idle,
  both-live and recovered. P2vP1 −0.03% (criterion 15%), P4vP2 0.00%
  (criterion 10%), P3 sustained 60fps at p95 17ms. Zero drift in every phase;
  `worst` frame time *fell* 56 → 26 ms across the run, so there is no thermal
  ceiling here. **Two 1080p ALL-I streams fit this device's budget with headroom.**
- **v0.12 idle-deck upload gating — CONFIRMED, by counting rather than by soak.**
  At `mix.xfade` 0, Deck B logged +3917 gated and +0 uploads over 65s with its
  upload counter frozen; flipped to 0.5, +46616 uploads and +0 gated. A clean
  inversion in both directions, which is what separates a working gate from a
  stuck counter. Deck A independently showed 175 real gated events, so the
  `_uploadA` hidden branch fires too.
- **The tab bar — PASS, on a premise that had already expired.** Phase 24 cut the
  bar from 8 tabs to five fixed ones plus an injected contextual workspace tab,
  so the open "fold Output back to 7" question is moot. Labels never truncate:
  `.tab` is `nowrap` + `flex-shrink: 0`, so the bar scrolls instead and
  "Project" renders as "Proj". All five are hit first time one-handed on device.

### Fixed
- **`Bg adapt` now means what `Trail` means.** The background used a *half-life*
  while the trail used *time until visually gone*, which put two different
  meanings of "seconds" side by side in one panel. At `Bg adapt` 4 a ghost was
  still 50% visible after 4 s and 12.5% after 12 — so the number read as simply
  wrong rather than as a different convention. Both now use the same base:
  after `T` seconds, 2% remains. `tests/audit-halffloat-slew.mjs` reads the
  base out of the engine and asserts the two agree, and it reads it from source
  rather than hardcoding it — the previous version kept passing while modelling
  a curve the engine no longer used.
- **Motion Extraction's background actually adapts now.** It was stored in an
  8-bit buffer, and `mix(bg, cur, adapt)` at `Bg adapt` 4 s gives a per-frame
  step of 2.9e-3 against an 8-bit level of 3.9e-3 — below one representable
  value, so it rounded to no change and the background **froze on the frame it
  was primed with**, permanently. Above ~2.95 s nothing could move it at all,
  for any difference including full black-to-white.

  It did not look like a precision bug. A frozen background is a static
  reference plate, so it produced clean, solid silhouettes and read as the
  feature working — until you noticed it was always the *first* frame, ghosting
  everything that had changed since boot and never fading.

  The background and the trail are now float32. Float rather than a
  guaranteed-progress floor: a floor relinearises the tail and would have made
  the long end of a 0–10 s range a lie. Measured over 10 s of model time, the
  8-bit buffer closed **2%** of a gap where float32 closed the specified
  **82%**. `NearestFilter`, because both are sampled 1:1 and RGBA32F is not
  filterable without `OES_texture_float_linear`.

  This is the half-float slew lesson recurring one buffer coarser;
  `tests/audit-halffloat-slew.mjs` has been widened from "half-float slews" to
  "exponential accumulators", and now asserts the storage *and* the arithmetic
  that decides what storage is sufficient.
- **The Video Delay ring is no longer allocated 0×0 when the page boots before
  layout.** `W`/`H` came straight from `canvas.parentElement.clientWidth`, which
  is 0 in a tab that boots in the background, a `display:none` container, or a
  frame that has not been shown. Most of the instrument survives that, because
  `applyResolution()` runs later and resizes everything that follows the canvas
  — but `VideoDelayLine` and `TimeDisplaceEngine` deliberately make `resize()` a
  no-op so a display change cannot wipe their history, which means they take
  their working size ONCE, here, and only ever reallocate from a
  `bufferResolution` change. That fires on *change*, so it never fires at
  startup. The rings stayed 0×0 for the whole session.

  Nothing errored. `capture()` and `getTexture()` both keep working against
  zero-sized targets, so Delay and RGB Delay simply rendered nothing and the
  only symptom was an effect that looked unimplemented — until you touched
  Buffer res, which reallocated from real numbers and fixed it by accident.

  Fixed by falling back to a plausible size rather than healing later: a heal
  would need a guard that is false on every normal boot plus a realloc that
  throws away history, for a size that was only ever an approximation anyway
  (Native already clamps, and these buffers are decoupled from the canvas by
  design). Now covered by `tests/audit-boot-buffer-size.mjs`, which also fails
  if another engine adopts the no-op resize without being considered here.
- **Loading a `.cube` and raising LUT Amount no longer blanks the image to
  black.** The LUT was uploaded as `RGBFormat + FloatType`. three r168 still
  *defines* `RGBFormat`, so nothing failed loudly — but `getInternalFormat`
  picks no sized internal format for RGB (it only upgrades RGB for
  `UNSIGNED_INT_5_9_9_9_REV`), so the call went out as unsized RGB + FLOAT, a
  combination WebGL2 rejects. `texImage2D` raised `INVALID_OPERATION`, the
  texture stayed incomplete, and every `texture2D()` against it returned
  `(0,0,0,1)` — so the whole picture went black the moment the blend came off
  zero. The colour grade panel had therefore never worked in WebGL2, and looked
  like a shader bug rather than an upload one. **"three still exports the
  constant" is not "three still supports the upload"** — the constant table and
  `getInternalFormat` disagree, and only the second one runs.
- **LUT data is now packed to RGBA half-float.** Half rather than full float
  deliberately: `RGBA16F` is filterable in core WebGL2, while `RGBA32F` needs
  `OES_texture_float_linear` and samples black without it — the same failure
  with a narrower blast radius, which is exactly the kind that reaches the iPad
  and not the desk.
- **The LUT's blue axis was compressed by (N-1)/N.** `LUT3D` derived the slice
  index from the centre-mapped blue (`col.b * scale + offset`) instead of raw
  `col.b`, so blue never reached the last slice — pure blue graded to 247 where
  it should have hit 255. Red and green were authored at texel centres correctly
  and were always right, which is why the error read as a mild cast rather than
  as a broken axis. The upper slice is clamped now too.

### Notes
- **A LUT is hard to verify by eye, and the obvious fixtures all hide it.** An
  R↔B swap is invisible on greyscale noise; an invert of greyscale noise still
  looks like greyscale noise. A **constant-colour `.cube`** (every entry
  magenta) is the fixture that makes a LUT visibly land at all, and a raw
  WebGL2 `gl.getError()` probe is what actually proves the upload — the old
  path reproduces as `INVALID_OPERATION` with every output pixel `0,0,0`, the
  new one as `NO_ERROR` with six test colours exact to 0/255.
- **A soak cannot answer the gating question it was written to answer.** All four
  phases sat pinned at the 16.67 ms vsync ceiling, where "the gate fires" and
  "the deck uploads and there is headroom to absorb it" produce identical frame
  times — so the phase-2-vs-phase-1 comparison passes either way. Three integer
  counters settled in 65 seconds what 55 minutes could not. Recorded in
  `docs/LEARNED.md` alongside a second entry on verifying preconditions
  programmatically rather than by eye.
- Service worker cache bumped (v0.7 → v0.10) with a comment at the constant:
  the handler is cache-first and every build emits a new content hash, so a
  stale cached `index.html` points at an asset that no longer exists — which
  fails as a blank app on device, not as a change that quietly did not land.

---

## [0.15.0] — 2026-08-02 — The Scan Processor (Phase 26)

*Rutt-Etra (1972) sat beside the Sandin Image Processor and the Paik/Abe
synthesiser in the lineage this project claims, and was the only one of the three
with no representation in the instrument — it existed as a bare `pre-rutt-etra`
git tag and nothing else. Design doc: `docs/ImWeb-Spacetime-Blueprint.md` §6.*

### Added
- **Rutt-Etra Scan Processor** (Sources ▸ Rutt-Etra, source index 29) —
  horizontal scanlines deflected by the luminance of any source and viewed
  through an orbiting perspective camera. Faithful before general, deliberately:
  the machine is beautiful *because it lies about depth*, and generalising to
  "any channel displaces any primitive" before living with the historical
  instrument produces something configurable that nobody plays.
- Controls: `rutt.source` (any source, including FG/BG/DS Src), `rutt.lines`,
  `rutt.zgain` (signed — negative inverts the relief), `rutt.thickness`,
  `rutt.angle`, `rutt.elev`, `rutt.dist`, `rutt.decay` (phosphor persistence).
- Scanning its own output is legal and frame-delayed rather than a feedback
  conflict, because the tap resolves to the front buffer while the back one is
  being written.
- **`rutt.zcurve` / `rutt.zpivot`** — the depth transfer function. Curve is a
  gamma on luminance before it is scaled (the `td.delayCurve` pattern), which is
  what stops midtones flattening into a slab and makes a face read as a face.
  Pivot moves the zero plane so the relief sits *around* the sheet rather than
  only in front of it — valleys as well as ridges. Both act on geometry alone:
  the beam stays as bright as the signal that deflected it. Defaults (1.0 / 0)
  are a bit-exact identity.
- **`rutt.bleed` ("Spread")** — spatial phosphor decay. The trail now diffuses as
  it fades instead of dimming in place, which is the difference between a ghost
  image and a glow. The kernel's weights sum to exactly 1, so it redistributes
  energy and cannot add any — necessary, because the lattice is drawn additively
  on top of this buffer every frame and a kernel with gain above 1 would compound
  into a runaway to white. Does nothing at Persist 0, having no trail to spread.
- **`rutt.hue` / `rutt.sat` / `rutt.colorAmt`** — colour. Tint is a lerp from
  white toward a pure hue, so saturation 0 is exactly the original monochrome and
  hue is inert there. Src Color carries the source's own chroma through per
  vertex instead. The machine was monochrome but its output was routinely run
  through colourisers, so the tint is period-plausible; Src Color is the one
  frank departure. Tinting is per line, before accumulation, so densely
  overlapped regions climb toward white — what an over-driven CRT does when the
  beam retraces the same phosphor.
- **`rutt.rise` / `rutt.fall`** — asymmetric temporal slew, `jit.slide` semantics.
  The lattice glides toward the signal instead of snapping to it, so live video
  becomes a viscous topography rather than a field of jittery spikes. Times are
  in **seconds**, not frames: each step multiplies the remaining distance by
  `exp(-dt/tau)`, so the feel is identical at 30 and 60 fps (measured 76.11 vs
  76.16). Both at 0 bypasses the history buffer entirely rather than passing
  through it at coefficient 1, so the default costs neither a pass nor any
  resampling softness.
- **`rutt.shape`** — Plane · Sphere · Cylinder · Torus · Catenoid · Helicoid ·
  Gyroid. The raster wraps onto a surface instead of only a plane, and
  displacement runs along the surface NORMAL rather than +z. Every surface has a
  natural family of curves at constant v — latitude rings, stacked rings, loops,
  nested helices — so the SCAN survives the shape change, which is what keeps
  this Rutt-Etra rather than the 3D Scene (which already displaces solids by a
  texture). Plane is the identity case: its normal is (0,0,1), so it renders
  bit-identically to before. Gyroid is honest about being the exception — a
  triply periodic minimal surface has no closed-form parameterisation, so it is
  solved as a height field by root-finding per grid point, giving one sheet
  rather than the full labyrinth. Aspect stretch stays a plane affordance; it
  would turn a sphere into an ellipsoid.
- **`rutt.drawMode` / `rutt.pointSize`** — Lines · Points · Both, with its own
  Dot width. The same lattice drawn as a dot cloud, which scan processors of the
  period also did. Dot is separate from Beam rather than derived from it, because
  the useful setting in Both mode is a thin ribbon under prominent dots; it
  defaults larger (3px against 1.5) since a discrete dot lattice reads fainter
  than a continuous line one at equal width. Dots are round and spherically
  shaded — bright at the centre, falling to nothing at the rim — via a separate
  fragment shader, because `gl_PointCoord` is undefined during a triangle draw
  and the ribbon shares the vertex stage. One additive target for both.

### Changed
- **Every project, bank and Display State now records the capture-index base it
  was written at.** `SOURCE_DEFS` is append-only so source indices are stable,
  but the "FG Src / BG Src / DS Src" entries `CAPTURE_SOURCES` appends *after*
  the source list are pinned to `SOURCES.length` — so adding Rutt-Etra at index
  29 would have slid them to 30/31/32 and silently re-pointed every saved
  `td.captureSource`, `td.mapSource`, `slitscan.source`, `vwarp.source` and
  `delay.source` in the old tail at the new source. Load now shifts them back
  into register; files written before the stamp are read at base 29, which is
  the only base those entries have ever had. No file on disk was affected — the
  exposure was banks live in IndexedDB.

### Known limitation
- A controller mapped to a capture selector stores a *normalised* value, which
  re-scales when the options list grows. Pre-existing, and identical for every
  source append; the base stamp does not address it.

### UI
- **Rutt-Etra's 23 controls sit in four collapsible groups** — Scan · Depth ·
  Camera · Phosphor — one panel section with four subsections, the shape the Warp
  section already uses.
- **Subsections collapse anywhere in the app** (Color/Gradient, Text, Warp, Video
  Delay, Performative Draw and the rest). They still do not detach or stick;
  main.js sweeps the two header classes separately so a subsection cannot become
  a detach target inside its own parent. Default expanded.
- Subsection headings are legible — a four-way split was reported as "the
  sections are not there" while all four headings were on screen at 9px in
  `--text-2`.
- `.param-row` uses `min-height` rather than a fixed height: `.param-btn-group`
  wraps, and against a fixed height a wrapped group silently painted over the
  rows beneath it.

### SDF (formerly "Metaballs")

*Renamed. A metaball is specifically a blobby sum-of-falloff surface — one of
eight shapes, under one of four combine modes. The name also collided with the
3D Scene tab's own, different metaball system, while the source dropdown and
the whole `sdf.*` namespace already said SDF.*

#### Fixed
- **Source routing had drifted three ways.** `_sdfSrcToLayerIdx` mapped the
  Texture/Refract source menus onto `SOURCE_DEFS` by bare number, against an
  ordering that has since changed: "Draw" fetched 3D Scene, "3D" fetched Noise,
  and **"Noise" fetched Color2** — a solid cyan, which is where the blue cast on
  a glass-styled SDF came from. Now mapped by key, so an append cannot rotate it.
- **A sphere rendered as a wide ellipse.** The ray setup had no aspect
  correction; `uv` spanned [-1,1] on both axes whatever the target's shape.
  `sdf.fov` is now the vertical field of view and `uv.x` is scaled by aspect.
- **Looking straight up or down returned a black frame.** The camera basis came
  from `lookAt` with a fixed world up, so at ±90° elevation `cross(f, up)` was
  the zero vector and `normalize()` gave NaN. Replaced with the Euler
  construction RuttEtra.js already uses for exactly this reason.
- **Refraction flattened the object.** Specular was baked into the albedo, so
  the glass mix lerped it away and "clear glass" lost every highlight. Diffuse
  and video now form the body the background replaces; specular and Fresnel are
  added on top of it.
- `sdfGen.resize()` was missing from `applyResolution()` — the only engine
  absent — so changing output resolution left the render target at its startup
  size and `uResolution` stale, which is what the screen-space refraction lookup
  is built from.
- Texture source "None" froze the last texture instead of clearing it. Both
  slots now fall back to a shared 1×1 black texture (with `needsUpdate` set —
  the originals were created at version 0 and never uploaded at all).

#### Added
- **Size** — uniform scale on every primitive. The radii were literals in the
  shader, so there was previously no way to change how big the shapes are.
- **Orbit X / Orbit Y / Distance + Move X/Y/Z**, the Rutt-Etra camera grammar.
  Move translates the field rather than the camera, which is what makes Tile
  usable: an infinite lattice you cannot travel through is wallpaper.
- **FOV**, **Glow Hue**, **Light Az / Light El** — all previously hardcoded.
  Defaults reproduce the old constants exactly (74°, hue 274°, az 27° / el 34°).

#### Changed
- **Repeat is now Tile + Tile Size.** One number used to be both spacing and
  on/off, gated at `> 0.1`: the bottom of the slider was dead, the range just
  above it was solid mush (cells narrower than a shape), and turning it on
  silently overrode Separation, which then did nothing with no indication.
- Glow defaults to 0. Panel is seven subsections — Shape · Space · Camera ·
  Material · Light · Glass · Video.
- `sdf.camX/camY/camZ` are retired. Saved projects, banks, states and the live
  overlay are migrated on load by an exact Cartesian→spherical conversion, so
  the eye lands on the identical point; verified against all 45 camera maps in
  MasterProject.imweb at zero error. Recall bounds on the retired params are
  reset rather than carried — a box in world units is not a box in
  azimuth/elevation/distance. `tests/audit-sdf-migration.mjs` guards it.

#### Shapes
- **Five appended from Rutt-Etra's parametric list** — Cylinder, Cone, Gyroid,
  Helicoid, Catenoid, bringing sdf.shape to 13. Append-only: a SELECT persists
  as an integer index. The last three are implicit *shells* rather than exact
  distance fields, so they return a bound and the march slows for them, taking
  the minimum across both shape slots so one in Shape B cannot tunnel.
- All five are sized to the family envelope (bounding radius 0.60–0.64, against
  the original eight's 0.50–0.73). They shipped at 0.64/0.71/0.75/**2.06** and
  **unbounded**, and two were wrong in kind rather than degree: a gyroid is
  triply-periodic and has no size of its own, so it ignored Size, Separation and
  Count and read as a background; a catenoid's flare is exponential, so its y
  clamp *is* its size control.
- **Shape B** and **Count** (1–8). Count rounds — a controller landing on a
  fraction spaced the instances unevenly and popped one in and out.

#### Glass and light
- **Env Mirror** — the Fresnel rim looked up in Refract Src as an
  equirectangular surround. It used to add flat white, which is why glass read
  as *glowing* rather than *reflective*: a rim that is one colour all the way
  round carries no information about the surroundings, and that information is
  what a reflection is. 0 restores the white rim.
- **Self Reflect** — one traced bounce, so the shapes appear in each other. The
  surround tap cannot do this at any setting: by construction it only shows what
  is *outside* the field. 0 by default; it is a second march plus a 6-sample
  normal per surface pixel, on a uniform branch so 0 costs nothing.
- **Aura from closest approach**, not step count. Step count also rises with
  distance travelled and field complexity, and a ray grazing the silhouette
  through empty space takes big strides and scores *low* — so the rays that
  should have glowed brightest scored lowest, and it drifted whenever Steps
  changed. **Glow Size** sets the reach in world units.
- **Glow Hue 2 / Sat / Val per stop**, with two colour pickers. Sat and Val were
  frozen at the decomposition of one hardcoded violet, so the aura could only be
  a fully saturated hue at one brightness. Params stay HSV — a hue sweep is not
  expressible as one fader over three RGB params — and the pickers are views
  onto them, so a state recall or MIDI-driven hue keeps them in sync.
- **Glow Env** tints the aura by the surround. Normalised by the brightest
  channel, so it takes hue and leaves level alone; as a raw multiply it took the
  aura to luma 0.004 over dark regions.

#### Quality
- **Detail** (internal render scale, was pinned at 0.5) and **Steps** (march
  budget, was 96, ceiling 256). Raise Steps when Warp is high: Warp shrinks
  every step, so a fixed budget reaches proportionally less far and distant
  geometry silently disappears. Measured, these buy sharpness and reach, **not**
  frame rate — the raymarcher is ~0.3 ms of an 18.8 ms frame.
- **Depth Range** for the SDF Depth source, centred on the field. Normalised
  over the whole marched distance the object occupied 6–12% of 0–1 — as few as
  15 of 255 levels — and drifted with camera distance, so a depth map driving
  Displace changed meaning whenever you dollied.

#### Compositing
- **Alpha carries coverage**, and `.depthTexture` is a second march of the same
  material with `uDepthPass` set. Depth rode in alpha for one commit, which cost
  nothing but spent the one channel a compositor needs to know where the source
  *is*. With coverage, the keyer's existing **Alpha** mode composites the SDF
  properly: the object opaque, the aura soft-edged, empty space transparent.
- **Keyer ▸ Alpha Emissive** — composites `bg*(1-a) + fg` instead of
  `mix(bg, fg, a)`. The matte form is correct for a cutout and backwards for a
  glow, which adds light rather than occluding, so the background's dark areas
  showed *through* the aura as shadows in it. Identical at alpha 1, so an opaque
  subject is unaffected; defaults off.
- `blending: THREE.NoBlending` on the raymarch material. `ShaderMaterial`
  defaults to `NormalBlending` and the target clears to `(0,0,0,0)`, so once
  alpha stopped being a constant 1.0 every hit was multiplied by its own depth
  and every miss by zero — which killed the background aura outright.
- The aura's brightness falls off **linearly**. Squared, it extinguished the
  glow exactly where the gradient's outer colour lives (at 76% of the way to
  Hue 2, luma 0.010), so the second colour of a two-colour gradient was
  unreachable by construction.
- The aura is applied to hits too, weighted by a rim term. Dropped entirely it
  left the object's own unlit edge exposed with the halo starting outside it;
  applied flat it washed across the whole surface, since `minD` is ~0 on a hit.

#### Also fixed
- `sdf.speed` is a real freeze. It was `time * speed` over a clock that never
  stopped, so 0 snapped to the pose at angle 0 rather than holding, and nudging
  it off zero teleported. Now an integrated phase.
- Refraction uses the **view-space** normal. A world-space normal in a
  screen-space lookup pinned the smear to world axes while the picture turned
  under it — invisible until there was an orbit control.
- The AO probe scales with Size. Fixed at 0.16 world units it sat outside a
  Size 0.1 shape entirely, and was 9% of the radius at Size 3.
- The luma-warp texture fetch and `calcAO` are skipped when their amounts are 0.
  `scene()` runs up to 96 times per ray, so an unconditional fetch was ~107
  dependent samples per pixel; `mix()` evaluates both arguments, so AO ran in
  full at Occlusion 0.

---

## [0.15.0] — 2026-08-02 — Spacetime & the Warp Family (Phase 25)

*Four temporal engines had grown up separately, each owning both halves of the
same idea: a history of frames, and a way to read across it. The history is VRAM
and there should be exactly one of it; a read is one fullscreen pass into a small
target and there can be several. This phase separates those halves, then gives
every engine the two things they were all missing — a source of its own, and
controls over where in time it reads. Design doc:
`docs/ImWeb-Spacetime-Blueprint.md`, corrected in place where it was wrong.*

### Added
- **A source selector on every temporal engine.** Slit Scan, Warp Tape and the
  Video Delay Line each read whatever they were hardwired to; all three now take
  any source. Warp Tape in particular was camera-only by heuristic rather than by
  design (`slitscan.source`, `vwarp.source`, `delay.source`).
- **FG Src / BG Src / DS Src on every capture selector** — "whatever that layer
  is currently showing" rather than a fixed source, so an engine follows your
  routing instead of being pinned to a decision made once. Available on
  `td.captureSource`, `td.mapSource`, `slitscan.source`, `vwarp.source` and
  `delay.source`.
- **Time Displace gains an angle and a map source** — `td.angle` (0–360°, rotates
  the delay map about the frame centre), `td.mapSource` (any source drives the
  map) and `td.mapAmount` (blends that map into the analytic shapes). Defaults
  are a bit-exact identity with the previous behaviour.
- **Warp Tape scrubbing** — `vwarp.pos` (which moment sits at which column),
  `vwarp.span` (how much of the tape covers the frame), `vwarp.anchor` and
  `vwarp.clear`. The tape stopped being a fixed mapping and became something you
  can play across.
- **Video Delay Line depth** — `delay.size` (30 / 60 / 120 / 240 / 480 frames),
  `delay.bufferResolution` decoupled from the canvas, and `delay.frames` raised
  from 30 to 480. Long echoes are now a setting rather than a rebuild.

### Changed
- **The ring is split from the tap.** Four engines each held a private history of
  the same frames. One shared history now feeds many reads — no behaviour change,
  a large VRAM change.
- **One delay map, two dialects.** `DELAY_MAP_CHUNK` holds the map function and
  its uniforms; both read shaders include it and differ only in how they sample
  (GLSL3 `texture()` vs GLSL1 `texture2D()`), so mode semantics cannot drift
  between the two paths.
- **"Warp" is now the family name**, with Time Displace and Tape under it, and
  Slit X/Y renamed to Shear X/Y. **Labels and markup only** — no parameter id,
  source index or container id changed, so saved states, Display States, `.imweb`
  projects and MIDI mappings are untouched.

### Fixed
- **`_resolveLayerTex()` handled 16 of 29 sources.** Thirteen — Color, Color2,
  BG1, BG2, Text, Sound, Delay, Scope, SlitScan, Particles, 3D Depth, SDF and
  Warp Tape — fell through to the composited output instead of the thing named in
  the dropdown. No error and no warning: the failure mode is a plausible-looking
  picture, which is why it survived so long. Now covered by
  `tests/audit-source-resolution.mjs`, which checks both resolvers.
- **Appending a source no longer breaks saved captures.** `CAPTURE_SOURCES`
  appends FG/BG/DS Src *after* the source list, so adding one source slid that
  tail up by one and every saved capture selector silently re-read as the new
  source. Files now carry the base they were written at and migrate on load.
- **Warp Tape: Buf Size finally means something.** The strip target was allocated
  at canvas width while the write head wrapped at `bufSize`, and the read used
  the target's full width — so anything under 1920 covered only part of the frame.
- **Warp Tape: the sweeping tear is the effect, not a bug.** An earlier fix
  anchored the read to the write head, which removed it; that was a misreading of
  one report as two. Anchoring is now a control (`vwarp.anchor`, default 0) and
  the sweep is back as the default.
- **Video Delay Line saturates past the history** instead of vanishing. Requesting
  a frame beyond what the ring holds returned null, so pushing the knob up dropped
  the source to black rather than giving a long echo.

### Tooling & docs
- **The Full Manual covers every source.** It described an older instrument —
  22 of 31 sources, with none of Phases 23–26 present. SDF, Rutt-Etra, Warp Tape,
  Time Displace, the three mix buses and the depth companions now have sections,
  as does warp drawing. Every parameter id cited was verified against the live
  registry.
- **`docs/LEARNED.md` entries carry an enforcement tag** — `[audit]`, `[hook]`,
  `[skill]` or `[advisory]` — so the lessons still carried only in prose are
  greppable as a risk register, and `npm test` grew from 4 invariant audits to 9.
  One of the new audits found a live hole on its first run: exported `.imstate`
  files had no gitignore protection at all.

---

## [0.14.0] — 2026-07-29 — The Movie Library

*Movies had no home. There was a list of clips inside Deck A, a second deck with
the same list and no way to see it, and a recorder confusingly named "Clip
Library". Now there is one **Movie Library** — everything you have, unlimited,
thumbnails loading as you scroll — and two decks that load from it. Design doc:
`docs/ImWeb-MovieLibrary-Blueprint.md`.*

### Added
- **Movie Library panel** (Sources ▸ Media) — every clip that exists, with
  thumbnail, duration, origin badge, a filter box, and `→A` / `→B` to load. It
  holds *descriptors*, not players, so its size is unlimited; duration and
  thumbnail are read only when a row scrolls into view.
- **Drag a Library row onto the Movie A or Movie B panel** to rack it. The whole
  panel is the target, because an empty Deck B renders no list to aim at.
- **Deck B finally has a rack UI** — it always had the 8-clip array, just nothing
  to show it. Both decks now render through one parameterised `_renderRack()`.
- **`Option+1-8`** selects on Deck B's rack, mirroring `Shift+1-8` on Deck A.
  Matched on `e.code`, since macOS Option+digit emits `¡™£¢∞§¶•`.
- **A full rack evicts its oldest clip** instead of refusing, so loading never
  interrupts a set — never the clip that is *playing*, which would drop the live
  output at the worst possible moment.
- **`✕` on a Library row** removes the catalogue entry; a racked clip keeps
  playing and nothing on disk is touched. The mirror of Clear, which unloads a
  rack without deleting entries.
- **`✕ Clear` for Deck B**, and `+ Add Clip` becomes **`+ Add Movie`** in the
  Library — adding a movie says "this exists", clearing a rack says "unload
  these".

### Fixed
- **`imweb-prep.js` now writes faststart MP4s.** Without `-movflags +faststart`
  the `moov` atom lands at the *end* of the file, so a browser cannot report a
  duration until it has read to EOF — seconds on a 237 MB All-Intra clip, or
  never under load. This is why the movie rack had always hung on its eighth
  clip. **Clips prepped earlier need a one-off lossless remux** — see the manual.
- **Only the clip being played buffers ahead.** `preload='auto'` on every racked
  clip spends the media byte budget (~837 MB here) on clips nobody is watching,
  and the clip you switch to then holds its first frame forever. Loading uses
  `preload='metadata'`; `selectClip()` promotes the incoming clip and demotes the
  outgoing one.
- **`removeClip()` kept the playhead on its own clip.** It only corrected
  `_current` when the playhead ran off the end of the array, so removing any clip
  *below* it silently switched the output to a different movie.
- **Routing a layer to a movie deck switches that deck on.** Both decks are
  forced off at launch so a project never starts blasting video, but Deck B's
  toggle is buried in its panel — selecting Movie B as a Background showed
  nothing, with no visible cause.
- **`q`/`a`/`z` cycle layer sources in the LAYERS dropdown's order** rather than
  raw index order, walking the same `SOURCE_DISPLAY_ORDER` the menus are built
  from. Presentation only — the stored value is still the true source index.
- **The clip list appears as clips load**, instead of after the whole manifest
  finishes; one stalled file no longer hides every clip behind it.
- **Percent-encoded clip names are decoded** — a file with a space showed as
  `mirror%20clip`.
- **The startup console banner reads the real version**, having announced v0.6.0
  through seven releases.

### Fixed — project import no longer destroys banks

*`importAll()` pruned every bank in IndexedDB whose index the incoming file did
not claim — no prompt, no undo — and it sat behind three call sites, including a
drag-dropped `.imx`. The local MasterProject went from six banks to two before
anyone noticed. Import is now additive; the only thing that still destroys banks
is the button whose job is destroying banks.*

- **Project import no longer deletes local banks.** The prune is gone.
  `PresetManager.importAll()` merges: banks already in the store are left alone,
  and the project's own banks are written alongside them.
- **Nor does it silently overwrite them.** Banks are keyed by `index` and
  `dbPut` overwrites by key, so deletion was only half the blast radius — an
  incoming bank at index 8 destroyed a local bank 8 just as thoroughly. A
  colliding incoming bank is now **reindexed** to the lowest free slot. The
  free-index set is seeded from IndexedDB *and* from memory, because a bank can
  exist in the store without being in `presets` (an import before `init()`, or a
  second tab).
- **`activePreset` follows the reindexing.** `ProjectFile` takes the index map
  `importAll()` returns and translates the saved id through it; without that, a
  merge that moved a bank would silently restore a different one.
- **The hidden `#bank-select` proxy tracks the bank set.** Its `<option>`
  elements were rebuilt only when the bank dropdown was opened, so any bank
  added since then had no option and the select read `""`. Extracted into
  `_syncBankSelect()` and called from `_refresh()`, which already listens for
  bank activation, saving, recall and rename.

---

### Changed
- **Detached, the Movie Library fills its window.** Its list was capped at 240px,
  so a floating panel showed ~6 rows however large you made it.
- **Destructive import is now opt-in**, via `importAll(data, { replace: true })`.
  Two callers pass it: "Restore MasterProject", which already warns that the
  action cannot be undone, and the first-ever launch — `init()` saves a blank
  `Preset(0)` before MasterProject loads, so a merge there would collide with it
  and shift every factory bank one slot. `_firstLaunch` means the store was
  empty, so the only bank replace can destroy is that empty one.
- **Loading the same project twice now duplicates its banks** rather than
  replacing them. This is the deliberate trade: duplicate banks can be deleted,
  deleted banks cannot be recovered.

---

## [0.13.0] — 2026-07-28 — Performative Warp Drawing (Phase 24)

*The displacement map had an editor but no performance. You could sculpt a warp
in a 288×200 panel, or pick one of eight procedural shapes, and that was the
instrument. Phase 24 makes the warp map something you play: draw it on the
output itself, drive it from LFO/MIDI/OSC, recall it from a controller, and
crossfade between saved maps. Design doc:
`docs/ImWeb-UI-Taxonomy-Phase24-Proposal.md`.*

### Added
- **Draw the warp on the main canvas** — Touch Mode `Warp` (index 4) claims the
  output surface, so dragging smears the displacement map under the pointer.
  Claims its own mode index for the same reason the Draw surface does: camera
  orbit and the pad gate on theirs, so a bare listener would have made every
  orbit drag also smear the map.
- **`displace.warpDrawX` / `warpDrawY`** — the same brush driven by parameters
  instead of a pointer, so an LFO pair produces an orbiting drag and MIDI can
  sculpt the map live. Direction comes from motion between frames, which is why
  a stationary pair of sliders does nothing and no on/off switch is needed.
- **`displace.warpDrawRadius`** (2–50%) and **`displace.warpDrawAmt`**
  ("Strength", 0–200%) — brush width and bite, now real parameters. Both are
  shared by all three drawing surfaces: the mini editor, the main-canvas drag
  and the WarpDrawX/Y path. The mini editor's Radius and Strength sliders are
  *views* of these params, not private variables, so a controller visibly moves
  them and dialling them changes what the main canvas draws.
- **`displace.warpSlot` (1–16) and `displace.warpPreset` (8 shapes)** — slot and
  preset recall as SELECT params with a leading "—" no-op, so LFO/MIDI/OSC can
  fire them. One recall implementation in main.js; the editor's buttons set the
  param rather than recalling directly, so button, MIDI and LFO share a path.
  Capture semantics differ on purpose: `warpPreset` is captured by Display
  States (the eight shapes live in code, so an index means the same thing
  everywhere) while `warpSlot` is not (slot *contents* live in per-origin
  localStorage, so a captured index would recall a different map elsewhere).
- **`displace.warpSlotFade`** — slot and preset recall crossfades the control
  grid over N seconds instead of snapping, on a smoothstep that eases in *and*
  out and lands on the target exactly. Interruptible: re-targeting mid-fade
  snapshots wherever it reached.
- **`displace.warpDrawFixed` / `warpDrawAngle`** — a steady wind field you can
  aim, instead of a direction that changes with the way you happen to be moving.
  Motion still decides *whether* to draw and how hard, just not which way.
- **Controller assignment on controls that are not param rows** — the mini
  editor's Radius/Strength sliders and the preset buttons take right-click or
  Ctrl+click; slot buttons take Ctrl+click only, because plain right-click
  already saves to the slot.

### Changed
- **WarpAmt ceiling raised from 100% to 200%.** The shader displaces by
  `(map − 0.5) × uStrength × 0.3` and control points clamp at ±0.49, so 100%
  capped every warp at ~15% of the frame. Raising the *param* ceiling rather
  than the shader's `0.3` keeps every saved map, preset, Display State and
  `.imweb` project rendering byte-for-byte as before.
- Warp param labels shortened (`Strength`, `Radius`, `Fixed Dir`, `Angle`,
  `Slot Fade`) — five of them overflowed the panel's label column and rendered
  as an identical `WarpDraw…`, which made the new Radius param unfindable. IDs
  are unchanged, so saved states and MIDI mappings are unaffected.

### Fixed
- **Warp drawing was mirrored vertically, twice.** `DataTexture` defaults to
  `flipY: false`, so map row 0 is the *bottom* of the screen while pointer
  coordinates are y-down. Fixing the stroke position without the drag direction
  then simply moved the mirror from where a stroke landed to which way it
  smeared — position and direction have to share one axis convention.
- **Half-texel register error in the warp map.** `_rebuild()` stored the field
  at `n/(TEX_SIZE−1)` — texel *corners* — while the shader samples texel
  *centres* at `(n+0.5)/TEX_SIZE`. The whole map was squeezed toward the centre
  by 127/128: exact in the middle, ~0.4% of the canvas off at the edges, which
  is why a brush stroke drifted the further out you drew.
- **The grid overlay drew an upside-down picture of the warp** it claims to
  show. The flip wraps `(nj + dy)`, not just `nj` — flipping the node but not
  its displacement would put the lines in the right places while bulging them
  the wrong way.
- **The mini editor barely drew.** Its mousemove passed the raw per-event delta
  as the brush *direction*, but `brush()` already scales by `strength`, so the
  movement was multiplied in twice — roughly 30× weaker than the main canvas.
  Now a unit direction with distance-proportional strength, matching
  `_warpStroke`.
- **The mini editor's mesh was 2.5× exaggerated**, drawing nodes up to 1.2
  canvas-widths from home for warps the video renders calmly, and disagreeing
  with the unscaled main-canvas overlay. Now 1:1.
- **Fast strokes on the main canvas drew nothing.** The browser batches motion
  into one `pointermove`, and a single large step trips the teleport guard —
  the faster you moved, the less happened. Now replays `getCoalescedEvents()`,
  guarding on the list being *empty* rather than absent (it exists and returns
  `[]` for untrusted events, so `?? [e]` never fired).

---

## [0.13.0] — 2026-07-28 — MixBus Rethink (Phase 23)

*The MixBus shipped in v0.12 as a crossfader hardwired to the two movie decks.
ImWeb's actual model is a source graph — `layer.fg/bg/ds` pick freely from one
shared list — so the bus was the only node in the instrument with fixed inputs.
Phase 23 makes it a real graph node, adds two more, and rebuilds the panel
taxonomy around signal flow. Blueprint: `docs/ImWeb-MixBus-Rethink-Blueprint.md`.*

### Added
- **Free source selection on every mix bus** — `mix.srcA` / `mix.srcB` (and the
  `mix2.*` / `mix3.*` mirrors) select any of the 29 sources, resolved through
  the same `_resolveSource()` the layers use. Camera against Noise, Draw against
  the SDF generator, the 3D scene displaced by the Analog TV signal — all
  reachable. The MIXBUS shader was already source-agnostic and is unchanged;
  only the binding was hardwired. Defaults (1 = Movie, 25 = Movie B) reproduce
  the old wiring exactly, so existing projects render identically.
- **Three mix buses** — sources 26/27/28 ("Mix 1/2/3"), built from one
  `MIX_BUS_PARAMS` descriptor registered for prefixes `mix` / `mix2` / `mix3`,
  the same shape as `MOVIE_DECK_PARAMS`. Bus 1 keeps the bare `mix.` prefix and
  its exact v0.12 ids and labels — renaming to `mix1.` would break every saved
  state, bank, `.imweb` file and MIDI mapping for zero gain.
- **One-frame-behind feedback** — each bus is double-buffered, writing its back
  buffer and flipping only after the draw. One rule covers every case with no
  feedback flag: a later bus reading an earlier one sees *this* frame, an
  earlier bus reading a later one sees *last* frame, and a bus reading itself
  sees *last* frame — safe because the sampled texture is physically a different
  target from the one being written. Targets allocate lazily, so a project that
  routes no bus pays no VRAM.

### Changed
- **Panel taxonomy follows signal flow** — the tab bar is now
  `Sources · Mix · Effects · Output | 3D · Analog · Draw · Project`. "Mapping"
  held 23 sections (essentially the whole instrument) and was named after one
  section inside it; 3D/Analog/Draw stay top-level because they are large
  *source editors*, not a different taxonomic kind. Renames: Movie Clips →
  Movie A, ColorSrc 1&2 → Color / Gradient, Sequences → Frame Sequences,
  Particles / GPU Engine → Particles, SDF / Metaballs → Metaballs, Camera (3D
  tab) → 3D Camera, Response Curves "Tables" → Response Curves. No parameter
  ids and no source indices changed.
- **Consumption analysis is a fixpoint** — a bus renders only when something
  reads it, and that is transitive in both directions (an earlier bus reading a
  later one is still a real consumer). A bus feeding only itself never becomes
  needed and costs nothing. The seven duplicated "is source *i* used" tests
  collapsed into one `_srcUsed(i)` covering layers, TimeDisplace capture and
  live mix inputs.
- **Initial tab activation is data-driven** — the `.panel-section` carrying
  `data-default-open` decides both which section is expanded and which tab the
  app opens on. The `active` classes remaining in `index.html` are a documented
  first-paint hint, not the source of truth.

### Fixed
- **TimeDisplace could not capture Movie B or Mix Bus** — `TD_CAPTURE_KEYS` had
  25 entries against a 27-entry source list, so those indices resolved to
  `undefined` and `tdEngine.capture()` silently no-oped. The `_gTdCap === 26`
  branch in the idle-deck upload gate was therefore dead code.
- **AI Narrator reported '?' for the newest sources** — `SOURCE_NAMES` in
  `AIFeatures.js` was a stale 25-entry hand-copy, the exact recurrence its own
  comment warned about.
- **Six hand-synced copies of the source list, three drifted** — replaced by a
  single exported origin (`SOURCE_DEFS` → `SOURCES` / `SOURCE_KEYS`). Dead,
  mis-ordered `SOURCE_ABBREV` in `UI.js` deleted.
- **Auto-expand no longer depends on header text** — `_collapseToLayers()`
  matched the literal string `"Layers"`, so moving that section (as the
  taxonomy restructure did) silently booted the app fully collapsed.

---

## [0.13.0] — 2026-07-28 — The Live GLSL Overhaul (Phases 13–20)

### Added
- **Pen-ready drawing (Pointer Events + pressure)** — the Draw preview
  canvas now uses Pointer Events: Apple Pencil / stylus pressure
  modulates brush size and opacity via two new params (`PressSize`,
  default 100%, and `PressOpacity`, default 0%; set to 0 to ignore
  pressure). Fast strokes stay smooth via coalesced events (no more
  dot quantization), palm touches are rejected while a pen is in
  contact, and the pen barrel button (or right mouse button) erases.
  Param-driven drawing (LFO/MIDI/Automation on DrawX/DrawY) is
  unchanged. DrawLayer gains a shared point-queue/`drawSegment` path
  that live input, param drawing, and future stroke playback all
  render through.
- **Draw on the output canvas** — a new "Draw" canvas interaction
  mode (Touch Mode index 3, joining Camera/Pad/Locked) routes canvas
  pointers straight to the draw layer: paint at full scale over the
  live composite with the same pressure/palm-rejection grammar as the
  panel preview. Toggle via the ⊕ Canvas button in the Draw tab, the
  `g` key, or a 3-finger tap; a crosshair cursor marks the mode, and
  leaving it restores the previous mode. Camera orbit/pan and pad
  gestures are untouched in their own modes.
- **Stroke looper** — a 4-slot looper pedal for drawing. Record
  strokes (pointer or LFO/MIDI-driven alike) into a slot, stop to
  loop them back as ghost strokes while drawing new ones live; slots
  free-run at independent lengths and speeds (10–400%), so loops
  polyrhythm against each other. Rec/Play/Clear/Speed are params
  (`Loop1Rec` … `Loop4Speed`) — assign MIDI pads for hands-on
  looping; a compact transport strip lives in the Draw tab. Brush
  size/color/opacity (and pen pressure) are baked into each recorded
  point, so playback ignores later pen changes. Combine with DrawFade
  for drawings that animate as they decay and repaint each cycle.
  Loop data saves/loads with `.imweb` project files.
- **Draw ↔ synthesis crossovers** — `StrokeEmit` toggle makes the pen
  drive the particle emitter while drawing (strokes trail particles);
  ⇢ Warp and ⇢ Key buttons in the Draw tab route the drawing into
  the existing displacement pass and external-key input (one-click
  `DisplaceSrc → Draw` setups — the pipeline already supported any
  source there, including Draw).
- **Stroke→LFO controller driver** — recorded stroke loops can now
  drive any continuous parameter as an LFO-like modulation source. Assign
  via the controller context menu: `Stroke L1 X` … `Stroke L4 Y` read the
  X or Y position from the corresponding Stroke Looper slot at an
  independent playhead with configurable rate (0.1–10×). The same slot
  can drive multiple params at different rates and axes — four draw loops
  become four freely-routable modulation lanes. Edit slot, axis, and rate
  in the controller popover (right-click the badge).
- **Video-as-ink drawing** — `InkSource` SELECT (Color / Camera / Movie /
  MovieB / Noise / Output) lets you paint with live source pixels instead
  of a solid colour. Camera and Movie stamp video frames through the
  brush shape; Noise generates random greyscale static each frame; Output
  snapshots the previous composite (any source routed through FG) — paint
  with the whole pipeline. A per-frame cache canvas avoids expensive
  per-point video decodes. Works on iPad via HTTPS.
- **GLSL preset MIDI recall (`glsl.preset`)** — the Live GLSL preset
  list (built-ins + saved user presets) is now a SELECT parameter with
  a standard controller badge next to the preset dropdown. Assign
  MIDI CC/Note, LFO, Random, Key, or OSC via right-click (ctrl+click /
  touch long-press) to recall shaders live; controller-driven recalls
  always compile, regardless of the Auto checkbox. Options stay in
  sync as user presets are saved/deleted. Excluded from Display State
  capture (the index would drift as the user preset list changes).
- **Recall range for GLSL presets (and all SELECT params)** — SELECT
  parameters now honor `ctrlMin`/`ctrlMax`, clamping the controller
  sweep to an index sub-range. The GLSL preset row gains min/max
  fields (drag or double-click to edit, same grammar as param rows;
  tooltip shows the preset name at each index) so MIDI/LFO recall can
  cycle just a chosen slice of the preset list.
- **AI shader generation (✨ Prompt AI)** — describe an effect in
  natural language and the configured AI provider (AI panel) writes
  the GLSL. The system prompt embeds the full VJ uniform contract;
  the result is compile-checked before it reaches the editor, with
  one automatic AI repair attempt on compiler errors. Generated
  shaders name their own uParam1–4 knob labels via metadata.
  Touch-friendly modal with pulsing progress and inline errors;
  no-key errors offer a 🔑 button that opens AI Settings with the
  key field focused.
- **VJ uniform contract for Live GLSL** — custom shaders now receive
  `tAudio` (256×2 FFT + waveform DataTexture), `tPrev` (previous
  output frame for feedback/trails), `uBPM`/`uBeat` (beat phase 0..1
  from the BeatDetector), and `uLevel`/`uBass`/`uMid`/`uHigh` audio
  bands. The full contract is auto-injected as a header (including
  the previously missing `uResolution`) and degrades gracefully when
  Sound is off. New built-in preset **Audio React** demonstrates
  bass zoom, beat flash, FFT bars, and trails.
- **GLSL insert routing** — new Target selector routes the custom
  shader to Master Output (default), Foreground, Background, or
  Displace Layer. FG/BG inserts run on the resolved layer source
  before color correction, so blends and the keyer see the shader
  output. `glsl.target` is a normal SELECT param — state-recallable
  and saved in `.imweb` automatically.
- **Live GLSL persistence** — editor source, auto-apply state, and
  active flag are saved in `.imweb` projects (additive `glsl` key;
  old files load unchanged) and restored on import.
- **User shader presets** — 💾 saves the current editor code as a
  named preset (localStorage, "— User —" group), 📄 clears to a
  blank boilerplate with a hidden "Custom" dropdown state, ✕ deletes
  the selected user preset and falls back to Passthrough.
- **CodeMirror 6 editor** — the Live GLSL `<textarea>` is replaced
  with a CodeMirror instance (lang-cpp grammar, custom dark highlight
  style, line numbers, proper iPad touch editing, vertical resize
  handle). Tab indents, Ctrl/Cmd+Enter applies, auto-apply fires on
  document changes.

### Fixed
- **Response tables now apply to every controller type** — MIDI CC,
  MIDI note velocity, mouse, tilt/compass, Wacom pressure, sound
  bands, gamepad, key, and fixed controllers wrote parameters through
  a path that skipped the assigned table entirely; only LFO and
  Random were shaped. Table resolution (including the "global" slot)
  now lives inside `Parameter.setNormalized`, so all write paths
  behave identically.
- **Live GLSL compile errors no longer kill the running shader** —
  last-good fallback keeps the previous shader rendering while the
  error panel reports the real GLSL info log (the old link-status
  introspection never matched in three r160, letting broken shaders
  slip through as "success").
- **AI response handling hardened end-to-end** — thinking-first
  responses from adaptive-thinking models (claude-sonnet-5, Opus
  4.7+) are parsed correctly (the text block is found, not assumed
  at position 0); fenced/unfenced/split/truncated model output is
  extracted robustly (quoted excerpts never win over the real
  shader); empty provider responses abort with a clear message
  instead of feeding the compiler a phantom "Missing main()"; the
  CRITICAL RULES system prompt forbids uniform redeclaration and
  WebGL 2.0 syntax; DEV-only `[glsl-ai]` console logging records raw
  response → extraction → compile errors for ground-truth debugging.
- **GLSL header injection is qualifier-proof** — regex probes
  (tolerating `lowp`/`mediump`/`highp` and extra whitespace, tested
  against comment-stripped source) replace the brittle substring
  checks, so pasted ShaderToy-style declarations are no longer
  double-injected.
- **MovieInput NaN crash** — seeks no longer write a non-finite
  `currentTime` (and kill the render loop) when a clip's metadata
  hasn't loaded or its source failed.
- **AI connection test names what it tested** — "✓ Connected —
  <model> @ <provider>", exposing saved-config mismatches; Anthropic
  model list updated to current IDs (claude-sonnet-5 default,
  claude-opus-4-8, claude-haiku-4-5).
- **GLSL preset-row buttons pushed off-panel** — the preset select
  now shrinks properly (`min-width:0`) so 📄/💾/✕ stay visible.

## [0.12.0] — 2026-07-10 — Dual-Deck & Touch Polish

### Fixed
- **iPad context-menu taps** — prompt-based assignments (LFO, Fixed, MIDI,
  Key, Expr) silently failed on iOS: `preventDefault()` on touchend killed
  the native click, and `window.prompt()` is only authorized by an
  untampered activation. Valid taps now let the native click through;
  direct-assign items (Sound/Gamepad/Tilt/Compass) keep a 350ms synthetic
  fallback in case the native click never arrives. 10px drag-guard retained
  so a scroll release never assigns.
- **TimeDisplace "Native" on large desktops** — Native buffer resolution is
  clamped to 1280 wide (aspect preserved): the 120-frame delay ring
  multiplies resolution by ~500 bytes/px, so unclamped 2000px+ panels
  silently failed WebGL allocation.
- **Repo hygiene** — user bank saves (`public/Projects/*.imweb` except
  MasterProject) untracked and ignored; the broad `!public/**` gitignore
  negation had let them slip into commits.

### Changed
- **Menu restructure** — tab bar is now Mapping | Movies | 3D | Analog |
  Draw | Project. Clips renamed Movies; Buffer content merged into Movies,
  Text into Draw, Tables + GLSL into Project (wrapper element ids kept so
  all existing JS keeps working).
- **Movie B status header** — now shows the active Deck B clip's thumbnail
  and name (▶/⏸ + clip count) instead of plain text.

### Added
- **Desktop state-bar ＋ tile** — quick-save state to next empty slot from
  the desktop bottom bar (same action as ⇧S / the mobile ＋ button).
- **Autoplay recovery** — one-time first-gesture hook resumes both decks if
  Chrome's engagement policy rejected play(); videos remain strictly
  muted + playsinline with caught play() rejections.
- **Deck target toggle (touch)** — "Target: A / B" segmented control in the
  Clip Library header routes tapped clips to the chosen deck, making Deck B
  loading possible on iPad without a keyboard. UI-local state (never flipped
  by state recall/morph), defaults to A each launch; ⇧-click remains a
  hardware override that always routes to Deck B.
- **Idle-deck upload gating** — a deck that provably cannot contribute to
  the frame skips its texImage2D upload (playback keeps running for cue;
  the currentTime change-detector re-uploads instantly on wake). Deck B
  gates whenever nothing routes to it (source 25, TimeDisp capture, or a
  live MixBus with xfade > 0). Deck A keeps exact v0.11 always-upload
  behavior except the one provably-hidden case: MixBus routed, Crossfade
  pinned at xfade = 1, no direct route, and no legacy reader live (seq
  capture, 3D scene, particles, analog, SDF, ClipLib REC all veto the
  gate). Single-deck performance cost returns to pre-dual-deck levels.
- **Deck B UI + clip routing** — "Movie B" and "Mix Bus" collapsible panels
  in the Clips tab (movieB.* and mix.* param rows via the standard mapping
  system). ⇧-click a Clip Library slot or a Deck A clip, or ⇧-drop a video
  file anywhere, to route it to Deck B; plain click/drop keeps loading
  Deck A as before. Deck B panel shows a live status line (▶/⏸ + active
  clip name + count).
- **MixBus A/B engine** — new `mix.*` param group (`xfade` 0–1 default 0 =
  pure Deck A, `mode` [Crossfade/Add/Multiply/Luma Mask/Displace], `dispAmt`,
  `maskLo`, `maskHi`) driving a MIXBUS shader pass that mixes the two movie
  decks into a dedicated render target ahead of layer resolution. "Mix Bus"
  appended as source index 26 — selectable as FG/BG/DS. Pass is skipped when
  neither deck is live; it reads only the deck textures, so no feedback
  hazard. No UI yet (Step 4).
- **Deck B movie engine (headless)** — second `MovieInput` instance driven by
  `movieB.*` params (registered from a shared descriptor table with Deck A so
  the two can never drift); "Movie B" appended as source index 25, selectable
  as FG/BG/DS and everywhere the shared source list is offered. No UI yet —
  dev console access via `window.__decks` (dev builds only). Build plan:
  `docs/ImWeb-DualDeck-v0.12-BuildPlan.md`.

### Fixed
- `_resolveLayerTex()` source-key list was missing `tdisp` (index 24), so
  "TimeDisp" fell through to the Output fallback in secondary lookups
  (e.g. `td.captureSource`).

---

## [0.11.0] — 2026-07-07 — Touch & Ergonomics Overhaul

A ruthless UX audit of the touch layout ("the Grill Report") followed by
systematic fixes: live-performance safety, main-thread performance,
finger-sized ergonomics, touch physics, desktop canvas parity, and
iOS-hardened precision value entry.

### Added
- **Flick momentum on param drags** — fast touch/pen drags hand residual
  velocity to a friction glide on clean pointerup; never on pointercancel
  (reverts), never on controller-owned params, and the loop yields the
  instant anything else writes the value. `e218857`
- **Touch value entry** — double-tap any continuous value field (and the
  min/max fields) for an inline type-in editor; iOS-hardened: synchronous
  focus inside the gesture, `type=text inputmode=decimal` for the numeric
  pad, explicit min/max clamping, and the ImWeb virtual keyboard now types
  directly into focused fields. `16938d8`, `dc40305`, `d53c2f6`
- **Desktop canvas parity** — 'g' cycles Camera/Pad/Locked (3-finger-tap
  equivalent; macOS eats trackpad 3-finger gestures); wheel/trackpad-pinch
  zoom eases toward `scene3d.scale` with a Wheel Zoom toggle + sensitivity
  in Global params; left-drag orbits with the same coast inertia as a touch
  flick (shared physics via GestureArbitrator), right-drag pans.
  `647db84`, `47aa1bd`, `c99cafa`
- **UI chrome toggles** — version in the logo (from package.json), ◎ OSD
  toggle ('i'), ▤ state bar toggle ('u', localStorage, auto-hidden in
  fullscreen incl. the mobile bar), signal path hidden by default with the
  ┄ button as show/hide (float/dock moved to Shift+P). `47aa1bd`, `b952999`
- **Unified long-press** — one `LONG_PRESS_MS` (400ms) constant replaces
  the fractured 220/500/600ms timings across badges, rows, and state
  tiles. `4a384a2`

### Fixed
- **Live-performance safety (Grill Report P1)** — `overscroll-behavior:
  none` lockdown + beforeunload guard against swipe-back killing the show;
  `viewport-fit=cover` + safe-area insets so the mobile state bar clears
  the iOS home indicator; pointercancel recovery reverts browser-hijacked
  drags instead of leaving corrupted values; the virtual keyboard no longer
  rests on top of the state tiles. `7469337`
- **Rotation slider stutter** — a touch on the slider had three writers
  fighting (row relative drag, native absolute slider, rAF thumb
  write-back); slider gestures are now single-writer, and `scene3d.rot.*`
  re-bases the mesh while auto-spin runs, so rotation is live during spin
  (root cause of "rotation slider dead" — MasterProject states carry
  non-zero spin). `3b2455f`, `7b10cc7`
- **Context menu scroll safety** — a tap that stops iOS momentum scroll
  can no longer trigger a controller assignment (150ms capture-phase click
  guard); menu overscroll is contained. `4a384a2`
- **Coach notification** — centered over the canvas (was on top of the
  status bar) and transient (2.5s, was 10s). `b952999`
- **Detached panels & floated signal path drag on touch** — mouse-only
  drag handlers migrated to pointer events with capture and
  `touch-action:none`. `c88b890`

### Changed
- **Coarse-pointer param rows rebuilt** — 44px min/max fields, full-height
  badge/value hit areas (no dead stripes), 22px slider lane with a 20px
  thumb on a slim visual track, touch-sized option button groups; labels
  keep room ("Rotation X" fits the 300px slide-over). Desktop rules
  untouched. `a37b0c9`, `3b2455f`, `f3e5cd8`

### Performance
- **rAF-batched param→DOM sync** — controller writes (LFO/Random/Sound at
  60Hz) no longer fan out synchronous DOM writes per change; all bindings
  flush once per frame. **Targeted MobileStatePad refresh** — persistent
  index-keyed tiles replace the full innerHTML rebuild per sequencer tick;
  hidden modal grid skipped. `e3302fc`

---

## [0.10.0] — 2026-07-07 — The Touch Instrument

ImWeb becomes a full touch instrument on the iPad: mode-based canvas
gestures, a mobile performance layout, camera over trusted HTTPS, and
the device itself as a controller.

### Added
- **Device motion controllers (Phase 6)** — Tilt X, Tilt Y (±90° → 0–1,
  flat = 0.5, screen-orientation compensated) and Compass (0–360° → 0–1,
  wraps at north) join the assignable controller list, behaving like any
  MIDI fader or LFO (slew/tables apply). iOS sensor permission is
  requested inline when a motion controller is assigned; the Global
  "Enable Motion" trigger covers preset-recall cases. The
  `deviceorientation` listener binds only while a motion mapping exists.
  Requires HTTPS (`npm run dev:https`) — sensors are dead on plain http.
  Commits `b2fd9b3`, `4bce2d0` (scrollable controller menu on small
  screens; permission outcome flashed in the OSD with sensor-event
  logging for on-device diagnosis).
- **Slot-based mirror: Mirror FG / Mirror BG (Phase 5, breaking)** — the
  three source toggles (Mirror Cam/Movie/Buffer) are replaced by two slot
  toggles that flip whatever occupies the Foreground/Background layer —
  any source, not just camera/movie/buffer. The flip is folded into the
  per-layer colorcorrect pass (`uFlipH`), so mirroring costs no extra
  render pass, cannot collide in the two-target ping-pong pool (the
  `b36851b` regression that blanked mirrored layers), and now composes
  with hue/sat/brightness instead of bypassing them. Selfie heuristic
  targets whichever slot the camera occupies. Legacy mirror params stay
  registered so old presets load, but no longer have any effect
  (discovery: the Layers "Mirror Movie" row never worked — it was a
  different param than the one the pipeline read). Commits `b36851b`,
  `bbbcc9a`.
- **Pad-mode crosshair (Phase 5)** — a thin accent crosshair over the
  canvas tracks the pad X/Y touch point (1-finger or 2-finger centroid):
  full visibility while driving, 0.25-opacity parked ghost on release,
  hidden whenever the touch mode leaves Pad by any path. Touch devices
  only. Commit `480b83d`.
- **Orbit inertia (Phase 5)** — flicking a 1-finger orbit lets the scene
  coast with friction (0.92/frame, frame-rate independent) until it stops;
  holding still before lifting doesn't coast; touching the canvas while
  coasting kills the momentum instantly (tactile clutch). Commit `d7284b1`.
- **3-finger tap mode cycle (Phase 5)** — a quick 3-finger tap on the
  canvas advances the touch mode (Camera → Pad → Locked → …) and flashes
  a large "MODE: <NAME>" OSD that fades after 800ms. Works in Locked mode
  (so it can unlock); camera values are restored on clutch engage so the
  tap is a net no-op on the image; held/moved 3-finger contact remains an
  unbound null zone. Commit `e9d91b6`.
- **Movie texture upload gating (Phase 5)** — movie textures upload to the
  GPU only when the decoded position actually moves (plus a `seeked`
  refresh for async seek completion); paused or held frames are no longer
  re-uploaded every render tick. Note: rVFC gating à la the camera fix
  does NOT work for file playback — `requestVideoFrameCallback` never
  fires for these non-DOM `<video>` elements — so `currentTime` change is
  the gate. Commit `ea35381`.
- **Mobile state pad (Phase 4)** — on ≤900px screens the 32-tile state bar
  is replaced by a single touch button showing the active state's thumbnail
  and name; tapping opens a full-screen modal with a 4-column grid of large
  pads for the current bank. Pad taps use the exact desktop code path
  (`pm.recallState`) and auto-close the modal; button and grid subscribe to
  the same PresetManager events as the desktop StateBar, so MIDI/sequencer
  recalls never leave a stale thumbnail. New `src/ui/components/
  MobileStatePad.js`; elements mount as direct `<body>` children (modal
  z-index 300). Desktop layout untouched. Commit `9b78bf8`.
- **Mobile ergonomics (Phase 4 Task 2)** — mobile media queries now also
  match large touch devices (`(max-width: 1366px) and (hover: none) and
  (pointer: coarse)`), so iPad landscape gets the mobile layout; [＋Save]
  and [○Clear] quick actions flank the mobile state button and appear in
  the modal head (Save = exact Shift+S quick-save path, extracted into a
  shared `quickSaveState()`; Clear = the desktop ○ `neutralState` event);
  virtual keyboard keys enlarged 26×30→40×44px. Commit `dd28177`.
- **Hybrid mobile state bar (Phase 4 Task 3)** — the wide Current State
  button is replaced by `[○Clear] [＋Save] [scrolling thumbnail strip]
  [⋯More]`; the strip shows every stored state as a tappable mini-tile
  (same `pm.recallState` path), active tile ringed and kept in view, new
  saves appear live; ⋯More opens the modal pad grid. Also reverts
  `resize: both`/`overflow: auto` on the virtual keyboard panel — iOS
  doesn't support `resize`, and `overflow: auto` made iOS eat key taps
  (async-scroll region pointercancel); key size increases kept.
  Commit `9e14dd2`.
- **Long-press to clear + callout suppression (Phase 4 Task 4)** —
  long-pressing a state thumbnail (strip or modal grid, 600ms / <10px
  travel) clears that slot through the identical code path as the desktop
  tile menu's Clear, with a red-ring shrink flash as feedback; movement,
  lift, or cancel aborts the timer so scrolling never deletes.
  `-webkit-touch-callout: none` (+ selection/drag lockdown) applied to the
  mobile bar and modal subtrees, killing iOS's native Save Image/Share
  menu on long-press. Desktop right-click menu unaffected.
  Commit `4975ebc`.
- **Long-press action menu** — long-press on a state thumbnail now opens
  a Duplicate / Clear menu instead of instantly deleting; Duplicate copies
  the state into the next empty slot (export/import path, " copy" name
  suffix); outside tap dismisses (capture-phase listener). Commit `a9add76`.
- **Touch double-tap on param rows** — double-tap resets a continuous
  param (same as desktop double-click); double-tap on a min/max range
  field opens the inline number editor. Touch pointers only — desktop
  dblclick behavior unchanged. Commit `cc71cdc`.
- **Canvas grab takes control from auto-spin** — while spin is active the
  rot params are ignored by SceneManager, which made 1-finger orbit
  invisible; a Camera-mode gesture start now freezes the live mesh pose
  into `scene3d.rot.*` (0–360-wrapped, no jump) and zeroes the spins.
  Commit `d439457`.
- **Opt-in HTTPS dev server** — `npm run dev:https` serves over TLS
  (basic-ssl) so iPad Safari allows camera/mic (`getUserMedia` requires a
  secure origin); plain `npm run dev` stays http to keep the Dev Capture
  catcher (:5174) reachable. Commit `3020a35`.
- **Endless 1-finger orbit** — touch orbit wraps rotation modulo 360
  instead of clamping at the rot param bounds, so a drag keeps spinning
  past full turns. Commit `613af0b`.
- **Front/back camera flip (mobile)** — new ⇄ status-bar button (mobile
  media query only) toggles `facingMode` user/environment;
  `CameraInput.switchFacing()` restarts the live stream after stopping
  all previous tracks so device hardware is cleanly released. Trusted
  mkcert dev certificate added for `dev:https` (iPad Safari has no
  self-signed bypass) — `certs/` gitignored, root CA install documented.
  Commits `fc646a5`, `eac52a3`.
- **Camera device select in Layers + selfie mirror** — the `camera.device`
  param (previously registered but orphaned) now renders next to Mirror
  Cam in the Layers section, populated from device enumeration, and is
  the single camera-restart path (the I/O dropdown drives and follows
  it); flipping to the front camera auto-sets Mirror Cam, back camera
  clears it. Rendered as a true dropdown (`select: true`) with the device
  list re-enumerated after camera permission (iOS hides front cameras
  until granted), and a label heuristic (front/facetime vs back/rear)
  drives Mirror Cam on manual device picks too. Commits `e324bf9`,
  `f03a52a`, `ce8434d`.
- **Canvas touch grammar — GestureArbitrator (Phase 3)** — new
  `src/core/GestureArbitrator.js` routes touch/pen gestures on the output
  canvas by pointer count and the new `touch.mode` SELECT param
  (Camera / Pad / Locked, global group — preset/MIDI/sequencer-capable):
  Camera = 1-finger orbit (`scene3d.rot.x/y`, 0.35°/px) + 2-finger pinch
  zoom (`scene3d.scale`); Pad = normalized canvas X/Y (finger or 2-finger
  centroid) fed into the ControllerManager mouse channel, driving every
  mouse-x/mouse-y-assigned param; Locked = touch ignored. 3+ fingers is a
  null-zone clutch: output suspends until all fingers lift — nothing is
  bound to 3+ fingers so iOS system gestures (three-finger undo/redo)
  can never corrupt state; `touch-action: none` + non-passive touchstart
  preventDefault suppress the OS recognizers. Desktop mouse grammar
  untouched (mouse pointers ignored). Replaces the always-on two-finger
  pinch block in main.js, which is now Camera-mode-gated.

- **Touch refinements (Phase 3)** — 1-finger orbit on iPad: scroll
  suppression is `touch-action: none` ONLY (stylesheet + inline in the
  arbitrator constructor); a touchmove-preventDefault approach was tried
  and reverted (`a9edf05`) because iOS WebKit stops synthesizing
  pointermove events for cancelled touches; new status-bar **Camera** toggle
  (`btn-camera-toggle`, wired to `camera.active`, mirrors the MovieOn
  pattern); fullscreen button now enters true device fullscreen
  (`requestFullscreen` + webkit fallback, `pointerup` for iOS activation)
  with a `fullscreenchange` sync so browser-initiated exits drop the
  layout class. Commit `4e7bef7`.
- **2-finger double-tap fullscreen + video touch hardening** — a 2-finger
  double-tap on the canvas (taps ≤300ms / ≤12px travel, ≤300ms apart)
  triggers the same fullscreen toggle as the status-bar button
  (GestureArbitrator `onDoubleTap2` hook); all texture video elements
  (MovieInput, CameraInput, ClipLibrary probe) carry `playsinline` +
  `webkit-playsinline` attributes and `pointer-events: none` so iOS
  media-session heuristics can't pause/play them during touch
  interaction. Commit `ed68d2f`.

### Changed
- **Phase 2 UI componentization complete** (tag `ui-componentization-done`) —
  five verbatim extractions from the UI.js / main.js monoliths, zero visual
  change; every moved function is re-imported under its original alias so all
  call sites and the main.js import block are untouched:
  - `mkSelect` → `src/ui/components/Select.js`. Commit `bb0b2c7`.
  - `openCtrlPopover` → `src/ui/components/CtrlPopover.js`. Commit `0d9af03`.
  - New `src/ui/bindings/ParamBinding.js` — `createBinding(param)` with
    immediate-fire `sync(fn)` and idempotent `dispose()`. Commit `66215f5`.
  - `buildParamRow` → `src/ui/components/ParamRow.js`; all 5 `param.onChange`
    call sites routed through `binding.sync()`. Commit `d2f1001`.
  - `initTabs` (UI.js) + `_applyLayout` (main.js) →
    `src/ui/layout/LayoutManager.js`. Commit `5076e22`.

### Fixed
- **camera.active now drives the hardware** — toggling the param (status
  bar, V key, presets, MIDI) previously changed display state only; the
  stream and camera LED kept running because start/stop lived solely in
  the I/O button's click handler. Commit `5409d01`. Also `c34bc2a`:
  camera texture no longer force-re-uploads every render frame (three's
  VideoTexture rVFC gating now applies). Note: desktop low-fps reports on
  the MacBook were ultimately macOS automatic graphics switching parking
  Chrome on the Intel iGPU — disable switching (Battery → Options) for
  performance sessions; not a code issue.
- **iPad boot crash: mediaDevices in insecure contexts** — `navigator.
  mediaDevices` is undefined on iOS Safari over http:// (LAN dev server),
  so the I/O section's `enumerateDevices()` property access threw a
  TypeError seconds after first paint (the call sits late in main()'s
  async boot flow — no polling loop involved). Both main.js call sites now
  optional-chain the full expression; all other mediaDevices callers were
  already try/catch-wrapped. Camera/audio remain unavailable over http on
  iOS (WebKit policy) — the app now degrades gracefully instead of dying.
  Commit `5bbc934`.
- **Param-row listener leak on search rebuild** — `row._psUnsub` released only
  the `updateDisplay` subscription; the range-field, button-group/dropdown, and
  slider subscriptions leaked on every param-search rerender. `_psUnsub` now
  disposes the row's full ParamBinding (all subscriptions), with no change to
  the consumer in main.js. Commit `d2f1001`.

- **Mobile slide-over panel unclickable / grayed out** — `#panel-overlay`
  (z 199) painted on top of `#control-panel` (z 200), so panel taps hit the
  overlay's tap-to-close handler and dismissed the menu. Root cause: `#app`
  was `position: fixed`; Chromium promotes fixed elements to composited
  layers, forcing a stacking context that trapped the panel's z-index below
  the body-level overlay. Fix: `#app` is now `position: absolute` — pixel-
  identical since body never scrolls, but the panel's z-index resolves in
  the root stacking context again. Pre-existing bug (present at `bdbe955`),
  diagnosed via DevTools + headless hit-testing.

- **Status bar buttons clipped on narrow windows** — `#status-bar` was a
  fixed-height flex row without wrap; buttons overflowed off the right edge.
  Now `flex-wrap: wrap` with `min-height` and a 4px row gap; `applyLayout()`
  syncs `--status-h` to the measured bar height on init/resize so `#app` and
  the slide-over panel start below the wrapped bar (with anti-ratchet reset
  and a fullscreen zero-height guard). Pre-existing (present at `bdbe955`).
  Commit `ae1e661`.

## [0.9.0] — 2026-06-15 — The Noise Family

### Added
- feat(shaders): uSwirl added to PsrdWarp — gradient vs curl warp blend;
  mix(gsum, vec2(-gsum.y, gsum.x), uSwirl) in octave loop
- feat(shaders): uRidge added to PsrdWarp — abs() accumulation blend;
  orthogonal to uSwirl
- feat(ui): Swirl and Ridge sliders wired into noise panel fractalSection
- **PsrdWarp gradient domain warp as uType 40** — added `psrdnoise_grad()` helper returning a `PsrdResult` struct for WebGL ES 1.00 compatibility, mapped `PsrdWarp` at parameter index 40, and wired it under the `Periodic` noise family in `UI.js`. Commit `09fb511`.
- **psrdnoise2 support as uType 39 (Phase 2)** — implemented Stefan Gustavson's 2D periodic simplex noise (`psrdnoise2`) as noise type 39 under a new `Periodic` noise family. Commit `9fcde26`.
- **Wired psrdnoise2 parameters** — registered `noise.period.x`, `noise.period.y`, and `noise.alpha` in `ParameterSystem.js`, wired them in the Pipeline rendering path, and integrated them into the Noise panel in `UI.js`. Commit `6d40b20`.
- **Noise panel family→type selector, Phase 1** — added `noise.family`
  with Gradient, Fractal, Cellular, Warp, Pattern, and Analog families; rebuilt
  the Noise panel as `buildNoisePanel()` with a family row, type grid, shared
  params, and a Fractal-only section.

### Changed
- **Noise UI wiring simplified** — `main.js` now calls exported
  `buildNoisePanel()` and passes `p.family` into `generateNoise`; legacy
  `_syncNoiseParamVisibility()` and `_patchNoiseTypeOptgroups()` code was
  removed. Commit `d2b7fe2`.

### Fixed
- **HyperCube wireframe framerate** — wireframe was dropping from 60 fps
  to 30–40 fps while Points mode held 60 fps. Root cause: `_updateBuffers()`
  unconditionally uploaded full MAX_DIM-sized GPU buffers (~1.1 MB each for
  `aEndA`/`aEndB`) every frame and drew all 24,576 edges regardless of active
  dimension. For a 4D cube only 32 edges are active. Fix: `_computeLastActiveEdge()`
  scans the edge list once per dimension change and stores the buffer index of
  the last active edge; per-frame `setDrawRange` and `addUpdateRange` are scoped
  to that ceiling, cutting GPU upload from ~2.2 MB to ~14 KB and draw calls from
  147,456 to ~1,000 triangles for 4D. Commits 30530de, 853ab66.
- `_resetAllParams` (↺ button, Shift+Esc): suspend `global.morphspeed`
  during `ps.getAll()` reset cascade to prevent interpolated transitions
  when MORPH is active. Commit 0bfdfe9.
- `neutralState` listener (○ button, Shift+0): same morph suspension fix
  applied — was the actual button causing the reported "shifting loop"
  on reset. Commit 83118ba.
- fix(scene3d): white default material when no texture assigned
  (emissive floor 0.35, preserves directional lighting and shadows)
- fix(scene3d): _noiseUsed flag includes scene3d.mat.texsrc=Noise
- fix(scene3d): auto-seamless noise period matched to uScale
- fix(scene3d): triplanar sampling eliminates UV seam — vObjPos + USE_OBJ_NOISE
- fix(scene3d): T-Displace uses noise texture when texsrc=Noise
- fix(scene3d): T-Displace triplanar sampling matches visual texture
- fix(scene3d): material.color always 0xffffff; MatHue/MatSat route to
  emissive tinting only; stale hue fallback 240 fixed to 0
- **PsrdWarp mod() wrapping removed** — eliminated manual `mod()` on
  `warped` coordinates in uType 40 branch; `psrdnoise` handles periodic
  lattice boundaries internally and requires continuous input coordinates.
  Commit 1b2ed0a.
- **PsrdWarp/Psrd2D asymmetric period response fixed** — introduced
  `periodicP = p.xy + vec2(floor(uScale * 0.5) + 1.0)` in both uType 39
  and uType 40 so all canvas coordinates are positive, eliminating the
  left-side/lower-side-only effect when period sliders change.
  Commits 3d5f6da, a56cdb7.
- **Noise animation stutter from wall-clock time** — replaced
  `time: lastTime / 1000` with a capped-dt `noiseTime` accumulator;
  frame hitches no longer cause large shader time jumps. Commit 386b7fb.
- **Speed slider phase jump** — added `uPhase` uniform driven by
  `noisePhase += speed * dt` accumulated in JS before render-gate guards;
  shader now uses `t = uPhase + uSeed`, eliminating phase discontinuity
  when Speed is changed mid-session.
- **noisePhase render-gate bypass** — moved `noisePhase` accumulator
  before `_captureMode` / `shouldRender` early returns so phase advances
  every RAF tick regardless of frame skipping.
- **Alpha cycling in non-periodic mode** — `alphaPhase` mod() bounding
  now only applies when period > 0; period = 0 (organic mode) uses
  unbounded `alpha = time` as in the original Gustavson reference,
  restoring continuously evolving non-repeating animation.
- **Period step reverted to 1** — `step: 2` even-integer enforcement on
  `noise.period.x` and `noise.period.y` was based on an incorrect lattice
  alignment diagnosis and unnecessarily excluded odd values; reverted
  to `step: 1`.
- **Pipeline._noiseTime initialized** — added `this._noiseTime = 0` in
  Pipeline constructor to prevent NaN accumulation affecting film grain,
  interlace, and custom shader time uniforms.
- **psrdnoise GLSL ES compatibility** — rewrote the `psrdnoise` implementation in `src/shaders/index.js` to remove the `out vec2 gradient` parameter and replaced the `any(greaterThan(period, vec2(0.0)))` check with a float step comparison to ensure compatibility with WebGL 1 / GLSL ES 1.00.
- **psrdnoise animation flow** — changed animation drive from `uAlpha` to `t + uAlpha` in `src/shaders/index.js` so that the noise pattern animates/flows naturally according to the main Speed slider.
- **Chrome 148 ANGLE/Metal regression diagnosed** — vertex shader rendering 
  broken on macOS Chrome 148 for Hypercube wireframe edges (LineSegments) and 
  Harabara GLB model (SkinnedMesh). Root cause: Chrome 148 ANGLE/Metal backend 
  regression. Confirmed across multiple GPU types (Intel UHD 630, AMD RX 590). 
  Safari and Firefox unaffected. Chromium bug filed May 16 2026.
- **Workaround:** launch Chrome with --use-angle=gl flag
- **aTB attribute** replaces gl_VertexID in HypercubeObject edge shader
- **highp sampler2D** precision declared on vertex-stage samplers in 
  SceneManager displacement shader injection
- **textureLod** replaces texture() in vertex shader displacement and warp paths
- **SkinnedMesh → plain Mesh** conversion in loadGLTF() to eliminate 
  USE_SKINNING / texelFetch bone texture in vertex stage
- **Noise scale from center** — fixed scale calculation in `NOISE_BFG` 
  (`vUv * uScale` → `(vUv - 0.5) * uScale + 0.5`) in `src/shaders/index.js` to keep scaling centered
- **Chrome 148 ANGLE/Metal regression — resolved upstream (2026-06-10)**:
  Google fixed the Chromium bug filed above. Hypercube wireframe edges and
  the Harabara GLB model now render correctly on Chrome with the default
  Metal backend; the `--use-angle=gl` workaround is no longer required.
- **Noise: Sharpen relocated into Noise panel** — `noise.sharpen` is now a
  per-noise-texture unsharp-mask pass (dedicated `_noiseSharpTarget`,
  2px kernel radius, up to 8x amount) instead of a global Effects pass.
  Commits `f2cecb4`, `fff4bfa`.
- **Noise: Value/Gradient speed-pulsing fixed** — `vNoise` blends a second
  sample at a half-cell time offset so the quintic ease curve's
  zero-derivative point on one phase is covered by the other's peak,
  removing the periodic "speed up/slow down" breathing. Isolated to
  Gradient/Value (uType==1). Commit `c079d4b`.

### Added

- **OpenRouter AI provider** — added as a fifth provider (chat completions +
  model list), giving access to many vendors' models through a single API
  key. Commit `1ee3b17`.
- **In-app Markdown docs viewer** — new `#docs-viewer` modal renders Quick
  Reference / Full Manual from the Settings panel without leaving the app
  (lazy-loads `marked`, ~35KB); "Quick Reference" / "Full Manual" links open
  this modal instead of downloading the raw `.md`. Added a "Keyboard
  Shortcuts" link that opens the existing `#kb-help` overlay. Commit
  `6794b23`.
- **Param search overlay filter chips** — All / Active / LFO / MIDI / Sound /
  Mouse / Other / **Modified** chips filter the 385 params by controller type
  or by whether the value differs from its default, composing with text
  search. Panel enlarged (560px, 60vh results), result cap raised 20 → 60.
  Commits `2eb4e02` and this release's "Modified" chip.
- **AI Settings: live model lists + persistent connection status** — "⟳
  Refresh models" fetches each provider's live model list (Anthropic, Gemini,
  OpenAI, Ollama); "✕ Clear key" per provider; connection status now shows the
  last test result with a relative timestamp ("✓ Connected (5m ago)") that
  survives panel rebuilds and reloads. Commit `f9a6860`.
- **AI Performance settings** — Narrator/Coach poll intervals (5–60s / 15–120s)
  and Narrator description length (Short/Medium/Long) are now configurable in
  AI Settings. Commit `85a9d27`.
- **SDF Generator** now raymarches at half resolution and bilinear-upscales on
  composite — the 96-step raymarch + 6-sample normals + AO was too expensive
  per-pixel at full canvas resolution.

### Changed

- **Narrator/Coach defaults** — Narrator default interval raised from 2.5s to
  10s (was issuing ~24 calls/min, burning API cost in minutes); Coach default
  45s. Commit `85a9d27`.
- **Search Parameters results** now reuse `buildParamRow` for inline
  drag/toggle/select/dblclick-reset editing directly in the results list, with
  a ⌖ button to scroll-to/highlight the live row. Commit `b024db6`.
- **MasterProject factory default** updated to 8 banks (was 5), `activePreset`
  reset to 0.

### Fixed

- **Narrator source-name mapping** — `SOURCE_NAMES` now mirrors
  `ParameterSystem.js` exactly (25 sources including 3D Depth/SDF/VWarp/
  Analog/TimeDisp), fixing misreported active sources (e.g. an active Noise
  source reported as "3D"); added `describeSourceDetail()` so the Narrator
  describes the active noise type / 3D geometry / SDF shape / analog source /
  sequence detail. Commit `1ee3b17`.
- **AI Coach empty-response / error handling** — shows a visible hint when a
  model resolves successfully with an empty string (e.g. a "thinking" model
  consumes its budget on reasoning), and surfaces errors (rate limit, bad key,
  etc.) instead of silently fading the placeholder; `.ai-coach-notif` now wraps
  and centers longer text. Commits `a1412b5`, `85a9d27`.
- **Shift+P no longer also toggles AI Coach** — Narrator/Coach `n`/`p` keydown
  handler restricted to plain keys (no modifiers), since Shift+P is also bound
  to the Signal Path panel toggle; documented previously-missing shortcuts
  (q/a/z, d, n/p, Shift+P, Shift+V) in `#kb-help` and updated button tooltips.
  Commit `7ced27b`.
- **Active Controller assignments panel position** — was anchored off-screen
  above its toolbar button; now positions below the button, clamped to the
  viewport. Commit `b024db6`.
- **þ/Þ as alternate Search Parameters shortcut** — `/` didn't fire on
  Icelandic keyboards (Shift+7=/ intercepted by the clip-select shortcut).
  Commit `b024db6`.
- **Assign-controller context menu z-index** — raised above the param search
  overlay (`.context-menu` was below `#param-search`, opening the menu behind
  the overlay). Commit `9950db0`.
- **Stills Buffer slot count docs corrected** — 1–64 via a configurable 8×8
  grid (default 4×4=16), not 4–32 as previously documented. Commit `003240c`.

## [0.8.9] — 2026-05-12 — Banks That Remember

### Fixed

- **Active bank lookup** now uses bank `.index` field, not array position
- **3D model (Harabara-optimized.glb)** now loads correctly from MasterProject on first launch
- **Model URL persisted in state mediaRefs** — survives bank switches and state recalls
- **blend.active and feedback.active** now gate their pipeline passes correctly
- **feedback.active registration** — was not registered as a parameter; added to ParameterSystem
- **Bundled Models button** click handler used wrong SceneManager reference

### Changed

- **feedback.mode** option 0 renamed Copy → Off
- **BG blend mode** labelled "Self-process mode" to clarify asymmetry with FG blend
- **Splash screen** shows MasterProject load status on first launch only
- **Bundled Models section** added to 3D tab for URL-based public asset loading

## [0.8.8] — 2026-05-06 — Second Screen & Save Repairs

### Fixed

- **Splash version missing** — `__APP_VERSION__` now injected via Vite `define`; value written into `#onboarding-version` span on load (98fecac)
- **3D models lost on save/load** — `currentModelUrl` persisted as `modelAsset` in `.imweb` and `.imbank` project files; restored on import via `SceneManager` (1175e44)
- **Second screen → black output** — DPR change handled with `matchMedia` listener re-registration; added `webglcontextlost` / `webglcontextrestored` handlers to recover gracefully from GPU context loss (45fbaa04)
- **MasterProject not auto-pushed** — `npm run push-master` script added; optional post-commit hook available via `npm run install-hooks`; workflow documented in CLAUDE.md (726e0c0)

## [0.8.7] — 2026-04-29 — Per-Layer Blend & Feedback

### Changed

**Per-layer blend architecture refactor**
- FG.blend now composites FG over BG (was self-blend — blending a texture against itself), using the full 22-mode TRANSFERMODE shader
- FG.blendAmount slider (0–1) controls blend opacity; defaults to 1.0 for backward compatibility
- BG.blend remains a self-process tone treatment (Screen/Multiply/etc.)
- Removed `layer.ds.blend` — DS is a displacement source, not a visual layer

**Feedback loop improvements**
- `output.transfer` renamed to `feedback.mode` — drives blend mode for the temporal feedback loop (22 modes: Add, Difference, Multiply, etc.) instead of simple `mix()`
- Feedback loop now uses TRANSFERMODE shader; blend mode + blend.amount enable creative feedback trails (Add-feedback, Difference-feedback)

**uBlendAmount uniform**
- Added `uBlendAmount` (0–1) to TRANSFERMODE shader; defaults to 1.0 in material constructor so all existing call sites preserve current behavior

### Fixed

**WebGL feedback loop (GL_INVALID_OPERATION)**
- Guard moved into `_pass()` itself — checks every texture uniform against the render target texture before rendering, substituting fallback if they collide
- Covers all call sites (feedback, FG-on-BG, displacement, keyer, chromakey, warp, all effects) regardless of upstream pass count
- Rate-limited console warning fires up to 10 times for regression detection

**Migration**
- `output.transfer` → `feedback.mode` in `importState()` for backward-compatible preset/project loading
- DemoPresets and ImXImporter updated

### Added

**Hypercube Face Masks**
- Luminance-based alpha masking on face quads — route any pipeline source (Camera, Movie, Screen, Draw, Buffer, Noise) as a mask; bright areas reveal the face, dark areas cut it
- Mask invert toggle and Mask level gain (0–4×) for fine control
- Mask texture goes through the same isolated copy-blit path as the face texture — no WebGL feedback loop

**Hypercube Face & Instancer Material Controls**
- Blend mode dropdown per face layer: Normal / Additive / Multiply / Subtract
- Hue and Saturation controls for face tint (white by default = no tint)
- Texture source dropdown for both Faces and Instancer — route Camera / Movie / Screen / Draw / Buffer / Noise directly onto face quads or instancer geometry

**Hypercube Instancer**
- InstancedMesh at each hypercube vertex position; 13 geometry types via GeometryFactory (Sphere, Torus, Cube, Plane, Cylinder, Capsule, TorusKnot, Cone, Dodecahedron, Icosahedron, Octahedron, Tetrahedron, Ring)
- Scale, opacity, and texture source controls; all parameters MIDI/LFO-assignable
- Render mode `none` hides wireframe and points for instancer-only view
- SceneManager adopts instancer mesh — unified material pipeline; receives lights and material params from the existing Material panel

### Fixed
- Faces invisible in 3D Scene (visible only in 3D Depth): missing `instanceMatrix` application in ShaderMaterial vertex shader
- `depthTest: true` caused faces to occlude/be occluded by 3D geometry — set to `false` (faces are transparent overlays)
- Black plane visible in scene when renderMode=`none`: `_updateVisibility()` now explicitly hides faces and instancer mesh
- State save/restore: all hypercube parameters now correctly save and restore including instancer, faces, blend, hue, tex source
- Hypercube UI selects showing defaults after state recall: deferred panel rebuild via `_hcPanelRebuild` callback
- WebGL feedback loop when pipeline output routed to face/mask texture: isolated copy-blit render target

---

## [0.8.5] — 2026-04-16 — Analog TV & CRT (Phase 1)

### Added
- **Analog TV & CRT Simulation (Phase 1)** — Dedicated 720x480 internal render target for stable performance; includes 4:3 cropping and base signal color grading (hue, saturation, brightness, contrast); routed as a standard Layer Source.
- HypercubeInstancer — InstancedMesh at hypercube vertex positions, 13 geometry types, scale, opacity controls
- Instancer texture — pipeline output wired to instancer material each frame
- Render mode `none` — hides wireframe and points for instancer-only view
- SceneManager adopts HypercubeInstancer mesh — unified material pipeline

### Fixed
- Unbind blend uPrev before copyToPrev — eliminates WebGL feedback loop
- zeroMatrix was identity — caused ghost planes at origin
- hFaces.update moved after projection — was reading stale projBuf
- Use emissiveMap on instancer — texture now renders without scene light dependency
- setVisible() now updates `_visible` flag — was only setting mesh.visible
- Removed per-frame setInstancerTexture() call from main.js — SceneManager now owns instancer texture via _adoptMesh
- Emissive forced white when texture active on adopted mesh
- Feedback loop guard bypassed for adopted instancer mesh

---

## [0.8.4] — 2026-04-16 — Hypercube Faces

### Added
- **Hypercube pipeline texture on faces (Session 2)** — `HypercubeFaces.js` now uses `ShaderMaterial` with `uFaceTexture` to sample the real-time pipeline texture onto hypercube faces; added `hypercube.faces.active` and `hypercube.faces.opacity` parameters with UI controls; corrected all hypercube parameter registrations in `main.js` to use the valid single-object `ps.register({})` form, fixing a critical bug where parameters were stored under `undefined`.

### Fixed
- fix(scene3d): null face texture before render pass to break WebGL feedback loop (97e88e8 — actually committed earlier)
- fix(scene3d): null mesh material.map before render pass to break pipeline feedback loop (97e88e8)

### Known Issues
- WebGL feedback loop (GL_INVALID_OPERATION) fires on startup in SDF/Metaballs pipeline. Source not yet identified — SceneManager.js confirmed not involved. Investigation deferred to next session.

---

## [0.8.3] — 2026-04-16 — Hypercube 2-Cell Faces

### Added
- **Hypercube 2-cell face rendering (Session 1)** — Added `generate2CellFaces(dim)` to `HypercubeGeometry.js` returning corners and axes for all $C(dim,2) \cdot 2^{dim-2}$ faces; introduced `HypercubeFaces.js` using `InstancedMesh` of `PlaneGeometry` with zero-allocation optimizations; wired into `HypercubeObject.js` for real-time centroid/normal/size computation; 4D hypercube now correctly renders 24 rotating faces.

---

## [0.8.2] — 2026-04-16 — Screen-Space Edge Width

### Added
- **Real screen-space hypercube edge width** — Replaced `LineSegments` with quad `Mesh` (2 triangles per edge) for true variable-width lines (0.5–8.0 px); implemented per-edge quad buffers (`_quadEndABuf`, `_quadEndBBuf`, etc.) with zero per-frame allocation; vertex shader performs screen-space extrusion perpendicular to edge direction; added `uResolution` uniform sync and `DoubleSide` rendering.

---

## [0.8.1] — 2026-04-16 — Hypercube Edge Width

### Added
- **Hypercube edge width shader (Session 1)** — Replaced `LineBasicMaterial` with `ShaderMaterial` on hypercube edges; `uEdgeWidth` uniform wired through `_lineMat` and updated per-frame; added `setEdgeWidth()` public setter (0.5–8.0 clamp); `hypercube.edgeWidth` parameter registered and UI slider added.

---

## [0.8.0] — 2026-04-16 — The Hypercube Engine

### Added
- **N-D Hypercube engine (4D–12D)** — 60fps performance at 12D; vertex/edge generation, Givens projection, morph state machine with 5 easing functions; permanent Float32/Float64 buffers with zero per-frame allocation; `_colorsDirty` GPU gate; `MAX_DIM` draw range; circular points shader; vertex pub/sub
- **Hypercube UI** — dimension pills, collapsible rotation tiers, deferred DOM rebuild on morph

### Fixed
- Color offset and morph doubling issues
- JS heap leaks and redundant GPU uploads
- Missing edges and morph freeze bugs

---

## Unversioned — Noise System Overhaul (D1)

*Shipped somewhere in the 0.8.x–0.9.0 window; never attached to a release.*

### Added
- feat(scene3d): HypercubeInstancer — InstancedMesh at hypercube vertex positions, geo types sphere/box/cone/torus/octahedron, scale, opacity controls
- feat(scene3d): Instancer texture — pipeline output wired to instancer material each frame
- feat(scene3d): render mode 'none' — hides wireframe and points for instancer-only view
- feat(scene3d): SceneManager adopts HypercubeInstancer mesh — unified material pipeline; instancer now receives texture, lights, and material params from existing Material panel without separate wiring

### Fixed
- fix(pipeline): unbind blend uPrev before copyToPrev — eliminates WebGL feedback loop
- fix(scene3d): zeroMatrix was identity — caused ghost planes at origin
- fix(scene3d): hFaces.update moved after projection — was reading stale projBuf
- fix(scene3d): use emissiveMap on instancer — texture now renders without scene light dependency
- fix(scene3d): setVisible() now updates _visible flag — was only setting mesh.visible
- fix(scene3d): removed per-frame setInstancerTexture() call from main.js — SceneManager now owns instancer texture via _adoptMesh
- fix(scene3d): emissive forced white when texture active on adopted mesh
- fix(scene3d): feedback loop guard bypassed for adopted instancer mesh

## [0.6.1] — 2026-04-14 — Banks & States

### Added
- **Program > Bank > State Hierarchy:** Completely overhauled the UI and mental model to standard performance software hierarchy. "Presets" are now "Banks", and "Display States" are now "States".
- **Factory Banks JSON:** Engine now fetches default setups from `public/factory-banks.json` instead of relying on hardcoded JavaScript arrays, making them human-readable and easily editable.
- **Auto-Thumbnailing:** Right-clicking a bottom menu dot to save a State now automatically captures the canvas and attaches a thumbnail to the State in the sidebar.
- **Sidebar State Management:** The sidebar now lists all 64 States in the active Bank. Users can click a State name to rename it, or click the `▶` button to load it directly from the list.
- **Bank Selector Dropdown:** The bottom right corner now features a sleek, dark-themed `<select>` dropdown for instantly switching between Banks.
- **AI State Generator Polish:** Renamed from "AI Preset Generator", moved into the Project tab, and added a quick-access `⚙ API Settings` button.

### Changed
- **UI Tab Renamed:** The "Presets" tab is now the "Program" tab.
- **Section Reorganization:** Side panel sections are logically ordered top-to-bottom: `PROGRAM`, `BANKS`, `STATES`, `STATE STEP SEQUENCER`.
- **Randomize Button:** Moved from the Banks section to the States section (as randomizing generates a new State, not a Bank).

### Added
- 38 noise types (up from 8) across 6 categories in NOISE_BFG shader
- Classic: White Noise, Film Grain, Gaussian, TV Static, Scan Lines, Salt-and-Pepper
- Structured: Voronoi F1, Manhattan, Chebyshev, Caustics, Flow Noise, Worley Veins
- Geometric: Truchet, Hex Grid, Gabor, Blue Noise, Poisson Disc
- Signal & Video: Speckle, RGB Shift, Interlace, VCR Noise, Speckle Colour, Pixel Sort
- Fractal & Fluid: fBm, Turbulence, Billowed, Domain Warp 2, Velocity Field, Advection, Marble
- New GLSL helpers: voronoi() with metric selector, h2() vec2 hash, turbulence(), billowed()
- noise.color promoted from TOGGLE to SELECT (Off / Tri-channel / Color Mix)
- Color1/Color2 pickers wired to uColor==2 mix(color1, color2, noiseVal) in shader
- Noise panel separated from Color panel into own "Noise" section

### Fixed
- smoothstep(0.4, 0.15, x) edge-order undefined behaviour — replaced with safe equivalent
- h1(vec2) type errors — all calls wrapped to vec3 for GLSL ES compliance
- floor(hex + 0.5) used instead of round() for WebGL 1 / GLSL ES 2.00 compatibility

---

## [0.7.1] — 2026-04-11 — The Timewarp Buffer

### Added
- **SequenceBuffer timewarp mode** — slit-scan temporal buffer, absorbs VasulkaWarp concept. New params: `seq${n}.mode` (Loop/TimeWarp), `tw.axis`, `tw.flip`, `tw.speed`, `tw.mix`, `tw.offset`, `tw.warp`
- **Temporal density control** — `tw.speed` governs columns per frame: speed=1 → 1 col/frame (~21 s range at 60 fps); speed=3600 → 1 col/second (~21 hr range)
- **Strip RT persistence via IndexedDB** — timewarp strip saves automatically on project save, restores on project load; slit-scan state survives page reloads across sessions
- **VasulkaWarp deprecated** — kept in codebase for compatibility, removed from UI and signal path

---

## [0.7.0] — 2026-04-10 — Text, Materials & the Vasulka Warp

### Added
- **Text animation system** — `text.rate` + `text.autoplay` auto-advance clock (LFO/MIDI/sound-assignable); `text.animMode` (Bounce/Wave/Fade/Typewriter), `text.animSpeed`, `text.animAmt`; `text.contentIdx` indexes multi-line textarea content, MIDI/LFO-driveable
- **Text typography params** — `text.letterspacing`, `text.rotation`, `text.shadowBlur/X/Y`, `text.bgOpacity`, `text.outlineHue/Sat` (independent outline color)
- **3D material types** — `scene3d.mat.type` SELECT: Standard / Toon (3-step gradient) / Normal / Matcap / Lambert / Phong; live switch without losing values
- **3D rim / Fresnel** — `scene3d.mat.rim` (0–1), `scene3d.mat.rimHue` (0–360°); injected into `onBeforeCompile` fragment shader
- **3D material extras** — UV animation (`uvSpeedX/Y`), independent emissive color (`emissiveHue/Sat`), `envIntensity`
- **Vasulka Warp (temporal slit-scan)** — `VasulkaWarp.js`: `DataArrayTexture` ring buffer (30–90 frames, 480p or 960p); each column samples a different moment in time with bilinear blending; params: `vwarp.active`, `strength`, `axis` (H/V), `flip`, `mix`, `depth`, `quality`; routable as source 22 "VWarp"; GLSL3 shader (`sampler2DArray`, `glslVersion: THREE.GLSL3`)
- **Vasulka UV warp** — dual-oscillator scan-line UV distortion effect in pipeline FX chain (`vasulka.*` params)
- **Particle improvements** — FG/BG/DS mask sources (indices 6/7/8); emitter shapes (Box/Ring/LineH/LineV/Point); `scaleby` (Uniform/By-Life/By-Speed); 2 attractor/repulsor nodes with strength and position
- **Responsive layout** — CSS media query breakpoints for 4K (≥2560px), tablet (≤1200px), slide-over panel (≤900px), full-width (≤600px); `@media (pointer: coarse)` 44px touch targets; `overscroll-behavior` + `touch-action` on panels and param rows
- **iPad touch input** — all param row drags use Pointer Events + `setPointerCapture` (replaces mouse events); long-press (500ms, ≤8px movement) opens context menu with haptic; thin 3px range slider under every CONTINUOUS param row for finger adjustment; `touch-action: manipulation` eliminates 300ms tap delay
- **Controller badge popover (all types)** — `_openCtrlPopover` expanded: `midi-cc` (CC#, Chan drag), `midi-note` (Note#, Chan), `key` (click-to-capture), `expr` (live text input); Slew + Table rows now shown for all controller types; tap (touch) or ctrl+click (desktop) opens popover; badge label refreshes immediately via `param.notify()` after assignment
- **LFO popover improvements** — beat-sync LFOs show "Beat ÷N" label instead of "Freq (Hz)"; `lfo-rampdown` (LFO↘) and `lfo-sh` (S+H) added to badge label map
- **Temporal Smear demo preset** (preset 5) — two-state preset: builds VWarp history then switches to temporal slit-scan output

### Fixed
- Keyer breaking on Layer Color changes — `keyer.rawkey` toggle makes keyer use pre-color-correction FG for luma computation
- `_rebuildMaterial` missing `oldMat.dispose()` — GPU resources leaked on every 3D material type switch (fixed)
- GLSL `setCustomShader` false 1281/1282 errors — drain stale error queue before compile; check program link status via `getProgramParameter/getProgramInfoLog`
- VasulkaWarp GLSL3 syntax errors — fixed WARP_FRAG/VERT to use `in/out`, `fragColor`, `texture()`; added `glslVersion: THREE.GLSL3`; `_texInited` properly initialized; added VWarp to `Pipeline._resolveSource`

---

## [0.6.0] — 2026-04-05 — The Movie Rack

### Added
- **Auto-load clips from `_imweb_ready/`** — on startup ImWeb reads `_imweb_ready/manifest.json` and loads all listed clips automatically; `imweb-prep.js` writes/updates the manifest after each conversion run
- **Movie On/Off button** in status bar replaces FIT/FAST/MED/MAX/LOW resolution buttons; shows "Movie On" / "Movie Off"; always starts off regardless of saved preset state
- **MuteMovie parameter** — toggle audio output per movie session; defaults on (muted); turn off to hear clip audio; state applied to all loaded clips
- **Audio in prepped clips** — `imweb-prep.js` now keeps audio track (AAC 192k), re-encoded for browser compatibility; `0:a?` map so audio-less clips still process cleanly
- **q / a / z keyboard shortcuts** — cycle Foreground / Background / DisplaceSrc through all 22 source inputs
- **Settings panel** (was "AI Settings") — renamed ⚙ button; panel now has three sections: AI Provider, Documentation (Quick Reference + Full Manual links), Video Prep (imweb-prep.js command + spec)
- **Video prep guide** in Clips tab — inline hint with format and prep command
- **Improved clip load error message** — explains codec failure and points to `imweb-prep.js`
- **Reef GLSL preset** — ray-marched crystalline structure; float equality bug fixed (range checks replace `w == 1.0` / `w == 9.0`)
- **Tunnel GLSL preset upgraded** — wormhole with Speed, Dir X, Zoom (1–8×), Width parameters; texture visible inside tube

### Fixed
- GLSL shaders with non-ASCII characters in comments (`×`, `–`, `π`) caused WebGL error 1282 on Apple Silicon — replaced with ASCII equivalents
- Movie `video.play()` on startup blocked by browser autoplay policy — movie now starts off; user activates via Movie Off/On button
- Preset restore setting `movie.active = 1` caused button to show "Movie On" on load — explicitly reset to 0 after `presetMgr.init()`

### Planned (Phase 6)
- GLSL editor: resolve remaining WebGL 1281/1282 errors on preset apply
- Mobile-friendly UI — touch targets, responsive layout, mobile gesture support
- Multi-quad projection mapping
- Multi-cam workflow

---

## [0.5.1] — 2026-04-05 — Touch Projection Mapping

### Added
- **Touch-optimised projection mapping** — 64px handles (up from 40px, meets Apple HIG minimum); `<meta viewport user-scalable=no>`; `touch-action:manipulation` on body prevents iOS scroll bounce; handles always visible when projmap active (no hover dependency)
- **Tappable toolbar on output window** — ⊞ Grid and ⛶ Full buttons replace keyboard-only G key and double-click for iPad/phone use
- **Auto-hide handles and toolbar** — fade out after 3 seconds of inactivity; any touch/pointer resets timer; clean projected image during performance; compositor-only opacity transition (zero GPU cost)

---

## [0.5.0] — 2026-04-05 — The SDF Generator

### Added
- **SDF Generator Phase 3** — camera navigation (camX/Y/Z, lookAt matrix), KIFS fractal folding (kifsIter 0–5, kifsAngle), op mode (Soft Union / Soft Cut / Morph), video luma displacement (lumaWarp, lumaThresh), animation speed, triplanar video texturing (texBlend), AO + step-count glow, HSV colour (hue/sat/val), glass refraction + Fresnel, dedicated texture routing (texSrc / refractSrc decoupled from pipeline FG/BG layers)
- **Factory demo presets** — 5 camera-free presets seeded on first launch: SDF Metaballs, Noise Feedback, 3D Orbit, KIFS Fractal, Cloner Wave; each sets layer sources and key effect params for immediate exploration
- **Non-realtime frame capture** — 📷 button in status bar pauses the RAF loop; Step Frame exports `imweb-capture-NNNN.png` at fixed dt; Auto-Run steps N frames sequentially with browser-flush delay between downloads
- **Projection mapping improvements** — calibration grid (G key in output window) draws a 10×10 perspective-correct grid on the projected surface; click a corner handle then use arrow keys to nudge 1px (Shift = 10px); hint bar shows shortcuts
- **GLSL editor reliability** — `applyGLSL()` now auto-injects all standard pipeline uniform declarations (`uTexture`, `uTime`, `uParam1–4`, `vUv`) when absent, so built-in presets compile without error 1282

### Fixed
- Division-by-zero NaN crash in Tunnel GLSL preset — `length(uv)` clamped with `max(..., 0.0001)` to prevent Infinity → NaN → Metal INVALID_OPERATION on Apple Silicon

---

## [0.4.2] — 2026-04-04 — Cloner & SDF Beginnings

### Added
- **3D Cloner / MoGraph** — InstancedMesh clone mode for any 3D geometry; count, spread, wave animation, WaveShape (Sine/Square/Triangle/Sawtooth), WaveAmp, WaveFreq, Twist, Scatter, CloneScale, ScaleStep (progressive taper on positions + wave height); all MIDI/LFO-assignable
- **Blob/Morph vertex displacement** — `onBeforeCompile` shader injection onto `MeshStandardMaterial`; 3D value-noise displacement along surface normals; `USE_INSTANCING` guard offsets noise lookup per clone so each instance morphs independently; BlobAmount, BlobScale, BlobSpeed params
- **SDF Generator Phase 1** — standalone GPU raymarching engine (`SDFGenerator.js`) rendering two orbiting metaballs into a `WebGLRenderTarget`; routable as pipeline source index 21 (SDF) to FG/BG/Displacement layers; params: SDFActive, SDFBlend, SDFDist
- **SDF Generator Phase 2** — upgraded GLSL with: SDFShape selector (Sphere / Box / Torus), Infinite domain repetition (SDFRepeat — tiles scene in all directions), Surface displacement (SDFWarp — sin-product warp with conservative step scaling to compensate Lipschitz inflation); orbit radius auto-scales within repetition cells

---

## [0.4.1] — 2026-04-03 — Movie Transport

### Added
- **Movie reverse playback** — negative `MovieSpeed` now steps frames backward manually (browser rejects negative `playbackRate`)
- **MovieEnd parameter** — clip end-point moved from `MovieLoop` to new `MovieEnd %` param (0–100%)
- **MovieLoop modes** — `MovieLoop` is now a SELECT: Off / Forward / Backward / Ping-pong
- **MoviePos always scrubs** — position scrub no longer requires a controller assigned; responds to any drag/set of the param
- **Clip right-click menu** — right-clicking a clip card now shows "Assign MIDI controller" and "Remove clip" instead of instant delete

### Fixed
- `movieInput.texture` undefined — corrected to `movieInput.currentTexture` in render loop

---

## [0.4.0] — 2026-03-20 — 3D Depth as a Source

### Fixed (2026-03-30)
- **Duplicate material params** — removed double-append to #material-params in UI.js; bulk sections loop is now the single source of truth
- **3D light parameters expanded** — added Ambient, Point Int., Light X, Light Y, Light Z params; all MIDI/LFO-assignable; wired to AmbientLight, PointLight, and DirectionalLight.position in SceneManager
- **MeshoptDecoder** — GLB files compressed with Meshopt now load correctly

### Added
- **MeshoptDecoder support** — GLB files compressed with Meshopt now load correctly (setMeshoptDecoder wired in SceneManager.js)
- **3D depth pass → DisplaceSrc** — dual mode: Distance (grayscale depth map) and Normals (surface orientation as RGB); auto-activates when 3D Depth routed to any layer
- **WarpMap on 3D UV coordinates** — hand-drawn warp displacement applied to mesh UV skin
- **Live video texture on 3D mesh** — Camera / Movie / Screen / Draw / Buffer / Noise routable as mesh texture across all sub-meshes
- **Robust GLB/GLTF import** — Draco compression support via DRACOLoader; material propagation across sub-meshes
- **High-resolution Tables** — upgraded from 256 to 16,384 points; linear interpolation for smooth response curves
- **Zero-latency second monitor** — replaced cross-window polling with ImageBitmap + postMessage transfer
- **Ghost mode optimisation** — main canvas uses visibility:hidden (not opacity) when outputting to second monitor; saves GPU compositor cycles
- **rand1 / rand2 / rand3** — three independent global noise oscillators added to ControllerManager
- **WarpMap slots** — expanded from 4 to 16 storable slots
- **Resolution buttons renamed** — FAST (540p) / MED (720p) / MAX (1080p) / LOW (half) for clearer performance context
- **AI provider system** — switchable Anthropic / Gemini / OpenAI / Ollama; key management UI; Narrator (N) and Coach (P) features

### Fixed
- 3D models invisible after WarpMap update — added fallback textures and safety guards for UV-less geometry
- Switching from imported models to primitives crashed — safe disposal checks in _replaceMesh
- 3D Depth UI not updating — use ps.set() instead of direct property write for scene3d.depth.active
- Second screen slowdown in Chrome — switched to postMessage frame transfer
- ResizeObserver guard issue in ghost mode resolved

---

## [0.3.0] — 2026-03-19 — Sequencers & Second Monitor

### Added
- **Sequencer buffers** — 3 independent sequence recorders; variable frame count (4–480 frames), per-seq source selector, VRAM estimate hint
- **Sequence source UI** — dedicated compact button rows (Out / Cam / Mov / FG / BG / Buf / Draw) replacing the generic SELECT param that opened a controller menu
- **Second monitor output** — `⊡` button opens a popup that mirrors the output canvas with letterbox scaling; auto-fits any monitor resolution
- **Ghost mode** — `◫` dims the main output canvas (opacity 0.18) when second screen is active; no layout change, purely visual
- **Movie clip thumbnails** — Clips tab shows card layout with 160×90 JPEG thumbnail (seeks to 10% of duration to avoid black frame), clip name, duration, remove button
- **Signal path float/dock** — `┄` toggle in status bar moves the signal path display to a floating overlay or back into the panel
- **LUT node in signal path** — 3D LUT (.cube) colour grading visible in signal path display
- **Status bar resolution buttons** — Fit / 540 / 720 / 1080 / ½ buttons in status bar replace the non-functional canvas overlay; clears CSS overrides for fixed resolutions
- **Startup defaults** — camera auto-starts, all three layers set to Camera source, all panel sections collapsed except Layers
- **Cmd+S quick-save** — saves current parameter state to the active preset slot
- **3D scene auto-spin** — `spin.x/y/z` parameters for continuous model rotation; speed and axis controllable
- **Audio VU meter** — real-time level meter in status bar derived from audio analyser
- **BPM-synced movie clips** — lock clip playback position to beat phase; configurable beat length (1/2/4/8/16 beats)
- **Step sequencer for presets** — automate preset recall in rhythmic steps; configurable pattern and BPM
- **Parameter lock** — lock any parameter against accidental changes from controllers
- **3D LUT colour grading** — load `.cube` LUT files; applied as post-process pass
- **GLSL param uniform binding** — expose up to 4 custom uniforms (uParam1–uParam4) to the live GLSL editor
- **Audio beat detection** — auto-BPM from onset detection; drives LFO retrigger and BPM sync
- **GPU particle system** — procedural particle field as pipeline source (index 16)
- **Built-in GLSL shader presets** — 10 example shaders selectable from the GLSL editor tab
- **Quad mirror and levels correction** — added to effects chain
- **Vectorscope input** — Lissajous / waveform / FFT visualiser as pipeline source
- **LFO visualiser** — waveform preview in the controller context menu
- **Film grain, scanlines, feedback rotate/zoom** — new effect parameters
- **Video delay line and pixel sort** — new effect passes
- **MIDI clock sync** — playback and BPM locked to incoming MIDI clock
- **Kaleidoscope, bloom, vignette, chroma key, frame blend, per-layer HSB** — all added as effect parameters
- **Parameter slew/smoothing** — right-click → Set Slew → enter time in seconds
- **Ctrl+click to type exact value** — on any parameter knob/slider
- **Automation recorder** — record parameter movements with loop playback
- **Preset morph animation** — smooth crossfade between two preset states over configurable time
- **FFT audio analysis** — sound-bass / sound-mid / sound-high controller types
- **Parameter search overlay** — press `/` to search all parameters by name
- **Drag-and-drop file loading** — drop video or image files directly onto the app
- **Keyboard help overlay** — press `?` for shortcut reference
- **MIDI output feedback** — send CC values back to motorized faders
- **MIDI channel filter** — assign CC/Note on specific channels only
- **MIDI PC → preset recall** — program change messages recall presets by number

### Fixed
- ResizeObserver now guarded: does not fire `renderer.setSize` when ghost mode is active (was incorrectly resizing second monitor popup)
- `applyResolution` clears `style.width/height` for fixed resolutions to prevent Three.js canvas being stretched back to container width
- Seq source right-click no longer opens controller assignment menu (replaced with dedicated buttons)
- Section header text matching uses first text node to avoid including button text in comparison

---

## [0.2.0] — 2026-03-18 — Camera, Movies & Buffers

### Added
- **Movie clip playback** — load video files; speed, position scrub, loop range, mirror; up to 8 clips; Shift+1–8 to select
- **Stills buffer** — capture up to 16 frames; FrameSelect 1/2/3 to composite
- **Slit scan buffer** — rolling scan effect as pipeline source
- **Text layer** — live text with font, size, colour, position, scroll scripting
- **WebRTC camera input** with auto-start and device selection
- **Preset system** — save/load/morph between parameter states; 128 Display States per preset; IndexedDB persistence
- **WebM recording** — record output to WebM video file
- **Fullscreen output** — double-click canvas or Cmd+F
- **Draw layer** — freehand canvas drawing as pipeline source
- **External MIDI input** — MIDI CC and Note as parameter controllers
- **Output resolution selector** — Display / 720p / 1080p / 540p / Quarter

---

## [0.1.0] — 2026-03-18 — Initial Build

### Added
- **Core compositing pipeline** — Three.js WebGL render targets; foreground, background, and displace-source layers
- **Full parameter system** — reactive parameters with `onChange`, grouped by namespace
- **Controller mapping** — Mouse X/Y, MIDI CC, LFO ×4, Sound level, Random, Fixed value, Key
- **Luminance keyer** — KeyLevelWhite, KeyLevelBlack, KeySoftness
- **Displacement** — amount, angle, offset, RotateGrey
- **Blend** — frame persistence / motion blur
- **Feedback** — HorOffset, VerOffset, Scale
- **TransferMode** — Copy, XOR, OR, AND
- **ColorShift, Interlace, Fade, Mirror**
- **Color source** — HSV solid colour generator
- **Noise source** — pixel noise generator
- **3D scene as pipeline source** — all geometry types, transforms, material, camera; GLTF/GLB/OBJ/STL import
- **Signal path display** — live visual of the FG/BG/DS routing and effect chain
- **Dark performance UI** — collapsible panel sections, tabbed inputs, parameter rows with knobs/sliders

[0.3.0]: https://github.com/haraldurkarlsson/ImWeb/compare/v0.2.0...v0.3.0
[0.2.0]: https://github.com/haraldurkarlsson/ImWeb/compare/v0.1.0...v0.2.0
[0.1.0]: https://github.com/haraldurkarlsson/ImWeb/releases/tag/v0.1.0

[0.9.0]: https://github.com/haraldurkarlsson/ImWeb/compare/v0.8.9...v0.9.0
[0.8.9]: https://github.com/haraldurkarlsson/ImWeb/compare/v0.8.8...v0.8.9
[0.8.8]: https://github.com/haraldurkarlsson/ImWeb/compare/v0.8.7...v0.8.8
[0.4.2]: https://github.com/haraldurkarlsson/ImWeb/compare/v0.4.1...v0.4.2
[0.4.1]: https://github.com/haraldurkarlsson/ImWeb/compare/v0.4.0...v0.4.1
[0.4.0]: https://github.com/haraldurkarlsson/ImWeb/compare/v0.3.0...v0.4.0
