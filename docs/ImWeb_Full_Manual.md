# ImWeb — Full Operation Manual

> **Version:** 0.29.0, plus the additions listed under *Unreleased* in the changelog
> **Platform:** Browser (Chrome 113+ recommended)
> **Original concept:** Image/ine — Tom Demeyer, STEIM Amsterdam 1997/2008
> **ImWeb:** H. Karlsson

---

## Table of Contents

1. [Overview](#1-overview)
2. [Getting Started](#2-getting-started)
3. [Interface Layout](#3-interface-layout)
4. [Input Sources](#4-input-sources)
5. [Signal Path & Effects](#5-signal-path--effects)
6. [Controller Mapping System](#6-controller-mapping-system)
7. [Project / Bank / State](#7-project--bank--state)
8. [Output & Recording](#8-output--recording)
9. [Advanced Features](#9-advanced-features)
10. [Keyboard Shortcuts Reference](#10-keyboard-shortcuts-reference)
11. [File Formats](#11-file-formats)
12. [Performance & Troubleshooting](#12-performance--troubleshooting)
13. [Touch & Mobile Performance](#13-touch--mobile-performance)

---

## 1. Overview

ImWeb is a real-time browser-based video synthesis instrument. It composites multiple video sources through a signal chain of effects and renders to a WebGL canvas. Every visual parameter is mappable to a controller — MIDI, LFO, audio, mouse, keyboard, gamepad, or mathematical expression.

The signal chain flows: **Input Sources → Compositing → Keyer → Displacement → Effects → Output**.

All parameters are stored in a unified reactive system. Changes propagate immediately through the rendering pipeline without any compile or reload step.

---

## 2. Getting Started

### Running the app

```bash
npm install
npm run dev     # dev server at localhost:5173
npm run build   # production build
```

Open Chrome at `localhost:5173`. On first load:

- Camera is activated automatically
- FG and BG layers both show camera
- DS (displacement source) is the camera too
- All effect sections are collapsed
- BPM is set to 120

The first time the app opens it shows the welcome screen:

![The welcome screen, with its three ways in](img/welcome-screen.png)

- **Explore the Looks** — closes the screen. Each thumbnail along the bottom
  is a complete patch; click one, or press `0`–`9`.
- **Learn step by step** — opens the guided tour, which points at each control
  while you try it.
- **Just start** — closes the screen.

The **?** button at the top right brings the welcome screen back. It also holds
the guided tour, the keyboard shortcut list and the manuals:

![The ? menu: Welcome screen, Guided Tour, Keyboard Shortcuts, Quick Start, Try This First, Quick Reference, Full Manual, About ImWeb](img/help-menu.png)

The guided tour has four tracks. **Tutorials** is the one for making pictures:
each tutorial builds one thing in about five moves, grouped under **Start**,
**Feedback**, **Audio**, **3D** and **Time**. A tutorial's **Load starting
point** button resets the instrument (it asks first) and switches to a bank
named *Tutorials*, so `Shift+S` never fills your own banks with practice states.

### First steps

1. The output canvas fills the centre of the screen
2. Open the **Mix** tab to see layer routing and the main compositing parameters
3. Right-click any parameter row to assign a controller
4. Press `?` for the keyboard shortcut overlay
5. Press `Cmd+K` (Ctrl+K), or `/` on a US keyboard, to search for any parameter by name
6. Press `Shift+G` for the guided tour

---

## 3. Interface Layout

![The ImWeb window with its six areas numbered](img/interface-overview.jpg)

| | Area | What it is |
|---|------|------------|
| **1** | Status bar | Frame rate, current Bank and State, tempo, MIDI / OSC / gamepad indicators |
| **2** | Toolbar buttons | Reset, Movie and Camera on/off, second screen, fullscreen, record, AI, **?** |
| **3** | Output | The picture. Double-click for fullscreen |
| **4** | Tabs | Sources · Mix · Effects · Output · Audio · Project, in the order the signal flows |
| **5** | Control panel | The sections and parameter rows of the open tab |
| **6** | State bar | 32 saved States as thumbnails, plus Bank and project buttons |

### Status Bar (top)

| Element | Function |
|---------|----------|
| App name | "ImWeb" — click for version info |
| FPS / CPU / VRAM | Live performance monitor |
| Bank indicator | Current Bank number |
| State indicator | Current State |
| BPM display | Current tempo; click = tap tempo, right-click = toggle MIDI clock sync |
| MIDI dot | Flashes on incoming CC/Note |
| OSC dot | WebSocket OSC bridge status |
| SOLO pill | Yellow, and only shown while **Solo** (`S`) is on. Solo bypasses every effect, so effect controls seem dead while it is lit. Click the pill to turn Solo off |
| VU meter | Audio level bars (bass / mid / high / overall) |

### Status Bar Buttons (right side)

| Button | Key | Function |
|--------|-----|----------|
| ↺ | Shift+Esc | Reset all parameters to defaults — the panic button |
| ⊟ / ⊞ | — | Collapse / expand all sections |
| ┄ | — | Show / hide the signal path display (hidden by default; `Shift+P` floats it) |
| ⇌ | — | Active controller assignments (the X-Map overview) |
| ◎ | I | Parameter OSD on/off |
| ▤ | U | State bar show/hide |
| Movie | M | Movie playback on/off (Deck A) |
| Camera | V | Camera on/off |
| ⇄ | — | Flip camera (front / back) |
| ⊡ | — | Send output to a second monitor / new window |
| ⬡ | — | Projection mapping — drag corner handles to reshape the output |
| ◫ | — | Ghost mode — shrink main output to a thumbnail |
| ⌨ | — | Keyboard lock — block letter/number shortcuts so typing in fields works |
| ◧ | Shift+V | Toggle output spy (small preview) |
| ⛶ | F | Fullscreen (or double-click the canvas) |
| ⏺ | — | Start/stop WebM recording |
| 📷 | — | Frame capture — pause render and export PNG frames |
| 𝔸 | N | AI Narrator |
| ⬡ | P | AI Coach (30s suggestions) |
| ⚙ | — | AI API key settings |

> ⬡ appears twice — projection mapping sits in the left cluster of the toolbar,
> the AI Coach in the group at the far right beside 𝔸 and ⚙.

Output resolution is no longer a row of toolbar buttons. It is the **Display**
selector in **Output ▸ Display & Record** (the `output.resolution` parameter) —
see §8.

### Tabs

Tabs follow the signal's own order — where a picture comes from, how pictures are
combined, what is done to them, where they go — with the large source editors
alongside.

| Tab | Contents |
|-----|----------|
| **Sources** | **Live In** (I/O, Camera, Sound), **Media** (Movie Library, Movie A, Movie B, Clip Library, Stills Buffer, BG1/BG2), **Generators** (Color / Gradient, Noise, Particles, SDF, Rutt-Etra, Text, 3D Scene, Analog TV, Draw, Shader Code), and **From the Signal** (Time Displace, Volume, Tape, Slit Scan, Video Delay, Motion Extraction, Frame Sequences, Vectorscope) |
| **Mix** | Layers, Layer Color, Mix 1 / Mix 2 / Mix 3, Keyer, Displacement, Displacement Map Editor |
| **Effects** | Blend & Feedback, the post-FX chain and its ordering, LUT / Colour Grade, Shader Code (GLSL) |
| **Output** | Display & Record (display and record resolution, UI size, second-display window and its rate), Projection Mapping, Global / BPM / Morph |
| **Audio** | Tape and start-up switches (pinned), Engine, Partitions, Recording Zone, Playback Zone, Spectral Writer, Stretch, Corpus, Grain Player, Voice — see §9 *Audio* |
| **Project** | Project save/load, AI, Banks, States, State Step Sequencer, Response Curves (tables) |

![The Sources tab with every section closed: Live In, Media, Generators, From the Signal](img/sources-tab.png)

*The Sources tab with every section closed. Click a section name to open it.*

There are **six** tabs. The first four follow the video signal; **Audio** is a
top-level tab of its own because it is a large editor for a different kind of
material, not a stage in the video chain.

**Workspaces.** Phase 24 retired the separate 3D, Analog and Draw tabs. The large
editors — **3D Scene**, **Analog TV**, **Draw** (which also holds **Growth**) and
**Shader Code (GLSL)** — are opened with the **⤢ Open workspace** button on their
row in **Sources** (Shader Code also from **Effects**). The workspace appears as
an extra tab at the end of the tab bar with a **✕** that closes it and returns
you to the tab you came from. Their panels are unchanged — only the way you
reach them moved.

Any panel can be **detached** into a floating, resizable window with the ⊞ button
in its section header — useful for the Movie Library, which then shows as many rows
as the window is tall.

### Bottom Bar

The bottom bar runs across the full width of the app:

![The state bar with its parts numbered](img/state-bar.jpg)

| | Part | What it does |
|---|------|--------------|
| **1** | ○ Neutral | Resets all parameter values, keeps controller assignments |
| **2** | State grid | 32 tiles; click a saved one to recall it |
| **3** | **+** | Saves the current State to the next empty slot (`Shift+S`) |
| **4** | Morph | State morph time — drag to change; 0 = instant |
| **5** | 📂 💾 | Open a project file (`Cmd+O`) / save the project with all its Banks (`Cmd+S`) |
| **6** | Bank menu | Current Bank name; click to switch, create or import a Bank |

**State grid** — 32 thumbnail tiles arranged in two rows of 16. Tiles show auto-captured thumbnails for saved states and appear dark for empty slots.

| Action | Result |
|--------|--------|
| Left-click a saved tile | Recall that state |
| Left-click an empty tile | Nothing — save with `Shift+S` or right-click → Save here |
| Right-click any tile | Context menu: Save here / Import .imstate / Export .imstate / Clear |
| ○ (leftmost tile) | Neutral State (also `Cmd+Shift+0`) — resets all parameter values without touching controller assignments |

**Bank dropdown** (bottom-right) — shows the current Bank name followed by ▼. Clicking it opens a menu:
- Bank list — click any Bank to switch to it
- **+ New Bank** — create a new empty Bank
- **⬆ Import Bank…** — load a `.imbank` file as a new Bank
- **⊞ Open Banks window** — detaches the Banks panel as a floating window

---

### Signal Path Display

**Hidden by default** — the ┄ toolbar button shows/hides the docked band
(the canvas reclaims the space while hidden); `Shift+P` floats it as a
draggable window. When visible it shows the live routing: **FG → BG → DS → TransferMode → Displacement → WarpMap → Keyer → Blend → ColorShift → FX Chain → LUT → Interlace → Fade → Output**. Effects in the FX chain can be dragged to reorder.

![The signal path band: Camera / Camera → keyer → displace → Camera → blend → out](img/signal-path.png)

### Parameter Rows

![One parameter row, Blend Amt, with its parts numbered](img/param-row.png)

| | Part | What it does |
|---|------|--------------|
| **1** | Name | Right-click it to give the parameter a controller |
| **2** | Controller badge | `—` when nothing is assigned; otherwise the controller type (LFO, MIDI, RND…). Right-click the badge to edit its settings |
| **3** | Range minimum | The lowest value a controller can reach. Drag up/down, or double-click to type |
| **4** | Range maximum | The highest value a controller can reach |
| **5** | Slider | Drag to change the value |
| **6** | Value | Drag sideways to change it, `Cmd`-click to type a number, double-click to reset |

Menu rows (a source, a blend mode) have a drop-down in place of the slider, and
toggles have a single dot at the right edge.

Right-click a parameter's name to open the controller menu — MIDI, LFO, sound,
random, gamepad and the rest are described in §6:

![The controller menu opened on Blend Amt](img/controller-menu.jpg)

#### Explain this

The first item in that menu, **Explain this**, opens a small window that says in
plain language what the control does: what it changes in the picture or the
sound, an example with real values, what to expect, and what it does not
affect. Underneath is the control's current value and its default. Drag the
window by its title bar; `Esc` or × closes it.

- **Written explanations** cover every control in the Audio tab and the core
  video controls (the three layer sources, Blend Amount, the Keyer thresholds
  and softness, Feedback zoom / rotate / decay, Displace, Hue 1). They work
  offline.
- **Every other control** gets an explanation written by the AI provider you
  have set up (⚙ in the top bar). It is built only from what ImWeb knows about
  the control — its range, default, panel and what this manual says about it —
  and is always marked **AI-generated — may be wrong**. Each answer is kept, so
  opening the same control again costs nothing; **Ask again** writes a fresh
  one. It is one answer, not a conversation.
- **With no provider set up**, the window shows the control's range and says
  there is no written explanation yet. Nothing is sent anywhere.

Setup controls that take no controller (Monitoring) have a menu with only
**Explain this** in it.

---

## 4. Input Sources

### 4.1 Camera

Live WebRTC camera input.

**Activation:** Toggle with `V` or the camera toggle in the Layers section.
**Auto-start:** Camera activates on app load by default.

| Parameter | Type | Range | Description |
|-----------|------|-------|-------------|
| `camera.active` | TOGGLE | — | On/off |
| `camera.device` | SELECT | auto | Choose camera device |

The device list is enumerated at startup. Resolution requests 1280×720 ideal, adapts to device capabilities.

---

### 4.2 Movie Library & Decks

Movies live in one place — the **Movie Library** — and play on one of **two decks**,
Movie A and Movie B. Keeping those separate is the whole design:

| | Movie Library | Deck rack (A / B) |
|---|---|---|
| Holds | every movie that exists | the handful loaded and ready |
| Size | **no limit** | 8 slots per deck |
| Cost | a name, a duration, a thumbnail | a decoded video, buffered |
| Answers | "what have I got?" | "what can I cut to right now?" |

A library entry is only a *description* of a movie. It becomes playable when you
load it into a deck's rack — that is the moment a video is decoded. Two decks
playing the same file need independent playheads, so each rack slot holds its own
video, which is why a rack is small and the Library is not.

#### Getting movies into the Library

- **`+ Add Movie`** (top of the Movie Library panel) — pick one or more files.
  They join the Library but are **not** racked; load them to a deck when you want them.
- **Drop a file on the canvas** — joins the Library *and* racks it on Deck A.
  Hold `Shift` while dropping to rack it on Deck B instead.
- Anything in `_imweb_ready/` is added automatically at startup (see *Video prep* below).

Rows show a thumbnail, duration and origin. Duration and thumbnail are read only
when a row scrolls into view, so a Library of a hundred movies still starts instantly.
Use the **filter box** to narrow a long list.

#### Loading a movie onto a deck

- **Drag a Library row onto the Movie A or Movie B panel** — the panel highlights as you hover.
- Or click the row's **`→A`** / **`→B`** button.
- `Shift`-click a Deck A rack entry to copy it to Deck B.

**When a rack is full, the oldest clip is evicted** to make room, so loading never
interrupts a set. The clip currently *playing* is never evicted — if it happens to
be the oldest, the next oldest goes instead.

#### Selecting a clip on a deck

| Keys | Deck |
|------|------|
| `Shift+1` … `Shift+8` | Movie **A** rack, slots 1–8 |
| `Option+1` … `Option+8` | Movie **B** rack, slots 1–8 |

Each rack row shows its own key badge (`⇧3`, `⌥2`) so the mapping is visible.
Clicking a rack row selects it too.

#### Removing things

- **`✕ Clear`** in a deck panel empties *that deck's* rack. It unloads only — the
  Library keeps every entry, so anything cleared can be racked again.
- **`✕`** on a Library row removes the *entry*. Nothing on disk is touched, and a
  clip already racked keeps playing. Startup entries return on the next reload.

#### Both decks start switched off

A project never begins blasting video: `movie.active` and `movieB.active` are both
forced off at launch regardless of what a saved state says. **Routing a layer to
Movie A or Movie B switches that deck on for you**, so selecting Movie B as a
Background just works. Deck A also has the **Movie On/Off** button in the status bar.

#### Parameters

Deck B mirrors every parameter below under the `movieB.` prefix
(`movieB.speed`, `movieB.loop`, …).

| Parameter | Range | Description |
|-----------|-------|-------------|
| `movie.active` | TOGGLE | Enable playback |
| `movie.speed` | −5 – 5 | Playback speed; negative = reverse (manual frame stepping); 0 = pause |
| `movie.pos` | 0–100% | Frame scrub — a fraction *of* the Start–End window. Moving a mark does not disturb a playing head unless the trim passes it, in which case the head steps back inside; assign LFO/MIDI to scan through frames (overrides MovieSpeed when a controller is active) |
| `movie.start` | 0–100% | Loop range start |
| `movie.end` | 0–100% | Loop range end |
| `movie.len` | 0–100% | **MovieLen.** Two-way view of (End − Start): dial it to set the window's length directly, anchored on MovieStart; it re-reads whenever either mark moves |
| `movie.posslide` | TOGGLE | **SlideRange.** Off (default): MoviePos is a fraction *within* the Start–End window. On: MoviePos is the window's *position*, and Start/End slide with it keeping their length |
| `movie.loop` | SELECT | Off / Loop / Ping-pong — Loop wraps in whichever direction MovieSpeed points |
| `movie.clipfade` | 0–5 s | **ClipFade.** Seconds to dissolve when the deck's clip selection changes. 0 = hard cut (default). The outgoing clip keeps playing through the dissolve |
| `movie.mirror` | TOGGLE | Horizontal flip |
| `movie.bpmsync` | TOGGLE | Lock playback to global BPM |
| `movie.bpmbeats` | SELECT | ½ / 1 / 2 / 4 / 8 / 16 beats per loop |
| `movie.cueSlot` | SELECT 1–8 | Selected cue slot; setting it recalls that cue. Uncaptured by Display States on purpose (see below) |
| `movie.cueStore` | TRIGGER | Store current Start/End/Pos into the selected cue slot |

### SlideRange — dragging the loop through the clip

By default **MoviePos is a fraction of the Start–End window**: 0 % sits on
MovieStart, 100 % on MovieEnd. Narrow the window and Pos scrubs inside it.

Turn **SlideRange** on and the relationship inverts. MoviePos becomes the
window's *position in the clip*, and MovieStart and MovieEnd move with it,
**keeping their length**. Set that length with **MovieLen** rather than by
placing two marks: dial MovieLen to the size of loop you want, switch
SlideRange on, and MoviePos sweeps exactly that length through the clip. Set a tight in/out — say 28.4 % to 28.6 %, about
60 ms of a 30-second clip — and dragging Pos sweeps that short loop through
the whole piece. Assign an LFO to MoviePos and it sweeps on its own.

The window keeps its length rather than being squashed, so near the tail it
stops sliding at 100 % instead of collapsing. The playhead travels with the
window by the same offset, so a slide never restarts the loop — it keeps
playing the same relative frame.

SlideRange is captured by Display States (it is a plain boolean, like
MovieLoop), and it is per deck.

### Cue slots

Each deck carries **eight cues**. A cue is MovieStart, MovieEnd and MoviePos
captured *together* — recalling an in/out pair without the playhead that
belongs to it drops you outside your own loop, so the three only mean anything
as a set.

The row sits under each deck's rack:

| Gesture | Effect |
|---------|--------|
| Click an **empty** slot | Store the current Start/End/Pos |
| Click a **filled** slot | Recall it |
| **Shift**-click | Overwrite with the current values |
| **Alt**-click | Clear the slot |

Recall routes through `movie.cueSlot`, so a MIDI note mapped to that param
takes exactly the same path a click does. `movie.cueStore` is a mappable
trigger that stores into whichever slot is selected.

**Where cues live:** in the `.imweb` project file, so a cue means the same
thing wherever the project is opened. This is deliberately unlike the warp-map
slots, whose contents sit in per-origin `localStorage` and therefore differ
between ports and machines.

**Why Display States do not capture the slot index:** a state already captures
`movie.start`, `.end` and `.pos` directly. Capturing `cueSlot` as well would
give those three values a second writer — the slot's `onChange`, firing after
the restore — and which one won would depend on restore order. Leaving the
index out keeps the captured values the only writer.

**Clip context menu:** Right-click a rack row to assign a MIDI controller to `movie.speed` or remove the clip.

Each clip maintains its own playback state. Thumbnails (160×90) are captured at 10% of the clip duration to avoid black frames.

**Only the clip you are playing buffers ahead.** The others hold their position at
metadata only. This is what allows a full 8-slot rack: the limit on racked clips is
not their number but their total *bytes*, and All-Intra files are large. Switching
to a slot that has been idle can therefore take a moment to start on the very first
play — after that it is instant.

#### Recommended video formats

| Format | Codec | Notes |
|--------|-------|-------|
| `.mp4` | H.264 | Best compatibility; hardware-accelerated decode in all browsers |
| `.webm` | VP9 | Smaller files; slightly slower random-seek |
| `.mov` | ProRes 422 | High quality; large files; Chrome/Chromium only |

Avoid interlaced sources, HEVC `.mov`, and very high bitrates (>20 Mbps) — they stress the JS decode path and cause seek jitter.

#### Handbrake settings for real-time performance

```
Container:   MP4
Video codec: H.264 (x264)
Quality:     RF 20–23  (lower number = better quality, larger file)
Framerate:   Same as source  (or cap at 30 fps if source is higher)
Audio:       Remove  (saves decode overhead)
Filters:     Deinterlace if source is interlaced
x264 tune:   Film  (or Grain for textured/analog material)
```

Target bitrate: **4–10 Mbps** for smooth scrubbing and seek. Above 15 Mbps, Chrome's MediaElement seek latency becomes noticeable.

---

### 4.3 Clip Library (live recorder)

Records short clips out of ImWeb's own signal and plays them back — a sampler
for the instrument's output, not a media importer. It sits in **Sources ▸ Media**,
below the Movie Library, and the two are easy to confuse: the Movie Library holds
files you brought in, the Clip Library holds material you *made*.

| Parameter | Range | Description |
|-----------|-------|-------------|
| `clip.recordSrc` | SELECT | **RecordSrc** — Out / Cam / Mov / FG / BG / S1 / S2 / S3 |
| `clip.duration` | 1–30 s | Length of the next recording |
| `clip.bank` | SELECT | Bank 0–7 |
| `clip.slot` | SELECT | Slot 0–15 within the bank |
| `clip.record` | TRIGGER | Record into the current bank/slot |
| `clip.recall` | TRIGGER | Play the current bank/slot |

Eight banks of sixteen slots. Because `clip.bank`, `clip.slot`, `clip.record`
and `clip.recall` are all ordinary parameters, the whole recorder is playable
from MIDI: map slot to a knob and Record/Recall to two pads.

---

### 4.4 Stills Buffer

Capture and hold still frames for compositing, arranged as a grid of up to
8×8 = 64 slots (default 4×4 = 16).

**Capture:** Press `C`, or use the Buffer tab controls.

| Parameter | Range | Description |
|-----------|-------|-------------|
| `buffer.source` | SELECT | Source to capture from |
| `buffer.rows` | 1–8 | Grid rows |
| `buffer.cols` | 1–8 | Grid columns |
| `buffer.fs1` | 0–63 | Primary frame slot |
| `buffer.fs2` | 0–63 | Secondary frame slot |
| `buffer.frameblend` | 0–100% | Crossfade between fs1 and fs2 |
| `buffer.fs3` | 0–63 | Tertiary slot |
| `buffer.scan` | 0–100% | Scan position through frames |
| `buffer.scanrate` | 0.5–60 fps | Scan speed |
| `buffer.scandir` | SELECT | Forward / backward |
| `buffer.panX / panY` | 0–100% | Pan within frame |
| `buffer.scale` | 0.1–3 | Scale within frame |
| `buffer.auto` | TOGGLE | Auto-capture on interval |
| `buffer.rate` | 0.5–60 fps | Auto-capture rate |
| `buffer.capture` | TRIGGER | Capture to next slot |
| `buffer.scatter` | 0–32 | Randomises which slot the scan reads, for a shuffled buffer |
| `buffer.grainrate` | 0.5–30 Hz | Rate at which Scatter re-rolls |

**Dedicated capture triggers** — each grabs from a specific place rather than
from `buffer.source`, so they can be mapped to separate pads:

| Parameter | Description |
|-----------|-------------|
| `buffer.cap_screen` | **Screen→Buffer** — capture the current output |
| `buffer.cap_video` | **Video→Buffer** — capture the camera |
| `buffer.cap_movie` | **Movie→Buffer** — capture the playing movie |
| `screen.bg1` | **Freeze BG1** — hold the current frame as the BG1 source |
| `screen.bg2` | **Freeze BG2** — same, for BG2 |

`screen.bg1` / `screen.bg2` are what make the **BG1** and **BG2** sources useful:
they freeze a plate you can then key or mix against while the live picture moves.

Slots can be individually **protected** (lock icon in the Stills Buffer panel) to
prevent auto-overwrite. Total slot count is `rows × cols`, capped at 64 (8×8).

---

### 4.5 Color Source

Solid colour or gradient texture.

| Parameter | Range | Description |
|-----------|-------|-------------|
| `color1.hue` | 0–360° | Primary colour hue |
| `color1.sat` | 0–100% | Saturation |
| `color1.val` | 0–100% | Brightness |
| `color2.hue / sat / val` | — | Secondary colour |
| `color2.type` (**Gradient**) | SELECT | 0=Solid / 1=Grad H / 2=Grad V / 3=Grad R (radial) / 4=Conic. A gradient runs from Color 1 to Color 2 |
| `color2.angle` | 0 – 360° | Turns Grad H, Grad V and Conic clockwise. Grad V is Grad H at 90° |
| `color2.bands` | 1 – 16 | Repeats the gradient, mirrored, as stripes or rings |
| `color2.steps` | 0 – 16 | 0 = smooth; from 2 up, that many flat colours |
| `color2.path` | SELECT | Straight (even blend, no grey middle) / Rainbow (round the colour wheel from Hue 1 to Hue 2) |
| `color2.speed` | −200 – 200 % | Turns both hues over time (200 = one full turn per second) |
| `color2.scroll` | −200 – 200 % | Moves the gradient along itself (100 = one band per second) |

![Four Color 2 gradients: Grad H, the same at Angle 35 with Bands 4, Grad R with Steps 6, and Conic with Path Rainbow](img/color2-gradients.jpg)

Click the colour swatch in the UI to open a quick colour picker.

---

### 4.6 Noise

A GPU noise and pattern generator built in stages, in the spirit of jit.bfg and
TouchDesigner's Noise TOP. Instead of one long list of types, every type shares
the same stages, so any combination is a few settings away:

**coords → warp → type × fractal → combine with Layer B → shape → colour**

Only the rows that do something for the chosen type are shown.

**Recipe.** 45 named combinations in five groups — **Nature** (Clouds, Smoke,
Electric, Topography, Lava Flow, Plasma, Rain, Starfield), **Organic** (Straight
Hair, Flowing Hair, Fur, Grass, Neurons, Leaf Veins, Moss, Skin Cells, Organic
Cells, Coral, Sponge, Worms, Silk, Fingerprint), **Materials** (Marble, Wood
Rings, Wood Grain, Tree Bark, Brushed Metal, Cracked Earth, Stained Glass,
Mosaic), **Patterns** (Zebra, Giraffe, Camouflage, Honeycomb, Dimples, Moiré,
Interference, Spiral, Tunnel, Mandala, Halftone, Weave, Flowing Tiles) and
**Signal** (Patchy Static, Displace Flow). Hovering a recipe says what it is
built from. Picking
one resets every Noise setting (Resolution excepted) and applies the recipe;
after that it is ordinary settings, all editable and mappable. **Save** stores
the current settings as your own recipe (★ in the list); **✕** deletes the
selected one. The recipe selector can be driven by a controller. Your recipes
are stored in the browser per address, like GLSL user presets.

**Type** (Family → Type)

| Family | Types |
|--------|-------|
| Smooth | Value, Perlin, Simplex, Psrd (tileable; Alpha turns its gradients — flow noise), Flow (Psrd octaves warped by their own gradient), Curl (RG = flow vector, B = speed — route it to Displace) |
| Cells | Voronoi, Hex, Grid — all with **Output**: Distance / Round / Edges / Cell ID |
| Pattern | Waves, Checker, Dots, Truchet, Gabor, Stars |
| Grain | White, Gaussian, SaltPepper, Blue — per pixel; **Speed** is the refresh rate, **Width** the grain size. Use Resolution *Full* |

| Section | Parameter | Range | Description |
|---------|-----------|-------|-------------|
| — | `noise.scale` | 0.1–40 | Features per screen height (cells, stripes, tiles) |
| Transform | `noise.rotate` | ±180° | Rotation. In Polar/Tunnel it shears angle against radius: 90° turns Waves into rings, between gives spirals |
| | `noise.stretch` | 1–20 | **Stretch** — long along the Rotate direction, fine across it: hair, fur, grass, wood grain, rain, brushed metal. Ignored while tiling |
| | `noise.offsetX / Y` | ±10 | Pan. In Polar, X spins and Y zooms |
| | `noise.coords` | SELECT | Cartesian / Polar / Tunnel (angle is mirrored, so no seam) |
| | `noise.aspect` | TOGGLE | Keep features round on a wide output |
| | `noise.tile` | TOGGLE | **Tile** — a seamless texture: the field repeats exactly across the frame's edges, the whole chain included (fractal, warp, Layer B). Scale, B Scale, Lacunarity and Warp Scale round to whole cells (Checker to an even count); Rotate, Coords and Aspect are ignored. Simplex and Hex cannot tile. Forced on while Noise is the 3D material's texture |
| Motion | `noise.speed` | ±5 | Evolves the field in place (grain: refresh rate) |
| | `noise.driftX / Y` | ±2 | Slides the field continuously |
| | `noise.seed` | 0–100 | A different field of the same kind |
| Detail | `noise.fractal` | SELECT | Off / fBm / Turbulence / Ridged — layering, for Smooth and Cells types |
| | `noise.octaves` | 1–8 | Number of layers |
| | `noise.lacunarity` | 1–4 | Frequency step per layer |
| | `noise.gain` | 0.1–1 | **Roughness** — how much each finer layer counts |
| Cells | `noise.cellOut` | SELECT | Distance / Round / Edges / Cell ID (Cell IDs in Hex and Grid cycle over time) |
| | `noise.metric` | SELECT | Euclidean / Manhattan / Chebyshev (Voronoi) |
| | `noise.jitter` | 0–1 | Seed randomness: 0 = regular grid (Voronoi, Dots) |
| Pattern | `noise.width` | 0–1 | Line / dot / star size; Waves sine→square; Gabor alignment; grain size |
| | `noise.density` | 0–1 | How many Dots / Stars; SaltPepper amount |
| Periodic | `noise.period.x / y` | 0–64 | Psrd/Flow tile period (0 = none) |
| | `noise.alpha` | 0–2π | Psrd/Flow gradient rotation |
| Warp | `noise.warp` | 0–4 | Distorts the coordinates before sampling (Flow: its own warp strength) |
| | `noise.warpMode` | SELECT | Domain / Double (warp the warp — marble) / Curl (swirls, never pinches) |
| | `noise.warpScale` | 0.25–4 | Size of the distortion relative to the pattern |
| Layer B | `noise.combine` | SELECT | Off / Mix / Add / Multiply / Screen / Difference / Min / Max / Mask (B gates A) / Warp (B distorts A) |
| | `noise.amount` | 0–1 | How much of the combination (Warp: distance) |
| | `noise.b.type / b.fractal / b.scale / b.speed` | | Layer B's own type, layering, size and clock (it shares A's octave settings) |
| Shape | `noise.contrast` / `noise.brightness` | 0–4 / ±1 | Around mid-grey |
| | `noise.bands` | 0–20 | **Contours** — repeating bands through the values (topographic lines) |
| | `noise.steps` | 0–16 | **Posterize** — number of flat levels (0 = off) |
| | `noise.gamma` | 0.1–5 | Above 1 darkens the mids |
| | `noise.sharpen` | 0–100% | Hardens light/dark edges |
| | `noise.invert` | TOGGLE | Swap low and high |
| Colour | `noise.color` | SELECT | Two-Tone (Color 1 = low, Color 2 = high) / RGB (the whole chain per channel) / Spectrum |
| | `noise.res` | SELECT | 512 (fast) / Full (output resolution — needed for real per-pixel grain). At Full, a note under the row warns when the settings are heavy and names what makes them so (octaves, warp, Layer B, RGB) |

Every smooth type is normalised to the same contrast, and fBm keeps that
contrast at any octave count. Speed and Drift are integrated per frame, so
putting an LFO on them changes the rate smoothly, with no jumps. States saved before
this version are translated on load to the nearest new settings.

---

### 4.7 3D Scene

Full Three.js 3D scene rendered to a WebGL render target.

#### Built-in geometries

The **Geometry** menu (`scene3d.geo`) holds 22 shapes, all in the same frame:

| Family | Shapes |
|--------|--------|
| **Basic** | Sphere, Torus, Cube, Plane, Cylinder, Capsule, Cone, Ring |
| **Platonic** | Dodecahedron, Icosahedron, Octahedron, Tetrahedron |
| **Surface** | Möbius, Klein Bottle, Shell |
| **Complex** | TorusKnot, Spring, Supershape, Star, Knot 3·7, Teapot |
| **Faceted** | Gem (a faceted icosahedron) |

![The nine newest shapes, each with the camera picture as its texture](img/shapes-new.jpg)

*The nine newest shapes, here with **Texture** set to Camera.*

#### Importing models

Drop `.glb / .gltf / .obj / .stl / .dae` onto the canvas, or use the import
button in the 3D workspace (opened from its row in **Sources**). Models auto-fit
to a 2×2×2 bounding box on load.

| Parameter | Range | Description |
|-----------|-------|-------------|
| `scene3d.norm` | 0.1–10 | **Normalization** — multiplies the auto-fit scale. **Imported models only** — it has no effect on built-in geometry, which uses `scene3d.scale` alone. Raise it if a model comes in too small to see |

#### Parameters — Transform

**Models M1–M4.** The Import section has a tab per model. **M1** is the
main object — built-in geometry or an imported model — with its Import,
Import Folder, Back to Geometry, its **Transform** (position, rotation,
spin, scale, normalization — moved here from its own section), Wireframe,
and its animation controls whenever the model has animation.
**M2–M4** are extra models in the same scene. Dropping a model file loads it
into the **selected** tab. Each extra slot's tab has **+ Import**
(with textures), **✕ Clear**, and its own placement — `model2/3/4.visible`,
`pos.x/y/z`, `rot.x/y/z`, `spin.x/y/z`, `scale` (same ranges as the main
object; Scale 1 = the same size as a model in the main slot). **Wire** —
Main (follow the main object's Wireframe) / Solid / Wire, per slot.
**Mirror** — left↔right about the model's own
centre. For an animated figure that is its motion with the sides swapped: a
right-hand wave becomes a left-hand one, so every take has a twin. M1 has
Mirror in its Transform. **Texture** — what the model wears: *Shared* (the default) is the main
Material exactly, as M1 wears it; any source (None, Camera, Movie, Screen,
Draw, Buffer, Noise, Image, and after those every other source — Growth, SDF,
Particles, Analog, the Mix buses and the rest) gives the model its own copy of the Material
wearing that instead — colour, roughness, glow, warp, blob and displace still
follow the main Material, only the picture differs. Mapping follows the main
setting (Auto makes Noise seamless). **Image** — a picture of your own (JPG,
PNG, WebP): choose Image and a *Load image* button appears under the row;
loading one selects Image for you. M1 has Image too, in the
Material's Texture Source, which offers the same full list of sources (so
does T-Disp Source); a source chosen there runs whenever the 3D scene is on. The picture is kept in this browser and Display
States record which one each model wears; one this browser does not hold is
flagged in red. It follows the model's own UVs, the right way up for its
format (glTF unflipped, COLLADA / OBJ / STL flipped). For a
model with animations: **Play**, **Clip** (a number; the clip's name and
length are shown under it), **Anim Speed**, and **Anim Start / Anim End** —
play and loop only that part of the clip, in % of its length. Under Anim
Speed, **Keep** remembers the current speed for that model FILE: import the
file again and it plays at that speed (a baked clip can run at the wrong
rate — Haraldur6 is natural at about 0.3). ✕ forgets it. A recalled state
keeps its own speed (M1 has the
same pair beside its animation controls). **Segment** — the takes the
clip is spliced from. A baked Poser animation is short takes joined by hard
cuts (one frame where the whole pose jumps), and each take between two cuts is
a segment, exactly as the file has it — some are half a second long. A clip
with no cuts is split at the moments the figure nearly stops instead. Picking
a segment sets Anim Start / End to it; ⟲ marks one whose last pose matches its
first, so it loops without a jump. *Whole clip* resets the range. Segment
is a parameter like any other: right-click or Ctrl+click it to assign a
controller (MIDI note, LFO, Random…), and its min / max fields bound which
takes a controller reaches. It is not captured by Display States — Start /
End are, and the row follows them: a recalled range that is exactly a take
shows that take, and a range changed some other way dims the row. **Loop** —
how the range repeats: *Loop* wraps from End to Start, *Ping-pong* plays
forward then back, *Sine* goes back and forth slowing to rest at each end, so
the turn is smooth. Ping-pong and Sine never jump, so any segment loops
cleanly. **Morph** — seconds to blend into a new range (0 = cut): when a new
Segment, or Start / End from a controller, would make the figure jump, the
old loop keeps playing while the new one fades in. A change that keeps the
playhead inside the range (dragging End, say) needs no blend and gets none.
**Advance** — *Next* moves on to the following take after **Loops**
cycles of the current one (backwards while Anim Speed is negative), *Random*
to any other take; it goes through Segment, so Morph blends each change and
the row and timeline follow. A cycle is one wrap in Loop mode, one
there-and-back in Ping-pong and Sine. Picking a take yourself restarts the
count, so it always gets its full Loops. Right-click a take on the
timeline to **star** it (a gold stripe; ★ in the Segment menu): while any
are starred, Next and Random play only those — the rest of the clip is still
there to pick by hand. Stars are kept per model file in this browser.
**Beats** — lock the loop to the tempo (global BPM, tap tempo or auto-BPM):
one loop of the current take lasts exactly 1, 2, 4, 8 or 16 beats, on the
beat grid (in Ping-pong and Sine, one there-and-back). Anim Speed then only
sets the direction. A take picked while locked joins mid-bar, where the beat
is, as the movie decks' BPM Sync does; with Advance, "Next every 2 loops"
becomes "next take every 2 × N beats", changing on the bar line.
**Follow / Offset / Delay**
(M1–M4) — choreography: *Follow* a leader (M1–M4, or *Own*), play its take
shifted by *Offset* takes, *Delay* seconds behind it. Drive one model's
Segment from an LFO or MIDI note (or its Advance) and the others answer — M2
at +1, M3 at +2 half a second later — a canon. Followers can follow
followers. An offset wraps within the follower's own takes, and the whole
clip maps to the whole clip. While a model follows, its own Advance waits.
Close the loop — M1 following M4 — and, with a Delay somewhere in it, it
becomes a *round*: pick a take on any member and that change travels round
the models by itself, forever. A loop with no Delay would change every frame,
so its lowest model conducts instead of following. Members of a round join
without copying (otherwise they would all move at once), so a round starts
on its first change. **Timeline** — the bar under Segment is the whole clip: takes as alternating
bands (⟲ loops tinted green), cut lines, a curve of how much the figure moves,
the playing range in yellow, and the playhead. Click a take to play it (as
choosing it in Segment, so Morph applies); drag to set a range, or drag near
the range's edge to trim it — with Length on, dragging moves Start instead.
Pinch or ⌥-scroll zooms, shift-scroll pans, double-click zooms out; hover
shows the time and take.
**Seam** — in Loop mode, seconds of the range's end blended into its start,
the way an audio loop crossfades its splice: the wrap never jumps, whatever
the take's last pose. One cycle is then Length − Seam long; Seam is capped at
a third of the range. **Length** — seconds; above 0 it replaces Anim End, so
the loop has a fixed length and Anim Start becomes its start point: slide
Start and the window moves while the loop keeps its place in the cycle, as
with an audio loop. A big jump in Start (a controller, a Segment pick) blends
with Morph instead.
**Anchor** — *Load centre* keeps the rotation
point where the body was at import; *Follow body* holds the body on it
while animating, so a walk happens on the spot and a spinning figure turns
about itself (M1 has it too). **Normalize** sets a slot's size
relative to the model's own bounds, like M1's Normalization.

Animated COLLADA from any exporter plays, including Poser, which writes each
bone's rotation axis as its own channel — three.js's loader skips those, so
ImWeb rebuilds them. A GLB's skinned (bone-bent) meshes are still flattened
(an ANGLE/Metal driver workaround), so a GLB character plays its node
animation only. ⌥-drop a model
file to put it in the first empty slot. The slots share the main Material —
type, colour, texture source and mapping. Display States record which model
sits in each slot and where; imported files are kept in the browser, so they
come back after a reload.

| Parameter | Range | Description |
|-----------|-------|-------------|
| `scene3d.active` | TOGGLE | Include in render |
| `scene3d.geo` | SELECT | Built-in geometry |
| `scene3d.rot.x/y/z` | 0–360° | Static rotation |
| `scene3d.spin.x/y/z` | 0–360°/sec | Auto-rotation speed |
| `scene3d.pos.x/y/z` | −5 – 5 | Position offset |
| `scene3d.pos.screenspace` | TOGGLE | **Screen XY** — reinterpret X/Y as normalised screen coordinates, ±1 being the edge of frame. Position converts through the camera FOV and distance, so the object lands where you point it regardless of how the camera is set |
| `scene3d.scale` | 0.1–10 | Scale — also shown under Geometry |
| `scene3d.planeShape` | Square / Image | **PlaneShape** — Basic: Plane as a 2 × 2 square, or in the picture's proportions (the output's aspect, which every source shares). Default Image. Under Geometry |
| `scene3d.wireframe` | TOGGLE | Wireframe render |

#### Parameters — Camera

| Parameter | Range | Description |
|-----------|-------|-------------|
| `scene3d.cam.fov` | 20–120° | Field of view |
| `scene3d.cam.orbit` | 0–360° | **Orbit** — rotates the camera around the object. Put an LFO here and the scene turns |
| `scene3d.cam.elev` | −180 – 180° | **Elevation** — latitude: 0° level with the object, +90° directly overhead, and onward continuously over the top |
| `scene3d.cam.roll` | −180 – 180° | **Roll** — turns the camera about its own view axis, rotating the whole image without moving the viewpoint |
| `scene3d.cam.dist` | 0.1–100 | **Distance** — how far back the camera sits. Exponential, so the fader slows as it closes in; half travel is ≈3.2, not 50 |
| `scene3d.cam.spinOrbit` | −180 – 180 °/s | **Spin Orbit** — circles the object on its own. Adds to Orbit rather than overwriting it, so Orbit stays live as an offset |
| `scene3d.cam.spinElev` | −180 – 180 °/s | **Spin Elev** — tumbles over the top, same offset grammar |
| `scene3d.cam.spinRoll` | −180 – 180 °/s | **Spin Roll** — rotates the image, same offset grammar |

> The camera is a turntable: Orbit is longitude, Elevation is latitude, Distance
> is altitude, and Roll turns the head. Those four are the whole of what a
> target-locked camera can do — there is no "Orbit Z", because two angles and a
> radius already reach every point on the sphere.

#### Parameters — Material

`scene3d.mat.type` (**Material Shader**) chooses the lighting model, and it
governs which of the parameters below do anything:

| Shader | Character | Reads |
|--------|-----------|-------|
| **Standard** | PBR default | roughness, metalness |
| **Physical** | Standard plus glass and coatings | + clearcoat, transmit, IOR |
| **Toon** | Banded cel shading | toonSteps |
| **Normal** | Surface normals as RGB — unlit | nothing else |
| **Matcap** | Baked-lighting look; ignores scene lights | base colour |
| **Lambert** | Cheap diffuse | — |
| **Phong** | Classic specular | — |

| Parameter | Range | Description |
|-----------|-------|-------------|
| `scene3d.mat.type` | SELECT | Material shader — see above |
| `scene3d.mat.hue` | 0–360° | Base colour hue |
| `scene3d.mat.sat` | 0–100% | Saturation (0 = white) |
| `scene3d.mat.roughness` | 0–1 | Surface roughness |
| `scene3d.mat.metalness` | 0–1 | Metallic quality |
| `scene3d.mat.opacity` | 0–1 | Transparency. On its own it fades the object into the scene's own dark backdrop — turn on **Transparent BG** to have it reveal the layer underneath instead |
| `scene3d.mat.alphabg` | TOGGLE | **Transparent BG** — renders the scene on nothing, so the 3D layer carries real alpha. Off by default: it changes what the compositor receives, and existing projects key this layer by luma. With it on, set **Keyer → Alpha** and **Alpha Emissive** — the target is premultiplied, and `bg*(1-a)+fg` is the exact composite for that (the same path the Text layer uses) |
| `scene3d.mat.clearcoat` | 0–1 | **Physical only** — a lacquer layer over the base |
| `scene3d.mat.transmit` | 0–1 | **Physical only** — light transmission. This is what makes glass |
| `scene3d.mat.ior` | 1–3 | **Physical only** — index of refraction (1.5 ≈ glass, 2.4 ≈ diamond) |
| `scene3d.mat.toonSteps` | 2–10 | **Toon only** — number of shading bands |

**Glow and rim**

| Parameter | Range | Description |
|-----------|-------|-------------|
| `scene3d.mat.emissive` | 0–1 | Self-illumination |
| `scene3d.mat.emissiveHue` | 0–360° | **Glow Hue** |
| `scene3d.mat.emissiveSat` | 0–100% | **Glow Sat** — 0 gives a white glow |
| `scene3d.mat.rim` | 0–1 | **Rim Intensity** — brightens grazing angles, separating the silhouette from the background |
| `scene3d.mat.rimHue` | 0–360° | **Rim Hue** (default 180°) |
| `scene3d.mat.envIntensity` | 0–2 | **EnvInt** — how strongly the environment is reflected |

Default material is **white** (hue=0, sat=0). Cranking up saturation enables
coloured materials. Rim is the cheapest way to keep a dark object readable over a
dark composite — reach for it before adding lights.

**Texturing and UV motion**

| Parameter | Range | Description |
|-----------|-------|-------------|
| `scene3d.mat.texsrc` | SELECT | Live texture source (None / Camera / Movie / Screen / Draw / Buffer / Noise) |
| `scene3d.mat.mapping` | SELECT | **Mapping** — how the texture is projected. *UV* follows the model's own coordinates and pinches at a sphere's poles. *Seamless* projects from three axes and blends: no poles, no seam, but it mirrors the far side of the object and softens the 45° diagonals — right for noise and texture, wrong for a picture with faces or text. *Auto* (default) uses Seamless for Noise and UV for everything else, which is what the app did before this control existed |
| `scene3d.mat.uvSpeedX` | −2 – 2 | **UVSpeedX** — scrolls the texture across the surface |
| `scene3d.mat.uvSpeedY` | −2 – 2 | **UVSpeedY** |

**Geometry displacement** — pushes vertices, so it changes the silhouette rather
than just the shading. Two independent sources, which sum:

| Parameter | Range | Description |
|-----------|-------|-------------|
| `scene3d.mat.displace` | 0–2 | **Math Displace** — procedural noise displacement |
| `scene3d.mat.dispsmooth` | 0–1 | **Disp. Smooth** — how wide a span the displaced surface's normals are measured over. Reach for it when an animated texture makes the surface boil with tiny fast glints: a normal is the derivative of the height, so it amplifies exactly the flicker you don't notice in a flat image. Smooths the shading only — the bumps themselves are unchanged. 0 is the pre-v0.22.2 look |
| `scene3d.mat.dispScale` | 0.1–10 | **DispScale** — spatial frequency of that noise |
| `scene3d.mat.dispSpeed` | −5 – 5 | **Disp. Speed** — how fast it evolves |
| `scene3d.mat.tDisplace` | 0–2 | **T-Displace** — displacement driven by the *texture* instead, so the live picture becomes relief |
| `scene3d.mat.dispsrc` | SELECT | **T-Disp Source** — which image T-Displace reads. *Same as Surface* (default) uses the texture the object is showing, so the relief lands on the picture; *Displace Layer* uses the global DS layer, which is what this did before v0.22.2; the rest name a source directly |
| `scene3d.mat.dispTexScale` | 0.1–10 | **Disp. Tex Scale** |
| `scene3d.mat.dispTexProj` | SELECT | **Disp. Projection** — *UV (Skin)* wraps with the model, *Screen (Projector)* stays fixed in frame while the object turns under it. Dimmed while the displacement is Seamless: a triplanar projection has no UV to swap for a screen one |
| `scene3d.mat.triblend` | 1–8 | **Blend Sharp** — how abruptly Seamless hands over between its three projections. Lower spreads the handover wider: smoother seams, flatter relief. Matters most with T-Displace, where a sharp handover becomes a physical ridge. Drives colour and displacement together, so the two stay in register. Dimmed while Mapping is UV |

Displacement needs vertices to move: a low-poly geometry will show faceting
rather than a smooth deformation.

#### Parameters — Cloner

Repeats the object into an array. `scene3d.clone.mode` **Off** disables the
whole system, so none of the rest costs anything until you turn it on.

| Parameter | Range | Description |
|-----------|-------|-------------|
| `scene3d.clone.mode` | SELECT | **Cloner** — Off / Grid / Ring / Line |
| `scene3d.clone.count` | 2–200 | **CloneN** — number of copies |
| `scene3d.clone.spread` | 0–10 | **Spread** — spacing between them |
| `scene3d.clone.scale` | 0.1–10 | **CloneScale** — uniform scale of the clones |
| `scene3d.clone.scalestep` | −2 – 2 | **ScaleStep** — progressive scaling along the array, for a taper |
| `scene3d.clone.twist` | −360–360° | **Twist** — progressive rotation along the array |
| `scene3d.clone.scatter` | 0–10 u | **Scatter** — random displacement per clone |

**Wave** — a travelling offset through the array, which is what makes a cloner
read as motion rather than as a static pattern:

| Parameter | Range | Description |
|-----------|-------|-------------|
| `scene3d.clone.wave` | −5 – 5 Hz | **Wave** — travel speed. 0 holds the wave still |
| `scene3d.clone.waveshape` | SELECT | Sine / Square / Triangle / Sawtooth |
| `scene3d.clone.waveamp` | 0–10 u | **WaveAmp** — displacement depth |
| `scene3d.clone.wavefreq` | 0.1–10 | **WaveFreq** — how many wavelengths span the array |

#### Parameters — Metaballs

| Parameter | Range | Description |
|-----------|-------|-------------|
| `scene3d.blob.amount` | 0–5 u | **Metaball Amount** — 0 is off |
| `scene3d.blob.scale` | 0.1–10 | **Metaball Scale** |
| `scene3d.blob.speed` | −5 – 5 Hz | **Metaball Speed** |

#### Parameters — Shatter

The main object comes apart into its own triangles. Each one flies as a whole
shard, keeping its lighting and texture, into a strange attractor, and they
all assemble again when **Shatter** returns to 0. Panel: **3D Scene** workspace
▸ **Shatter**.

![A textured teapot at Shatter 0, 25, 55 and 100, with the Porcelain Look](img/shatter-sequence.jpg)

![The Shatter section of the 3D Scene workspace](img/shatter-panel.png)

| Parameter | Range | Description |
|-----------|-------|-------------|
| `scene3d.shatter.look` | SELECT | **ShatterLook** — loads a tested setting: **Porcelain** (large turning pieces), **Dust storm** (single triangles blown to dust along the butterfly), **Limb from limb** (a figure comes apart at the joints), **Eaten by light** (the camera decides what dissolves). A Look sets every Shatter control and nothing else |
| `scene3d.shatter` | 0–100 % | **Shatter** — how far the pieces have left. 0 = the object whole |
| `scene3d.shatter.shape` | SELECT | **ShatterShape** — the form the pieces flow into: Thomas (a braided knot), Aizawa (a shell with a column through it), Lorenz (the butterfly), Rössler (a flat spiral that throws a loop straight up), Lattice (a woven grid the pieces wander through), Rucklidge (two rounded lobes) |
| `scene3d.shatter.size` | 10–200 % | **ShatterSize** — the size of that form against the object. Default 60 |
| `scene3d.shatter.flow` | 0–200 % | **ShatterFlow** — how fast the pieces travel along the form |
| `scene3d.shatter.piece` | 0–100 % | **PieceSize** — 0 = every triangle flies alone; higher gathers them into bigger pieces, so the object breaks like china |
| `scene3d.shatter.by` | Pieces / Body parts | **ShatterBy** — Body parts makes one piece of everything a bone carries (a forearm, a hand, a head fly whole and go on moving), or of each part of a model built from separate rigid parts. An object that is one unrigged mesh has no parts and stays in Pieces |
| `scene3d.shatter.tumble` | 0–100 % | **Tumble** — pieces turn as they travel |
| `scene3d.shatter.dust` | 0–100 % | **Dust** — pieces shrink as they leave and grow back on the way home |
| `scene3d.shatter.mask` | SELECT (source) | **ShatterMask** — a picture decides the order. As Shatter rises, the pieces under its bright parts (as the 3D camera sees them) leave first and the dark ones last |

- **One object can settle as another.** Change the Geometry, or import another
  model, while the pieces are out: the new object's pieces start where the old
  one's were flying. Shatter up → change the object → Shatter down turns one
  thing into another.
- Pieces follow the object while it moves or plays an animation.
- Shatter does nothing while the **Cloner** is on or a **Hypercube** has adopted
  the mesh, and models in slots 2–4 are not shattered.
- The depth output shows the object whole.

#### Parameters — Creature

A moving animal in the 3D scene: an Octopus, a Centipede, a Cobra, a
Cuttlefish, a Manta ray, a Parotia (bird of paradise), a Feather star, Pods
(a string of swelling, many-eyed balls whose hair is simulated live), a
Jellyfish, a Peacock spider (which raises its patterned fan to dance), a
Platypus (furred, with a duck's bill and webbed feet; it walks and digs on
land and rows itself along under water), a
Glaucus (the blue dragon, a sea slug that floats belly up at the surface,
fans of blue fingers spread) or a Tarsier (huge-eyed, clinging to a bamboo
stem and leaping to the next). Each
has its own skeleton and its own list of movements. Every movement loops
without a seam, and the animal glides from one movement into the next over one
loop, so the whole list plays as one continuous piece. Panel: **3D Scene**
workspace ▸ **Creature**.

**Your own creatures.** Under the rows, **Export…** saves the animal on screen
as a creature file (`.imcreature`): its movements and colours as plain numbers
and names, no code. Edit it in a text editor — rename it, change or add
movements, change colours — and bring it back with **Import…**. A custom
creature replaces the movements and colours of the animal it is built on until
you click **Remove**; one is loaded at a time, and it stays loaded in this
browser. Saved states remember the animal and the movement number, not the
file. **How to make a creature** opens the full guide (*Making creatures*),
which also says where to find creatures other people have shared.

It shows wherever 3D Scene is routed, and its shape reaches 3D Depth exactly,
stretched arms included. Transform (position, rotation, spin, scale) moves it
as it moves the object, and the 3D camera views it like anything else.

| Parameter | Range | Description |
|-----------|-------|-------------|
| `creature.active` | TOGGLE | **Creature** — puts the animal in the scene |
| `creature.kind` | SELECT | **Animal** — which one. A new animal starts at its first movement |
| `creature.segment` | SELECT | **Movement** — the movement being played; the list belongs to the animal (8 to 26 of them). With Advance on it follows along by itself |
| `creature.advance` | Off / Next / Random | **Creature Advance** — what happens when a movement has played its loops. Off keeps looping it, Next goes on to the following one, Random picks any other |
| `creature.loops` | 1–16 | **Creature Loops** — loops of each movement before Advance moves on. Default 2 |
| `creature.speed` | 0–2 | **Creature Speed** — 1 is the animal's natural pace, 0 holds it still |
| `creature.skin` | Soft / Chrome / Glassy / Video | **Skin** — Soft is the animal's own skin, with its colours, markings and fur; Chrome and Glassy keep the body and the movement and replace the surface; Video wears the picture chosen in Skin Source |
| `creature.texsrc` | SELECT (source) | **Skin Source** — the picture the Video skin wears: the camera, a movie, the draw layer, a mix bus, any source. Default Movie A. One picture spans the animal, wrapped on from three sides, and it sticks to the skin as the animal bends and stretches. Used only while Skin is Video |
| `creature.tiles` | 0.25–8 | **Skin Tiles** — how many times the Skin Source picture repeats across the animal. 1: one picture spans it. Higher: smaller pictures, each next one mirrored so they meet without a seam. Below 1: a close-up of part of the picture. Used only while Skin is Video |
| `creature.scale` | 0.1–4 | **Creature Size** — at 1 the animal fills the picture with the 3D camera at its defaults |
| `creature.withObject` | TOGGLE | **Show Object** — off, the creature replaces the scene's own object (the geometry or imported model); on, both are shown and share Transform. Models M2–M4 are never hidden |

- **It is saved like everything else.** A Display State or a project recalls
  the animal, its movement and its skin together, and every row takes an LFO,
  MIDI or OSC. To step through movements from a controller, set Creature
  Advance to Off and map the Movement row.
- **Seen from above.** The animal is tipped toward the camera by the angle it
  was designed to be seen from, so a walker shows its back and its floor rather
  than a line on the horizon. Camera **Elevation** adds to that as usual.
- **A short pause the first time.** The first time an animal appears on a
  computer the picture pauses for a second or two while its skin is prepared;
  after that the computer remembers. Within a session, going back to an animal
  already used is instant, so visit the animals you will play before a show.
- The animals are developed on a test page of their own,
  `tools/creature/creature.html`, and run by the same engine there and here.

#### Parameters — Animation (imported models)

| Parameter | Range | Description |
|-----------|-------|-------------|
| `scene3d.anim.active` | TOGGLE | **Anim On** |
| `scene3d.anim.select` | SELECT | **Animation** — clips found in the loaded file. Reads *None* until a model with animation is imported |
| `scene3d.anim.speed` | −2 – 2 | **Anim Speed**. Negative runs the clip backwards |

Dropping a `.glb` with animation switches the scene and its animation on
automatically. A rigged GLB keeps its skeleton and plays, as a DAE figure does.

#### Parameters — Depth Pass

| Parameter | Range | Description |
|-----------|-------|-------------|
| `scene3d.depth.active` | TOGGLE | Render depth map to DisplaceSrc |
| `scene3d.depth.mode` | SELECT | **DepthMode** — Distance (near bright, far dark) / Normals (which way each surface faces, as colour) |

#### Parameters — Lighting

Three lights: ambient, one directional, one point.

| Parameter | Range | Description |
|-----------|-------|-------------|
| `scene3d.light.ambient` | 0–2 | **Ambient** — fills the shadows. Default 0.4 |
| `scene3d.light.intensity` | 0–2 | **Light Int.** — directional strength |
| `scene3d.light.dirX` | −10 – 10 | **Light X** — direction of the key light |
| `scene3d.light.dirY` | −10 – 10 | **Light Y** |
| `scene3d.light.dirZ` | −10 – 10 | **Light Z** |
| `scene3d.light.point` | 0–5 | **Point Int.** — blue-tinted point light. Default 0.6 |

The light direction params are worth assigning controllers to: an LFO on
`dirX` swings the key light across the object, which reads as far more motion
than rotating the object itself.

---

### 4.8 Slit Scan Buffer

Classic slit-scan effect: reads a thin strip of pixels each frame and accumulates over time.
Panel: **Sources ▸ From the Signal ▸ Slit Scan**.

| Parameter | Range | Description |
|-----------|-------|-------------|
| `slitscan.active` | TOGGLE | Enable |
| `slitscan.source` | SELECT | **Slit src** — source the strip is read from |
| `slitscan.pos` | 0–100% | Slit position in source |
| `slitscan.speed` | 0.5–60 fps | Advance rate |
| `slitscan.axis` | SELECT | Vertical / Horizontal / Centre-V / Centre-H |
| `slitscan.width` | 1–16 px | Strip width per tick |
| `slitscan.clear` | TRIGGER | Zero the buffer |

---

### 4.9 Draw Layer

Freehand canvas drawing that becomes a live texture.

| Parameter | Range | Description |
|-----------|-------|-------------|
| `draw.pensize` | 1–50 px | Brush size |
| `draw.erasesize` | 1–50 px | Eraser size |
| `draw.x / y` | 0–100% | Brush position (for controller mapping) |
| `draw.color.h/s/v` | — | HSV brush colour |
| `draw.opacity` | 0–100% | Brush opacity |
| `draw.fade` | 0–100% | Canvas fade-out over time |
| `draw.clear` | TRIGGER | Clear canvas |
| `draw.inkSource` | SELECT | **InkSource** — Color / Camera / Movie / MovieB / Noise / Output. The brush paints *with a live source* instead of a flat colour, so a stroke reveals video through its own shape |
| `draw.pressure.size` | 0–100% | **PressSize** — how much stylus pressure drives brush size. Default 100% |
| `draw.pressure.opacity` | 0–100% | **PressOpacity** — pressure to opacity. Default 0 |
| `draw.toParticles` | TOGGLE | **StrokeEmit** — strokes emit particles as you draw |

Canvas is 1024×1024 and persists across frames. Map `draw.x` and `draw.y` to
mouse for interactive drawing.

`draw.inkSource` is the one worth trying first: set it to Camera and the drawing
is not a mark on top of the picture, it *is* the picture, appearing only where
you have drawn.

Pressure needs a stylus that reports it — the pressure params do nothing under a
mouse or a plain finger.

#### Stroke loopers (×3)

Record a gesture and let it replay itself, so a drawn mark becomes an animation.

| Parameter | Type | Description |
|-----------|------|-------------|
| `drawloop1.rec` | TRIGGER | **Loop1Rec** — start/stop recording strokes |
| `drawloop1.play` | TOGGLE | **Loop1Play** — replay the recorded gesture |
| `drawloop1.speed` | — | **Loop1Speed** — replay rate |
| `drawloop1.clear` | TRIGGER | **Loop1Clear** |

Three independent loopers (`drawloop1`, `drawloop2`, `drawloop3`).

#### Growth (source 33)

**Generative drawing:** organic growth (dividing cells, lichen, coral, snow
crystals) that grows out of what you draw. The controls are in the Draw
workspace under **Growth**, because your strokes are its seed.

**Quick start:** click **⇢ Grow** (routes Foreground to Growth), choose a
**Look**, and draw, or press **Plant** for one spore in the centre. Choosing a
Look (even the one already shown) sets everything for that look, clears and
plants, so a Look's name always gives its look.

**The live controls:**

| Control | What it does |
|---|---|
| **Look** | Mitosis · Lichen · Coral · Snowflake · Mycelium · Neural lichen · Lichen timelapse · Fairy rings. Loads the whole look |
| **Speed** | How fast it grows |
| **Size** | How large the pattern's features are (stripes, cells, crystal), over about 5× from 0 to 100. Sweeping it live keeps the growth: it swells or tightens |
| **Variation** | How much the size changes across the canvas: fine lace in some areas, broad bands in others, drifting slowly. Works at any Size |
| **Fade** | How growth goes: **Off** · **Pen** (each part fades from the moment it was drawn, newest brightest, gone after Lifetime) · **Hold** (grows for Lifetime, then fades) · **Ring** (dies back from its oldest part after Lifetime, like lichen and fairy rings; Coral/Lichen/Mitosis) |
| **Lifetime** | Seconds each part lives: how long it takes to fade out under Pen, how long it grows under Hold and Ring |
| **Details** | Fine 1-pixel lines: outlines, and growth rings in Snowflake. Past half-way the fill fades until only the line art is left |
| **Colour** | Hue of the growth |
| **Plant / Clear** | One spore at the centre / wipe |

**The Looks:**
- **Mitosis:** a spore splits into cells that keep dividing until the frame is
  a living field; with Fade = Ring they keep dying and dividing.
- **Lichen:** a patchwork of zones, labyrinth in some places and cells in
  others, drifting slowly. It sows five colonies over about five seconds,
  each in its own colour (Colonies, in Advanced), meeting at their borders —
  a new set of colours every time you choose it. **Plant** at another
  PlantX/Y, or drawing, adds more; **Clear** also stops any still to come.
- **Coral:** a branching coral colony with relief.
- **Snowflake:** a six-armed ice crystal with growth rings; it grows for about
  20 s and fades before it can fill the frame.
- **Mycelium:** smooth branching threads that wander and turn away from
  each other, spreading from a spore or sprouting along your strokes —
  trunks thick near the spore, finer with every fork. Colour shifts with age
  and fades a little as threads get older, so fresh tips stand out.
  Variation sets how much they wander, Size the fineness of the threads
  (finest at the low end); in Advanced, Branching how often they fork and
  **Density** how bushy the colony gets. **Field src/amt** is light the
  threads grow toward (try the Camera). Under **Pen** fade each piece of
  thread fades from when it was drawn, so the tips stay bright and leave a
  fading trail. (Engine: Curves. **GrowMode → Hyphae** in Advanced gives the
  older one-pixel stepped threads.)
- **Fairy rings:** Mycelium with families and hunger. Each spore founds a
  family with its own colour, thickness and habit, and forks pass these on
  with small changes (**Mutation**, in Advanced). The ground holds limited
  **Food** (Advanced; 100 = unlimited): threads eat what they cross and the
  ground recovers slowly, so growth runs as arcs that sweep over fresh
  ground, starve behind themselves and come back — a boom and a crash every
  20–30 seconds, for as long as you leave it. With both on, thick families
  grow faster and eat more but starve sooner than fine ones. Raising
  Mutation on a growing colony shows at once in new growth; lines already
  drawn keep their colour.

**Advanced** (collapsed) holds everything else, and shows only what applies
to the current Look's engine: Pattern A/B and Zones, Feed/Kill offsets,
Regrow delay (Single); the Nested controls; Fold, Aniso, Angle, Heat,
Branching and Ring gap (Frost); and for all of them Field, Relief, Bevel,
Light angle, Gloss, Ground, Var size/drift, seeding, Plant position and size,
**GrowRes** (Low · Normal · High: half, the same, or double the grid Size
chooses, up to 1024 — High draws the pattern finer and denser, at more GPU
cost), saturation, hue spread, contrast, and **Colonies** — how far
each planting's hue swings from Colour (0 = one colour; every engine but
Nested, which has no colonies), and **Edge** — growth thins out over this
margin (% of the frame height) and stops short of the frame instead of
being cut off by it; the margin has rounded corners and wanders slowly.
Edge is a setting for the whole stage: it stays as you switch Looks. Changing Advanced values
moves away from the Look; choose the Look again to return to it.

A few behaviours worth knowing:
- **Growth only runs while something shows it**, so its panel does nothing
  until Foreground (or another input) is set to Growth; ⇢ Grow does that.
- **Each part keeps its own clock** from when it was drawn. A stroke drawn
  over three seconds fades in the order it was drawn, and the growth keeps
  moving while it fades.
- **A new stroke or Plant in a dead centre grows**; only the colony that died
  there is kept out for the Regrow delay.
- **Details** stays one pixel of the Growth grid wide; GrowRes High (Advanced)
  gives the finest lines on screen.
- Snowflake is the heaviest Look (about twice the others).
- **Nested** is drawn at the canvas's own resolution through a smooth curve,
  so its edges stay round at any Size instead of showing the grid's squares.
  That costs about 3 ms a frame at 1640 wide.

---

### 4.10 Text Layer

Renders live text to a 512×512 canvas texture.

| Parameter | Range | Description |
|-----------|-------|-------------|
| `text.size` | 8–512 px | Font size |
| `text.x / y` | 0–100% | Position |
| `text.hue / sat / opacity` | — | Text colour and transparency |
| `text.align` | SELECT | Centre / Left / Right |
| `text.font` | SELECT | Sans / Serif / Mono / Bold / Italic |
| `text.outline` | 0–10 px | Stroke width |
| `text.spacing` | 0.5–3 | Line height |
| `text.mode` | SELECT | All / Char / Word / Line |
| `text.bg` | TOGGLE | Black background |
| `text.bgOpacity` | 0–100% | Background opacity |
| `text.letterspacing` | −20–50 | **LetterSpc** — tracking |
| `text.rotation` | −180–180° | **TextRot** |
| `text.outlineHue` | 0–360° | Outline colour |
| `text.outlineSat` | 0–100% | Outline saturation |
| `text.shadowX` | −50–50 | Drop shadow offset |
| `text.shadowY` | −50–50 | Drop shadow offset |
| `text.shadowBlur` | 0–40 px | Drop shadow blur |
| `text.advance` | TRIGGER | Step to next character / word / line |

Enter text content in the Text panel's textarea. Assign `text.advance` to a key
or MIDI note for live text performance.

#### Advancing and content slots

| Parameter | Range | Description |
|-----------|-------|-------------|
| `text.autoplay` | TOGGLE | **AutoPlay** — advance on a clock instead of by trigger |
| `text.rate` | 0–20 Hz | **AdvRate** — that clock's speed |
| `text.contentIdx` | 0–63 | **ContentIdx** — which stored text block is showing |
| `text.auto` | 0–10 Hz | **AutoHz** — auto-cycle through content slots |
| `text.progress` | 0–100% | Position through the current text, as a scrubbable value |

`text.contentIdx` is the performance control: store up to 64 blocks of text and
drive the index from a controller, a MIDI note or the step sequencer.

#### Animation

Two independent layers of motion — a continuous one and a per-advance transition.

| Parameter | Range | Description |
|-----------|-------|-------------|
| `text.animMode` | SELECT | **AnimMode** — None / Bounce / Wave / Fade / Typewriter. Runs continuously |
| `text.animSpeed` | 0–10 | **AnimSpeed** |
| `text.animAmt` | 0–100 | **AnimAmt** — depth of the effect |
| `text.anim.in` | SELECT | **AnimIn** — None / Fade / FadeUp / FadeDown / Scale / Blur / TypeOn |
| `text.anim.out` | SELECT | **AnimOut** — None / Fade / FadeDown / FadeUp / Scale / Blur / Vanish |
| `text.anim.dur` | 0.05–2 s | **AnimDur** — transition length |
| `text.anim.ease` | SELECT | **AnimEase** — Linear / EaseIn / EaseOut / EaseInOut / Bounce / Spring |

`animMode` is an idle behaviour; `anim.in` / `anim.out` fire on each advance.
They compose — a Wave that types on and fades out.

---

### 4.11 Particle System

GPU particle field rendered to a 512×512 texture.

| Parameter | Range | Description |
|-----------|-------|-------------|
| `particle.count` | 100–10000 | Number of particles |
| `particle.speed` | 0–5 | Velocity magnitude |
| `particle.life` | 0.1–10 sec | Lifespan before respawn |
| `particle.gravity` | −5 – 5 | Gravity (negative = upward) |
| `particle.wind` | −5 – 5 | Horizontal drift |
| `particle.size` | 1–50 px | Particle point size |
| `particle.color` | 0–360° | Hue |
| `particle.spread` | 0–100% | **PSpread** — angular spread of initial velocity |
| `particle.emitter` | SELECT | **PEmitter** — Box / Ring / LineH / LineV / Point |
| `particle.emitx` | 0–100% | **PEmitX** — emitter position |
| `particle.emity` | 0–100% | **PEmitY** |
| `particle.masksrc` | SELECT | **PMaskSrc** — a source whose brightness masks where particles may live |

`particle.masksrc` offers the **full source list**, not a short hardwired set —
mask the field with the camera, a mix bus, Motion Extraction or a depth
companion. Particles respawn at a position drawn from the emitter shape when
their life expires.

---

### 4.12 Sequencer Buffers (×3)

Record any source to a rolling frame buffer and loop it.

| Parameter | Range | Description |
|-----------|-------|-------------|
| `seq1.active` | TOGGLE | **Seq1 Rec** — record / play |
| `seq1.source` | SELECT | Source to record |
| `seq1.size` | 4–480 frames | **Seq1 Frames** — loop length |
| `seq1.speed` | −300–300% | **Seq1 Speed** — playback rate. Negative plays the loop backwards |

Three independent sequencers (seq1, seq2, seq3). Each frame is a full-resolution render target; large frame counts consume significant VRAM.

---

### 4.13 Vectorscope (Audio Visualiser)

Real-time audio visualisation as a source texture (source **Scope**). Start it
with **▶ Audio** in Sources › Sound; its controls are in Sources › From the
Signal › Vectorscope. Set **Tap** to Master Out to draw ImWeb's own sound
instead of the microphone.

**Phosphor Beam.** In the line modes (Lissajous, Goniometer, Polar, Phase Space)
the trace behaves like a real tube's beam: slow parts burn bright, fast parts
go faint. Speed is judged against the figure's own average, so a bass figure
and a treble one get the same contrast. Trails fade all the way to black.

| Parameter | Range | Description |
|-----------|-------|-------------|
| `vectorscope.look` | SELECT | **VScope Look** — Phosphor, Rosette, Ember, Mandala. Sets every control below. A loader: not itself saved in Display States (the values it sets are) |
| `vectorscope.mode` | SELECT | Lissajous, Waveform, Goniometer, Polar, FFT, Radial FFT, Spectrogram, Scatter Cloud, Phase Space, 3D Waterfall, Warp Starfield, Oscilloscope |
| `vectorscope.color` | SELECT | Green … Aqua (fixed), **Level** (quiet blue → loud red), **Pitch** (low red → high violet) |
| `vectorscope.beam` | 0–100 % | **VScope Beam** — how much beam speed sets brightness; 0 = the old flat line |
| `vectorscope.spin` | −360–360 °/s | **VScope Spin** — turns the picture (not Spectrogram / 3D Waterfall) |
| `vectorscope.freeze` | toggle | **VScope Freeze** — holds the last sound; Spin and Trail keep going |
| `vectorscope.gain` | 1–200 % | Amplitude scaling (100 % = 4×) |
| `vectorscope.decay` | 0–99 % | **VScope Trail** — trail length |
| `vectorscope.glow` | 0–50 px | **VScope Glow** — bloom around the trace (on the bright parts of the beam) |
| `vectorscope.linewidth` | 0.5–15 px | **VScope Width** — trace thickness |

To play it: put an LFO or the Step Sequencer on Spin, or a MIDI button on
Freeze — freeze a figure, spin it, release.

---

### 4.14 Analog TV

Self-contained 720x480 analog signal simulator.

| Parameter | Type | Range | Description |
|-----------|------|-------|-------------|
| `analog.sourceType` | SELECT | — | Base input to the analog pipeline — see below. |
| `analog.crop43` | TOGGLE | — | Applies hard 4:3 letterboxing to the signal. Defaults on |
| `analog.brightness` | SLIDER | -100–100% | Base signal brightness lift. |
| `analog.contrast` | SLIDER | 0–200% | Signal contrast multiplier. |
| `analog.saturation` | SLIDER | 0–200% | Color burst saturation. |
| `analog.hueOffset` | SLIDER | -180–180° | Signal phase/hue shift. |

#### Signal types (`analog.sourceType`)

Live pictures — **Camera**, **Movie**, **Buffer**, **Noise**, **3D Scene**,
**Draw**, **Output** — feed a real source through the analog pipeline.

Generated test signals — **Snow**, **SMPTE 75%**, **SMPTE 100%**, **Rainbow**,
**Gray Steps**, **Multiburst**, **Crosshatch** — synthesise the classic bars and
patterns.

**Teletext** is the last entry. It is a *signal type of this source*, not a
routable source in its own right: selecting it reveals the **Teletext ▸ page
navigation** panel and forces `analog.crop43` off. Pages are drawn from the
built-in page set, with cursor, sub-page and item-open triggers exposed as
parameters so a page can be navigated from MIDI or the step sequencer. In reader
mode the arrow keys page through and Escape exits.

Headlines (P150) and weather (P400/P401) load as soon as Teletext is selected,
whichever page is showing. The feed menu is split in two. Feeds under **Works
directly** load in any browser: NASA, the New York Times, Wired, Open Culture,
Pitchfork and USGS earthquakes. Feeds under **Needs a proxy** (BBC, RÚV, Yle,
Dezeen and others) are blocked by the browser unless you enter a proxy address
in the **Proxy** field. That address must contain `{url}` and is stored only in
this browser. If a feed can't load, P150 says why. **Weather location** finds a
city by name and sets `teletext.latitude` / `teletext.longitude`, which States
save; P400 shows the place name while those coordinates are unchanged.

---

### 4.15 SDF (Signed Distance Field Raymarcher)

A raymarched 3D field rendered as a source. Shapes are described mathematically
rather than as meshes, so they combine, repeat and deform continuously.
Panel: **Sources ▸ Generators ▸ SDF**. It renders nothing until its **SDF**
toggle (`sdf.active`) is on.

**Looks.** The **Look** menu at the top of the panel (`sdf.look`) loads a
complete, tested setting: Default, Lava Lamp, Crystal Balls, Coral, Lattice,
Video Helix, Bubbles and Amethyst. A Look sets every SDF control and switches
SDF on; it leaves Source, Refract Src and Detail as they are. Crystal Balls
and Bubbles want a picture on **Refract Src**, and Video Helix wants one on
**Source**.

![Six SDF Looks: Lava Lamp, Crystal Balls, Coral, Lattice, Bubbles, Amethyst](img/sdf-looks.jpg)

The panel opens on a short live set — Look, SDF, Speed, Size, Variation,
Morph, Separation, Hue and Glow. Everything else is in the collapsed
sections below it (Shape, Space, Camera, Material, Light, Glow, Glass, Video,
Quality).

![The SDF panel: the live set on top, the other sections collapsed below](img/sdf-panel.png)

**Geometry**

| Parameter | Range | Description |
|-----------|-------|-------------|
| `sdf.active` | TOGGLE | Enable |
| `sdf.shape` | SELECT (13) | Primary shape — Sphere, Box, Torus, Capsule, Hexagonal Prism, Octahedron, Link, Mandelbulb, … |
| `sdf.shapeB` | SELECT (14) | Second shape; "Same as A" mirrors the primary |
| `sdf.opMode` | SELECT | Union / Smooth Union / Subtraction / Intersection |
| `sdf.opAmount` | 0–1 | Blend radius for Smooth Union |
| `sdf.count` | 1–8 | Number of instances |
| `sdf.distance` | 0–5 | Separation between instances |
| `sdf.size` | 0.1–3 | Shape scale |
| `sdf.tile` | TOGGLE | Infinite domain repetition on/off |
| `sdf.repeat` | 1.2–10 | Tile spacing (only meaningful when Tile is on) |
| `sdf.vary` | 0–1 | **Variation** — gives each shape (and, with Tile on, each cell) its own size and place |
| `sdf.morph` | 0–1 | **Morph** — blends each shape into Shape B |
| `sdf.motion` | SELECT | **Motion** — how the shapes move: Orbit / Lissajous / Swarm / Pulse |
| `sdf.warp` | 0–2 | Domain warp amount |
| `sdf.warpMode` | SELECT | **Warp Type** — Ripple, or Organic (a layered, grown-looking surface) |
| `sdf.twist` | −2 – 2 | **Twist** — turns the shapes more the higher they go |
| `sdf.lumaWarp` | 0–2 | Warp driven by source luminance. Bright parts of the picture raise the surface |
| `sdf.speed` | 0–5 | Animation rate |

> **Shape sizing note.** Most shapes sit at a bounding radius between 0.50 and
> 0.73, so they respond comparably to Size, Separation and Count. Two do not:
> **Gyroid** is triply-periodic and has no size of its own — it ignores those
> three controls and reads as a background field rather than an object.
> **Catenoid** flares exponentially, so its y clamp *is* its size control.

**Camera**

| Parameter | Range | Description |
|-----------|-------|-------------|
| `sdf.orbitX` | 0–360° | Orbit azimuth |
| `sdf.orbitY` | -180–180° | Orbit elevation |
| `sdf.camDist` | 0.5–20 | Camera distance from origin |
| `sdf.moveX` / `moveY` / `moveZ` | -5–5 | Translate the field |
| `sdf.fov` | 20–120° | Vertical field of view (default 74° reproduces the original fixed framing) |
| `sdf.depthRange` | 0.25–8 | Depth normalisation range for the SDF Depth output |

> Replaces the older Cartesian `sdf.camX/camY/camZ` eye. Projects saved before
> the change are migrated on load.

**Fractal folds (KIFS)**

| Parameter | Range | Description |
|-----------|-------|-------------|
| `sdf.kifsIter` | SELECT 0–5 | Fold iterations; 0 disables |
| `sdf.kifsAngle` | 0–360° | Fold rotation |
| `sdf.kifsScale` | 0.5–2 | Per-iteration scale |
| `sdf.kifsOffset` | 0–2 | Per-iteration offset |

**Surface & texture**

| Parameter | Range | Description |
|-----------|-------|-------------|
| `sdf.texSrc` | SELECT (every source) | Texture source; "FG Layer" follows the foreground |
| `sdf.texBlend` | 0–1 | Texture vs. shaded surface mix. The picture wraps all the way round each shape |
| `sdf.refractSrc` | SELECT (every source) | Refraction source; "BG Layer" follows the background |
| `sdf.refract` | 0–1 | Refraction amount |
| `sdf.glassSolid` | 0–1 | **Solid Glass** — bends the picture through the whole shape, so a ball shows the background small and upside down, and Hue/Sat tint the thick parts more than the thin. Needs Refract above 0 |
| `sdf.dispersion` | 0–1 | **Dispersion** — splits the refracted picture into colour fringes. Needs Refract above 0 |
| `sdf.fresnel` | 0–1 | Edge-facing reflectivity |
| `sdf.hue` / `sat` / `val` | 0–360° / 0–1 / 0–1 | Surface colour |
| `sdf.lumaThresh` | 0–1 | Luminance threshold for source-driven effects |
| `sdf.ao` | 0–1 | Ambient occlusion strength |

> **Hue, Sat and Val tint the shaded surface, not the texture.** At the default
> `texBlend` of 0.8 the texture dominates and the tint is nearly invisible —
> lower Tex Blend to see them.

**Glow & reflection**

| Parameter | Range | Description |
|-----------|-------|-------------|
| `sdf.glow` | 0–1 | Aura strength |
| `sdf.glowSize` | 0.02–2 | Aura falloff distance |
| `sdf.glowHue` / `glowSat` / `glowVal` | 0–360° / 0–1 / 0–1 | Aura colour stop 1 |
| `sdf.glowHue2` / `glowSat2` / `glowVal2` | 0–360° / 0–1 / 0–1 | Aura colour stop 2 |
| `sdf.glowEnv` | 0–1 | Modulate the aura by the surrounding image |
| `sdf.envAmt` | 0–1 | Environment mirror amount |
| `sdf.selfReflect` | 0–1 | Second-bounce self-reflection |
| `sdf.reflectAmt` | 0–1 | Reflection strength |
| `sdf.reflectRange` | 1–20 | Reflection march distance |
| `sdf.reflectDetail` | 0.1–1 | Reflection step resolution |

**Lighting & quality**

| Parameter | Range | Description |
|-----------|-------|-------------|
| `sdf.lightAz` | 0–360° | Key light azimuth |
| `sdf.lightEl` | -90–90° | Key light elevation |
| `sdf.shadow` | 0–1 | **Shadow** — lets shapes shade each other |
| `sdf.rscale` | 0.25–1 | Render scale — the main performance control |
| `sdf.steps` | 32–256 | Raymarch step budget |

---

### 4.16 Rutt-Etra Scan Processor

A modern reading of the Rutt/Etra scan processor: each scanline of the source is
displaced in Z by its brightness and drawn as a beam in 3D.
Panel: **Sources ▸ Generators ▸ Rutt-Etra**. It renders nothing until its
**Rutt-Etra** toggle (`rutt.active`) is on.

| Parameter | Range | Description |
|-----------|-------|-------------|
| `rutt.active` | TOGGLE | Enable |
| `rutt.source` | SELECT | Input source |
| `rutt.shape` | SELECT | Plane / Sphere / Cylinder / Torus / Catenoid / Helicoid / Gyroid |
| `rutt.lines` | 16–480 | Scanline count |
| `rutt.zgain` | -2–2 | Brightness → Z displacement; negative inverts |
| `rutt.zcurve` | 0.1–4 | Gamma on the displacement response |
| `rutt.zpivot` | 0–1 | Brightness value that maps to zero displacement |
| `rutt.drawMode` | SELECT | Lines / Points / Both |
| `rutt.thickness` | 0.5–8 | Beam width |
| `rutt.pointSize` | 0.5–16 | Dot size in Points mode |
| `rutt.hue` | 0–360° | Tint hue |
| `rutt.sat` | 0–1 | Tint amount |
| `rutt.colorAmt` | 0–1 | How much source colour survives the tint |
| `rutt.angle` | 0–360° | Orbit azimuth |
| `rutt.elev` | -180–180° | Orbit elevation |
| `rutt.moveX` / `moveY` / `moveZ` | -2–2 | Translate the lattice |
| `rutt.dist` | 1–10 | Camera distance |
| `rutt.rise` | 0–2 | Attack time of the per-line follower |
| `rutt.fall` | 0–2 | Release time of the per-line follower |
| `rutt.decay` | 0–0.98 | Frame persistence |
| `rutt.bleed` | 0–4 | Horizontal spread between neighbouring lines |

> Beam width saturates at high line counts — at 120 lines the lattice already
> fills the frame, so Beam reads as a small change. Its effect is close to
> linear around 8–16 lines.

---

### 4.17 Warp Tape

A rolling buffer that records the source over time and lets you scrub or smear
across the recorded axis — a tape head over a time-image.
Panel: **Sources ▸ From the Signal ▸ Warp Tape**.

| Parameter | Range | Description |
|-----------|-------|-------------|
| `vwarp.active` | TOGGLE | Enable |
| `vwarp.source` | SELECT | Input source |
| `vwarp.axis` | SELECT | Time (X) / Picture (Y) |
| `vwarp.flip` | TOGGLE | Reverse the read direction |
| `vwarp.mix` | 0–1 | Dry/wet against the source |
| `vwarp.bufsize` | SELECT | 480 cols (8 s) / 960 cols (16 s) / 1920 cols (32 s) |
| `vwarp.speed` | 1–8 | Write rate |
| `vwarp.anchor` | 0–1 | Fixed point of the read window |
| `vwarp.pos` | 0–1 | Read position along the tape |
| `vwarp.span` | 0.01–1 | Width of the read window |
| `vwarp.clear` | TRIGGER | Zero the tape |

**It is not a slit-scan**, despite the historical name. A slit-scan takes one
fixed source column and spreads it across every output column — that is the Slit
Scan Buffer (§4.8), which remaps *space*. The Warp Tape writes one column of
video per frame at a moving head and reads the whole tape as a frame, so output
column X shows source column X as it was *(writeIdx − X)* frames ago. Static
content passes through untouched; moving content shears.

**Why it coexists with Time Displace (§4.18).** They overlap, and neither should
absorb the other. The Warp Tape stores one *column* per time step, so ~8 MB buys
1920 time steps at full resolution. Time Displace stores a whole *frame* per step
because its delay map is arbitrary per-pixel, so 120 frames at 640×480 costs
~147 MB. For an axis-aligned monotonic gradient the tape is ~18× cheaper and
sharper; for a radial or noise-driven map it cannot express the map at all. The
tape is the fast path, the ring is the general case.

> **The retired `vasulka.*` parameters.** An older, unrelated shader effect used
> the `vasulka.` namespace (`vasulka.active`, `freqh`, `freqv`, `amph`, `ampv`,
> `phase`, `freq2`, `amp2`, `color`). It is **deprecated and not reachable**: it
> is commented out of `DEFAULT_FX_ORDER` and has no panel, so the parameters
> exist but nothing in the running app sets them or renders them. The handler is
> kept only so a saved preset that references it does not crash on load. Its job
> — temporal slit-scan — is done by the Warp Tape and by Time Displace. Do not
> map controllers to `vasulka.*`; the namespace to use is `vwarp.*` above.

---

### 4.18 Time Displace

Listed in source menus as **Time Displace**. Displaces each pixel *in time* rather than in space: a map image selects how far
back into a captured frame buffer each pixel reads.
Panel: **Sources ▸ From the Signal ▸ Time Displace**.

| Parameter | Range | Description |
|-----------|-------|-------------|
| `td.enabled` | TOGGLE | Enable |
| `td.captureSource` | SELECT | Source recorded into the delay buffer |
| `td.mode` | SELECT | Shear X / Shear Y / Warp Line / Shear X Sym / Shear Y Sym / Radial / Noise |
| `td.bufferResolution` | SELECT | 320×240 / 640×360 / 640×480 / Native |
| `td.upscaleFilter` | SELECT | Nearest / Linear |
| `td.maxDelay` | 1–119 | Deepest reachable frame |
| `td.delayCurve` | 0.1–4 | Gamma mapping map value → delay |
| `td.direction` | SELECT | Forward / Backward |
| `td.scanPosition` | 0–1 | Scan line position (X) |
| `td.scanPosY` | 0–1 | Scan line position (Y) |
| `td.scanWidth` | 0–1 | Scan band width |
| `td.invertMap` | TOGGLE | Invert the delay map |
| `td.angle` | 0–360° | Scan angle |
| `td.mapSource` | SELECT | Image used as the delay map |
| `td.mapAmount` | 0–1 | Map influence |

> Buffer resolution is the dominant memory cost here — Native holds 120 full-size
> frames. Drop to 640×360 first if you are tight on VRAM.

#### Volume (source 34)

Listed in source menus as **Volume**, panel **Sources ▸ From the Signal ▸ Volume**. The same
120-frame buffer, treated as a block of video in (x, y, time), the "Time/Energy
Object". It can be viewed two ways:

- **Slice**: a flat cut through the block at any angle, like an MRI scan.
  **Axial** is the frame at one moment (Time pos 0 = now). **Coronal** tilts the
  cut so time runs down the screen: each row is one moment, the classic
  slit-scan / photo-finish picture. **Sagittal** puts time across the screen.
  Any angle in between is an oblique cut. Put an LFO on *Cut pitch* and the cut
  tilts smoothly from "now" into the past.
- **Volume**: the block itself, seen by a camera that orbits it. The front face
  is the newest frame, the sides are slit-scans of the frame's edges, the top is
  the history of its top row. **Cut open** removes the camera's side of the cut
  plane, so the exposed face is exactly the Slice picture (the CT view).

Volume has **its own** 120-frame recording, separate from Time Displace. **Vol src**
picks what it records (any source, including the output or Volume itself for
feedback), **Freeze** holds the history still while the camera, cut and key keep
working on it, and **Rec speed** records only that fraction of frames: 25% keeps
8 seconds instead of 2. The recording is allocated the first time Volume is
routed, so an unused Volume costs no memory.

**Camera by hand.** In Touch Mode *Camera* (the default), while the Volume view is
on screen, the canvas gestures drive the Volume's camera instead of the 3D scene:
drag to orbit (a flick keeps it turning), wheel or trackpad pinch to zoom,
right-drag to pan, and on touch one finger orbits and two pinch. **Reset view**
puts the camera back; it is first in the Camera section. **If the picture goes
black:** press *Cam reset*. Zooming far out leaves a speck, and *Cut away* with the
camera on the wrong side of the cut removes the whole object, which is correct
but easy to do by accident. The same mouse gestures work on the **second-screen output
window**: it forwards its drags and wheel to the main window, so the projector
picture can be orbited directly. Drags that start on a projection-mapping handle or
the toolbar stay with the mapping. The camera glides rather than jumps (*Camera smooth*), and
all of its controls sit together in the **Camera** subsection, apart from the
cut's own angles.

| Parameter | Range | Description |
|-----------|-------|-------------|
| `vol.source` | SELECT | What the Volume records (any source) |
| `vol.freeze` | TOGGLE | Stop recording; the frozen block stays sculptable |
| `vol.speed` | 1–100 % | Fraction of frames recorded: lower = longer, more stretched history |
| `vol.bufRes` | SELECT | Recording resolution: 320×240 / 640×360 / 640×480 / Native (VRAM = w×h×4×120) |
| `vol.view` | SELECT | Volume (default) / Slice |
| `vol.shape` | SELECT | Box / Cylinder (each frame a disc) / Sphere / Tunnel (older frames shrink) / Ring (time runs round a circle; newest meets oldest at the front). Volume view |
| `vol.axial` `vol.coronal` `vol.sagittal` | TRIGGER | **Front cut** (one moment) / **Top cut** (rows through time) / **Side cut** (time across). They only set the angles |
| `vol.pitch` | 0–360° | **Tilt ↕**: the picture's up–down runs into time (90° = Top cut) |
| `vol.yaw` | 0–360° | **Turn ↔**: the picture's left–right runs into time (270° = Side cut, newest on the right) |
| `vol.roll` | 0–360° | **Spin**: the cut in its own plane |
| `vol.time` | 0–100 % | **Time**: where the cut sits, 0 = now, 100 = oldest recorded |
| `vol.cx` `vol.cy` | 0–100 % | Cut centre across the frame |
| `vol.zoom` | 25–400 % | Slice magnification |
| `vol.depth` | 10–400 % | How deep the block is, relative to the frame height |
| `vol.edge` | SELECT | Black / Clamp / Mirror outside the block (Slice) |
| `vol.blend` | TOGGLE | Crossfade neighbouring frames; off shows the time steps |
| `vol.render` | SELECT | Solid (opaque block) / Glow (bright motion becomes tubes, dark becomes clear) / Max (brightest along the view) / Average (time smear) |
| `vol.cut` | TOGGLE | **Cut away**: remove everything between the camera and the cut, so you look into the object at the cut surface (Volume view) |
| `vol.autoTurn` | −60–60 °/s | **Auto turn**: the camera slowly circles the object by itself (default 0 = still; try 5). Dragging still works while it turns; Cam reset zeroes the accumulated turn |
| `vol.camYaw` `vol.camPitch` | ° | *Camera turn* / *Camera tilt*: the camera circling the block (drag the output). An LFO on *Camera turn* spins it |
| `vol.camZoom` | 25–400 % | *Camera zoom* (wheel / pinch) |
| `vol.panX` `vol.panY` | ±300 % | Camera pan in half-view-heights (right-drag). Dragging stops with the object's centre at the edge of the view, so it cannot be lost off screen |
| `vol.resetCam` | TRIGGER | *Reset camera*: turn 35°, tilt 20°, zoom 100 %, no pan |
| `vol.camSmooth` | 0–1 s | How long the camera takes to glide to where the controls put it. Smooths mouse, touch, MIDI and LFOs alike; 0 = immediate |
| `vol.fov` | 0–120° | *Camera persp*: perspective strength at constant framing; 0 = orthographic (straight front / side / top views) |
| `vol.threshold` `vol.density` | 0–100 % | Glow: brightness where opacity starts, and how fast it builds |
| `vol.steps` | 16–1024 | Ray samples across the block (Glow / Max / Average). Cost scales with it |
| `vol.res` | SELECT | Volume view resolution: Quarter / Half / Full |
| `vol.box` | TOGGLE | **Frame**: draw the outline of the object's bounds (Camera section) |
| `vol.key` | SELECT | Off / Luma / Chroma / Both: which parts of the history are material |
| `vol.keyBlack` `vol.keyWhite` `vol.keySoft` | 0–100 % | Luma key: keep the brightness band between Black and White |
| `vol.keyHue` `vol.keyRange` `vol.keyHueSoft` | °, % | Chroma key: remove this hue (grey survives, as in the output keyer) |
| `vol.keyInvert` | TOGGLE | Swap kept and removed: carve the subject out, or keep only the keyed hue |
| `vol.shade` | TOGGLE | Light the keyed Solid surface so it reads as a form |

**Sculpting with the key.** With **Vol key** on, the block is no longer a box:
only the keyed-in parts of each frame are solid. In **Solid** the camera sees the
surface of what moved, swept through time. A figure becomes a tube in its own
outline, and a hand wave becomes a fan. **Glow** lets only the keyed parts glow,
and **Max / Average** count only them. Keyed-out areas are transparent, so with
the output keyer's *Alpha* mode the sculpture stands on the background layer.
The key works on the stored frames as they are read, so changing it reshapes
the whole history at once, and Time Displace (which shares the frames) is unaffected.

> Measured at 820×450 (Vol res Half of a ~1640×900 output) on an Intel UHD 630:
> Solid box 0.7 ms, Solid Cylinder/Ring ~2–3 ms, keyed Solid ~5 ms, Glow ~6 ms,
> Max/Average ~13 ms, and **Average zoomed in until the object fills the screen
> 43 ms**: every pixel then walks through all 120 frames. If the frame rate drops,
> use Solid, zoom out, or set Vol res to Quarter.
>
> Solid costs about as much as Slice: one lookup per pixel. Glow, Max and Average
> step through the whole block, so Ray steps × resolution is the cost. Lower
> *Vol res* first. The Volume view needs WebGL2 array textures; on the fallback
> path the source shows the Slice and says so in the console.

---

### 4.19 Mix Buses (×3)

Three independent mixers, available as sources **Mix 1**, **Mix 2** and **Mix 3**.
Each takes two freely chosen sources and combines them. A bus is a real node in
the graph, not a deck crossfader — either input can be any source, including
another bus.

Bus 1 uses the bare `mix.` prefix; buses 2 and 3 use `mix2.` and `mix3.` with
identical controls.

| Parameter | Range | Description |
|-----------|-------|-------------|
| `mix.srcA` | SELECT | First input — any source |
| `mix.srcB` | SELECT | Second input — any source |
| `mix.mode` | SELECT | Crossfade / Add / Multiply / Luma Mask / Displace |
| `mix.xfade` | 0–1 | A↔B blend position |
| `mix.dispAmt` | 0–1 | Displacement strength in Displace mode |
| `mix.maskLo` | 0–1 | Luma Mask lower threshold |
| `mix.maskHi` | 0–1 | Luma Mask upper threshold |

**Ordering.** Each bus is double-buffered, which gives one consistent rule: a
later bus reading an earlier one sees **this** frame; an earlier bus reading a
later one — or a bus reading itself — sees **last** frame. Self-routing is
therefore legal and produces a one-frame feedback loop rather than an error.

Buses allocate their render targets lazily, so a project that routes no bus
costs no VRAM.

---

### 4.20 Depth Companions

Two sources expose depth rather than colour, for routing into displacement,
keying or the mix buses:

| Source | Description |
|--------|-------------|
| **3D Depth** | Depth of the 3D Scene: near is bright, far is dark, the background black. The grey range is stretched over the scene's own depth, front to back, so it reads the same however far the camera stands. **DepthMode** Normals shows which way each surface faces instead |
| **SDF Depth** | Depth of the SDF field, normalised by `sdf.depthRange` |

---

## 5. Signal Path & Effects

### 5.1 Signal Path Order

```
FG Source → FG Colour Correction
BG Source → BG Colour Correction
DS Source
          ↓
     TransferMode (FG + BG composite)
          ↓
     Displacement (DS as offset map)
          ↓
     WarpMap (UV distortion)
          ↓
     Keyer (luma + chroma alpha)
          ↓
     Blend (motion persistence / feedback)
          ↓
     ColorShift (hue rotation)
          ↓
     Post-FX Chain (reorderable):
       Kaleidoscope → Levels → QuadMirror → Pixelate →
       Edge → RGBShift → Posterize → Solarize →
       Film Grain → Bloom → Vignette → WhiteBal →
       PixelSort → Video Delay
          ↓
     LUT (3D colour grade)
          ↓
     Interlace
          ↓
     Fade
          ↓
     Output Canvas
```

### 5.2 Layer Routing

![The Layers section of the Mix tab with its controls numbered](img/layers-section.png)

| | Control | What it does |
|---|---------|--------------|
| **1** | Foreground source | The picture on top |
| **2** | Foreground blend mode | How the foreground meets the background (Copy, Screen, Difference…) |
| **3** | Blend Amt | A three-stop crossfade: 0 % = background alone, 50 % = the blend at full strength, 100 % = foreground alone |
| **4** | Background source | The picture underneath |
| **5** | DisplaceSrc | The picture that pushes the others around (§5.5) |

Three routing layers feed the pipeline:

| Layer | Parameter | Description |
|-------|-----------|-------------|
| **FG** | `layer.fg` | Foreground source |
| **BG** | `layer.bg` | Background source |
| **DS** | `layer.ds` | Displacement source (grayscale) |

Each layer can take any of the **37 sources**, listed in the dropdown in four
groups plus the mix buses (the menu labels, in menu order):

| Group | Sources |
|-------|---------|
| **Live In** | Camera, Sound |
| **Media** | Movie A, Movie B, Stills Buffer, AI Depth, BG1, BG2 |
| **Generators** | Color 1, Color 2, Noise, Particles, SDF, SDF Depth, Text, Draw, Growth, 3D Scene, 3D Depth, Analog TV, Rutt-Etra, Shader Code |
| **From the Signal** | Output (feedback), Video Delay, RGB Delay, Motion Extraction, Time Displace, Volume, Slit Scan, Frame Seq 1, Frame Seq 2, Frame Seq 3, Vectorscope, Warp Tape |
| **Mix** | Mix 1, Mix 2, Mix 3 |

The list is append-only: a saved State stores a source as its position in the
internal list, so new sources are always added at the end (Growth = 33,
Volume = 34, Shader Code = 35, AI Depth = 36, Splat World = 37) and never
re-number older ones.

**AI Depth** is the depth of whatever the Stills Buffer is showing — white is
near, black is far. **Reimagine (AI)** (under the Stills Buffer) makes one for
each image it brings back, in the browser and free (Depth Anything V2 Small;
the first use downloads the model once, about 50 MB). It crossfades with the
buffer, so it always matches the picture. Use it as Rutt-Etra's source, as the
3D material's **T-Disp Source**, as **DisplaceSrc**, or as a key. The
**Relief (3D)** Look sets up the 3D version for you. A slot with no depth map
reads black (flat). Turn **Depth** off in the Reimagine panel to skip it.

**Send** in the Reimagine panel picks what the AI sees: **Screen** (the whole
output, so each image builds on the last), **Camera**, or **Buffer** (the Stills Buffer
image on show). Camera and Buffer send a flat picture, which keeps a
3D Look's turning plane out of the next image — Relief (3D) uses Camera.

**Director** turns your prompt into a theme: the text AI chosen in AI settings
(⚙) writes each next prompt, one step further along a journey inside it, and
shows it under the prompt box. **NewPromptEvery** sets how many images share
one prompt. **Every** counts from when a request is sent; **InFlight 2** lets
two requests be out at once for a model slower than Every (up to twice the
cost).

**Morph** (0–100 %, default 50) makes a fade between two images that both have
a depth map move through depth: near things change first, the background
follows, and the surface swells a little in between. It is free and runs in
the browser. A Morph fade waits up to 4 s for the new image's depth map before
it starts. 0 gives the plain crossfade, and so does a slot with no depth map.
It applies to any Stills Buffer fade, by hand (FrameBlend) or by Reimagine.

**DepthOn** picks where the depth model runs. **CPU** (the default) takes about
10 s per image, but the picture stays smooth. **GPU** takes about 2 s, but the
picture stalls for about a second while it works, because the model and the
picture share the graphics chip. A Morph fade waits for the depth map (up to
15 s on CPU, 4 s on GPU).

![The Reimagine panel: prompt, model, Look menu, Send, Every, Fade, Morph, Depth, and Splat World below](img/reimagine-panel.png)

*The Reimagine panel, here after loading the **Splat world** Look.*

**Splat World** (source 37) turns the Stills Buffer image on show into a 3D
world: every pixel becomes a soft point, pushed out to the distance its AI
Depth map gives, and a camera drifts slowly through it. At rest the points
line up exactly with the flat picture; as the camera moves, near things slide
against the background, and holes open behind them (one image cannot show
what is hidden). During a fade each point flows from its place in the old
world to its place in the new one, near points first by **Morph**. The
**Splat world** Look sets it up. Its controls, under *Splat World* in the
Reimagine panel:

| Parameter | Type | Description |
|-----------|------|-------------|
| `splat.relief` | CONTINUOUS 0–100 % | How deep the world is (0 = flat) |
| `splat.sway` | CONTINUOUS 0–30° | How far the camera swings around the middle of the world |
| `splat.speed` | CONTINUOUS 0–0.5 Hz | **DriftSpeed** — how fast it swings |
| `splat.orbit` | CONTINUOUS −180–180° | Turn around the middle of the world (180° = from behind) |
| `splat.tilt` | CONTINUOUS −80–80° | Look from above or below |
| `splat.dolly` | CONTINUOUS −100–100 % | Move in (100 % = in the middle of the world) or back out |
| `splat.fly` | CONTINUOUS 0–100 % | Fly into the world and back out, at DriftSpeed |
| `splat.size` | CONTINUOUS 25–300 % | **PointSize** — larger closes holes, smaller looks grainier |
| `splat.density` | SELECT Low/Mid/High | Number of points (Low if the frame rate drops) |
| `splat.draw` | SELECT Points/Surface | **Draw** — Surface is the same world and camera as one closed skin with the image at full resolution, stretching over the holes Points leaves behind near things |
| `splat.scatter` | CONTINUOUS 0–100 % | **Scatter** — releases the points into a strange attractor. Back at 0 they come home — to the *next* image if a fade ran while they were out, so one picture dissolves and another assembles |
| `splat.shape` | SELECT | **Shape** — Thomas, Aizawa, Lorenz, Rössler, Lattice or Rucklidge (the same forms as 3D ▸ Shatter) |
| `splat.flow` | CONTINUOUS 0–200 % | **Flow** — how fast the points travel along the form |
| `splat.fadeScatter` | CONTINUOUS 0–100 % | **FadeScatter** — the fade itself scatters the points, out as one image leaves and home as the next arrives. It follows FrameBlend, so a FrameBlend held part-way holds the points out |

While points are out, the world is drawn as Points whatever **Draw** says. The
form sits where the camera orbits, so Orbit, Dolly and Fly go around and
through it. Two more Looks set these up: **Surface world** and **Dissolving
world**.

![One still four ways: its AI Depth map, Splat World as points seen from the side, the same as a Surface, and the points beginning to scatter](img/splat-world.jpg)

*One camera still. Its depth map and Splat World need no paid AI request:
the depth is made in the browser.*

#### Mirroring

| Parameter | Type | Description |
|-----------|------|-------------|
| `mirror.fg` | TOGGLE | **Mirror FG** — horizontally flip the Foreground layer |
| `mirror.bg` | TOGGLE | **Mirror BG** — same for Background |

Mirroring per *layer* means it applies to whatever that layer is routed to. The
older per-source toggles — `mirror.camera`, `mirror.movie`, `mirror.buffer` — are
labelled **(legacy)** in the panel and kept only so pre-existing states keep
rendering as they did. Use the layer toggles for new work.

### 5.3 Per-Layer Colour Correction

Applied to FG and BG independently before compositing.

| Parameter | Range | Description |
|-----------|-------|-------------|
| `fg.hue` | 0–360° | Hue shift |
| `fg.sat` | 0–100% | Saturation (0 = greyscale) |
| `fg.bright` | 0–100% | Brightness |
| `fg.opacity` | 0–100% | Opacity |

(Same parameters exist for `bg.*`)

### 5.4 TransferMode

Composite FG over BG using a blend mode.

| Parameter | Type | Description |
|-----------|------|-------------|
| `layer.fg.blend` | SELECT | **FG Blend** — how FG combines with BG. `Copy` bypasses the blend entirely (FG replaces BG) and ignores Blend Amt |
| `layer.fg.blendAmount` | 0–100 % | **Blend Amt** — three-stop crossfade: 0 % = BG alone, 50 % = the blend at full strength (default), 100 % = FG alone |
| `layer.bg.blend` | SELECT | **BG Self-process** — blends BG against *itself*, not against FG |
| `layer.bg.blendAmount` | 0–100 % | **Self-proc Amt** — depth of the self-process |

All four take the same 22 modes:

**Copy** · **XOR** · **OR** · **AND** — the bit-level operations, and the ones
that give the instrument its Image/ine character.

**Multiply** · **Screen** · **Add** · **Subtract** · **Difference** ·
**Exclude** · **Divide** — arithmetic.

**Overlay** · **Hardlight** · **Softlight** · **Dodge** · **Burn** ·
**PinLight** · **VividLight** — contrast blends.

**Hue** · **Saturation** · **Color** · **Luminosity** — component blends, which
take one attribute from FG and the rest from BG. They follow the Photoshop /
W3C definitions: brightness is perceptual luma, and colour strength is carried
as it is, so a faint tint stays faint — Luminosity puts a live camera into a
pale painting without the paper's tints turning neon.

`layer.bg.blend` is worth singling out: it is a *self-process*, so it operates on
the Background layer alone. It is how you get a layer to chew on itself without
spending the FG slot on a copy of it.

---

### 5.5 Displacement

Warp the image using the DS layer as an offset map.

| Parameter | Range | Description |
|-----------|-------|-------------|
| `displace.amount` | 0–100% | Overall strength |
| `displace.angle` | 0–360° | Direction of displacement vector |
| `displace.offset` | 0–100% | Global offset (all pixels shifted) |
| `displace.rotateg` | TOGGLE | Map grayscale value → angle |
| `displace.edge` | SELECT | **Edge** — what shows where displacement pushes the picture past the frame: Mirror (fold back, default) / Wrap (re-enter from the far side — invisible on a tiling source such as Noise › Tile) / Clamp (repeat the border row: streaks) / Black. A displace source that is nearly flat shifts the whole frame, so some edge always shows |
| `displace.warp` | SELECT | Warp mode — off / H-Wave / V-Wave / Radial / Spiral / Shear / Pinch / Turb / Rings / Custom |
| `displace.warpamt` | 0–200% | Warp map strength |
| `displace.warpFade` | 0–1 | Fade the warp field towards flat |

---

### 5.6 WarpMap Editor

An interactive 128×128 displacement texture editor. Access via **Mix ▸ Displacement Map Editor**.

**Grid:** 24 columns × 18 rows of control points.

**Tools:**

| Tool | Action |
|------|--------|
| PUSH | Drag to deform (Gaussian falloff) |
| SMOOTH | Average with neighbours (Laplacian blur) |
| ERASE | Restore towards zero displacement |

**Presets (algorithmic):** H-Wave, V-Wave, Radial, Pinch, Spiral, Shear, Random

**Save/Load:** Stored to browser localStorage. Slot 9 in the warp selector (Custom) outputs the editor's active texture.

Control point dots are colour-coded by displacement magnitude: displaced points glow cyan-to-warm; undisplaced points are dim.

#### Warp drawing

The warp field can be drawn directly, on three surfaces that share one brush:
the mini editor, dragging on the main canvas, and the `warpDrawX`/`warpDrawY`
parameters under controller automation.

| Parameter | Range | Description |
|-----------|-------|-------------|
| `displace.warpDrawRadius` | 2–50 | Brush radius, shared by all three surfaces |
| `displace.warpDrawAmt` | 0–200% | Brush strength, shared by all three surfaces |
| `displace.warpDrawX` | 0–100% | Brush X position — drive from a controller to draw automatically |
| `displace.warpDrawY` | 0–100% | Brush Y position |
| `displace.warpDrawFixed` | TOGGLE | Lock the stroke direction instead of following movement |
| `displace.warpDrawAngle` | 0–360° | Direction used when Fixed Dir is on |
| `displace.warpSlot` | SELECT (17) | Custom map slot, — plus 1–16 |
| `displace.warpSlotFade` | 0–10 | Seconds for a drawn slot to decay back to flat; 0 holds indefinitely |
| `displace.warpPreset` | SELECT | — / H-Wave / V-Wave / Radial / Pinch / Spiral / Shear / Random / Reset |

Radius and Strength are single shared parameters — the editor's sliders are
views onto them, so changing radius in the mini editor also changes the brush on
the main canvas.

> **Slot vs. Preset in saved states.** `warpPreset` **is** captured by Display
> States: the eight shapes live in code, so an index means the same thing on any
> machine. `warpSlot` is **not** captured — slot *contents* live in per-origin
> browser storage, so a saved index would recall a different map on another
> machine, or even on another port. Save a drawn map you want to keep as part of
> the project rather than relying on the slot number.

---

### 5.7 Keyer

Alpha generation from image luminance or colour.

#### Luminance Keyer

| Parameter | Range | Description |
|-----------|-------|-------------|
| `keyer.active` | TOGGLE | Enable |
| `keyer.white` | 0–100% | Upper brightness threshold |
| `keyer.black` | 0–100% | Lower brightness threshold |
| `keyer.softness` | 0–100% | Alpha feathering |
| `keyer.extkey` | TOGGLE | Key from an external source instead of FG brightness |
| `keyer.keysrc` | SELECT | **Which** source supplies that external key. Defaults to `DS Src`, which is the old `extkey` behaviour; any source in the list can be chosen instead |
| `keyer.rawkey` | TOGGLE | Key the raw FG, before per-layer colour correction |
| `keyer.alpha` | 0–1 | Alpha multiplier |
| `keyer.alpha_inv` | TOGGLE | Invert alpha |
| `keyer.alpha_emissive` | TOGGLE | Treat alpha as emissive — keyed-out areas add light rather than cutting a hole |
| `keyer.and_displace` | TOGGLE | Key after displacement pass |

**The keyer is where transparency comes from.** Layers in ImWeb do not composite
by alpha — `BLEND` is `mix(curr, prev, amount)` — so the keyer is the only stage
that can make part of a picture disappear. `keyer.keysrc` is what makes that
useful: point it at **Motion Extraction** (§5.10) and only the moving part of a
layer survives; point it at Noise, a mix bus, or a depth companion for anything
else.

#### Chroma Keyer

| Parameter | Range | Description |
|-----------|-------|-------------|
| `keyer.chroma` | TOGGLE | Enable chroma key |
| `keyer.chromahue` | 0–360° | Target hue (e.g. 120° for green screen) |
| `keyer.chromarange` | 0–100% | Hue range tolerance |
| `keyer.chromasoft` | 0–100% | Edge softness |

Click the colour swatch in the Keyer section to pick the chroma hue visually.

---

### 5.8 Blend (Motion Persistence & Feedback)

Mix the current frame with previous frames, with a transform applied to the
recirculated frame before blending. Lives in the **Effects** tab, in the
**Blend & Feedback** section.

#### Blend and loop transform

| Parameter | Range | Description |
|-----------|-------|-------------|
| `blend.active` | TOGGLE | Enable |
| `blend.amount` | 0–100% | Mix with previous frame |
| `feedback.active` | TOGGLE | Enable the loop transform |
| `feedback.hor` | 0–100% | Horizontal pan of previous frame |
| `feedback.ver` | 0–100% | Vertical pan |
| `feedback.scale` | 0–100% | Scale change (100% = 1.5×) |
| `feedback.rotate` | −180–180° | Rotation of previous frame |
| `feedback.zoom` | 0–100% | Zoom (for infinite zoom effects) |
| `feedback.centerx` | 0–100% | **FBCenterX** — origin the zoom/rotate turn about |
| `feedback.centery` | 0–100% | **FBCenterY** — same, vertically |

At 100% blend with `feedback.zoom` > 0 and `feedback.rotate` > 0 you get
infinite tunnel / spiral effects. Moving the centre off 50/50 makes the tunnel
run into a corner instead of the middle of frame.

#### Loop shaping

Everything below acts on the **recirculated frame only**, before it is blended
with the live one. That distinction is the whole point: `output.fade` and
`output.colorshift` already sit inside the loop, so they can damp or tint a
trail — but only by damping or tinting the live picture along with it. These
do it to the trail alone.

| Parameter | Range | Description |
|-----------|-------|-------------|
| `feedback.decay` | 0–100% | **FBDecay** — attenuation per pass. 100% is ×1, no attenuation. Below 100% the trail dies out on its own instead of accumulating until it eats the picture |
| `feedback.blur` | 0–100% | **FBBlur** — softens the trail each pass, so it diffuses as it ages |
| `feedback.hue` | −180–180° | **FBHue** — rotates the trail's hue per pass, giving rainbow decay |
| `feedback.edge` | SELECT | **FBEdge** — Clamp / Mirror / Wrap / Black. What the transform samples when it reaches off-frame |
| `feedback.mirror` | SELECT | **FBMirror** — Off / H / V / Both, applied to the recirculated frame |
| `feedback.mode` | SELECT | **Feedback Mode** — how the trail combines with the live frame: Off, XOR, OR, AND, Multiply, Screen, Add, Difference, Exclude, Overlay, Hardlight, Softlight, Dodge, Burn, Subtract, Divide, PinLight, VividLight, Hue, Saturation, Color, Luminosity |

**`feedback.decay` is the control to reach for first** when feedback runs away.
Every default in this group is the identity — decay 100%, centre 50/50, Clamp,
blur 0, hue 0, mirror Off — so old states, banks and `.imweb` files render
pixel-identically to before these existed.

---

### 5.9 ColorShift

| Parameter | Range | Description |
|-----------|-------|-------------|
| `output.colorshift` | 0–100% | Hue rotation (0=none, 100=full 360° rotation) |

---

### 5.10 Post-FX Chain

The following effects run in sequence after the main composite. Their order can be changed by dragging nodes in the Signal Path display.

![One camera picture four ways: untouched, Kaleidoscope 6, Rutt-Etra scan lines, and a 3D knot leaving feedback trails](img/effects-examples.jpg)

*What a few controls do to a picture. Top: the camera, then **Kaleidoscope**
at 6. Bottom: the same camera through the **Rutt-Etra** source (§4.16), and a
3D knot with **Blend** on and **Feedback Mode** Screen (§5.8). Feedback needs
somewhere dark in the picture for its trails to show.*

#### Chain-wide controls

| Parameter | Type | Description |
|-----------|------|-------------|
| `effect.enable` | TOGGLE | **All FX** — master bypass for the whole chain. Default on |
| `effect.clearall` | TRIGGER | **Clear All FX** — reset every effect parameter to its default |

**All FX is a bypass, not a mute.** Every parameter keeps its value and the chain
keeps its order, so switching it back on returns exactly the look you left. It
skips the loop rather than each handler, so a bypassed chain costs nothing. It is
a real parameter, not a panel button — MIDI-mappable, controller-drivable, and
captured by Display States.

**Clear All FX** deliberately does *not* touch the chain order (an arrangement you
built on purpose) or the master toggle — clearing the effects and leaving them
bypassed would look like the reset had failed.

#### Kaleidoscope

| Parameter | Range | Description |
|-----------|-------|-------------|
| `effect.kaleidoscope` | 0–16 | **Segments** — how many mirrored wedges the picture is folded into, in whole steps. 0 and 1 are off; 2–16 turn it on (6 gives a six-way pattern) |
| `effect.kalerot` | 0–100% | Pattern rotation — 100% is one full turn |
| `effect.kalecx` | 0–100% | **Kale.CenterX** — mirror origin |
| `effect.kalecy` | 0–100% | **Kale.CenterY** |
| `effect.kaleedge` | SELECT | **Kale.Edge** — Clamp / Mirror / Wrap / Black. Defaults to Mirror (seamless); Wrap reproduces the old behaviour |

#### Levels

| Parameter | Range | Description |
|-----------|-------|-------------|
| `effect.lvblack` | 0–100% | Black point (lift shadows) |
| `effect.lvwhite` | 0–100% | White point (crush highlights) |
| `effect.lvgamma` | 0–3 | Gamma curve |

#### Quad Mirror

| Parameter | Range | Description |
|-----------|-------|-------------|
| `effect.quadmirror` | 0–1 | Strength |

#### Pixelate

| Parameter | Range | Description |
|-----------|-------|-------------|
| `effect.pixelate` | 0–1 | Pixel block size as fraction of image |

#### Edge Detection

| Parameter | Range | Description |
|-----------|-------|-------------|
| `effect.edge` | 0–1 | Strength |
| `effect.edge_inv` | TOGGLE | Invert (dark edges on light background) |
| `effect.edge_color` | TOGGLE | **EdgeColor** — keep the source colour in the edges instead of grey |

#### RGB Shift (Chromatic Aberration)

| Parameter | Range | Description |
|-----------|-------|-------------|
| `effect.rgbshift` | 0–0.1 | Channel offset amount |
| `effect.rgbangle` | 0–360° | Angle of shift |

#### Posterize

| Parameter | Range | Description |
|-----------|-------|-------------|
| `effect.posterize` | 0–1 | Colour quantisation level |

#### Solarize

| Parameter | Range | Description |
|-----------|-------|-------------|
| `effect.solarize` | 0–1 | Tone inversion strength |
| `effect.solarsoft` | 0–50% | **Sol.Soft** — softens the inversion knee |

#### Film Grain & Scanlines

| Parameter | Range | Description |
|-----------|-------|-------------|
| `effect.grain` | 0–1 | Noise intensity |
| `effect.scanlines` | 0–1 | Horizontal line intensity |
| `effect.scancount` | 20–1200 | **Scan.Count** — number of scanlines across the frame (400 was the old hardcoded value) |

#### Bloom (Glow)

| Parameter | Range | Description |
|-----------|-------|-------------|
| `effect.bloom` | 0–1 | Bloom strength |
| `effect.bloomthresh` | 0–1 | Brightness threshold |
| `effect.bloomradius` | 0.25–4× | **BloomRadius** — kernel spacing. 1× is the original fixed kernel |

#### Vignette

| Parameter | Range | Description |
|-----------|-------|-------------|
| `effect.vignette` | 0–1 | Strength |
| `effect.vigradius` | 0.1–2 | Radius of vignette circle |
| `effect.vigcx` | 0–100% | **Vign.CenterX** — off-centre vignettes |
| `effect.vigcy` | 0–100% | **Vign.CenterY** |
| `effect.vighue` | 0–360° | **Vign.Hue** — hue of the vignette itself |
| `effect.vigtint` | 0–100% | **Vign.Tint** — how much of that hue to apply, instead of plain black |

#### White Balance

| Parameter | Range | Description |
|-----------|-------|-------------|
| `effect.wbtemp` | 2000–8000K | Colour temperature (warm ↔ cool) |
| `effect.wbtint` | −1 – 1 | Magenta ↔ green tint |

#### Pixel Sort

| Parameter | Range | Description |
|-----------|-------|-------------|
| `effect.pixelsort` | 0–1 | Strength |
| `effect.psortlen` | 1–256 px | Sort segment length |
| `effect.psortthresh` | 0–1 | Pixel selection threshold |
| `effect.psortdir` | SELECT | Horizontal / Vertical |
| `effect.psortmode` | SELECT | Sort by Brightness / Hue / Saturation |

#### Polar

Maps the frame between rectangular and polar coordinates, in both directions.

| Parameter | Range | Description |
|-----------|-------|-------------|
| `effect.polar` | 0–100% | Amount |
| `effect.polarmode` | SELECT | **Wrap** (rectangular → polar) or **Unroll** (polar → rectangular) |
| `effect.polarrot` | 0–100% turn | Rotation of the mapping |

Polar turns every other effect in the chain into a different one: put it before
Scanlines and the lines become rings; before a horizontal wipe and the wipe
becomes a sweep. Its position in the chain order matters more than its amount.

#### Wave

Sine displacement per axis.

| Parameter | Range | Description |
|-----------|-------|-------------|
| `effect.wavex` | 0–100‰ | **Wave.AmpX** — horizontal amplitude |
| `effect.wavey` | 0–100‰ | **Wave.AmpY** — vertical amplitude |
| `effect.wavefx` | 0–60 | **Wave.FreqX** |
| `effect.wavefy` | 0–60 | **Wave.FreqY** |
| `effect.wavephase` | 0–100% turn | **Wave.Phase** — made to be driven by an LFO |

Each axis is displaced by the *other* axis's coordinate, which is what makes
this a wave rather than a smear. Assign an LFO to `effect.wavephase` to set it
travelling.

#### Halftone

Ordered dot screen.

| Parameter | Range | Description |
|-----------|-------|-------------|
| `effect.halftone` | 0–100% | Amount |
| `effect.halfsize` | 2–40 px | **Half.Size** — dot pitch |
| `effect.halfangle` | 0–90° | **Half.Angle** — screen angle |
| `effect.halfmode` | SELECT | **Mono** or **Colour** |

In Colour mode each channel gets its own screen angle, so the three grids
rosette instead of beating into moiré.

#### Duotone

| Parameter | Range | Description |
|-----------|-------|-------------|
| `effect.duotone` | 0–100% | Amount |
| `effect.duohue1` | 0–360° | **Duo.Dark** — hue the shadows map to |
| `effect.duohue2` | 0–360° | **Duo.Light** — hue the highlights map to |

Remaps luminance through a two-colour ramp.

#### Colorizer

| Parameter | Range | Description |
|-----------|-------|-------------|
| `effect.colorize` | 0–100% | **Colorize** — amount (0 = off) |
| `effect.colorizebands` | 2–16 | **Col.Bands** — number of brightness steps |
| `effect.colorizepal` | SELECT | **Col.Palette** — Liquid Sky, Thermal, Rainbow, Cosine, Duotone, Liquid Sky 2, Liquid Sky 3 |
| `effect.colorizesoft` | 0–100% | **Col.Soft** — hard steps at 0, one smooth gradient at 100 |
| `effect.colorizeshift` | 0–100% | **Col.Shift** — moves the colours through the bands; 100% is one full cycle |
| `effect.colorizerim` | 0–100% | **Col.Rim** — thin bright outlines along the band edges, as in the film |
| `effect.colorizespeed` | −2–2 Hz | **Col.Speed** — cycles the colours on its own |

The classic analog video colorizer: brightness is cut into bands and each band
gets its own colour — the alien point of view in *Liquid Sky* (1982). Put an LFO
on Col.Shift (0–100%) for colour cycling that loops without a seam.

The three Liquid Sky palettes are sampled from the film's alien-POV shots and
all start from black, as the film does: **Liquid Sky** is blue, lavender, mint
and orange; **2** is green, red, magenta and blue; **3** is deep red, pink and
pale. Leave Col.Bands at 6 to land exactly on the film's colours.

#### Lens & Twirl

Two geometric warps sharing a centre and an edge mode.

| Parameter | Range | Description |
|-----------|-------|-------------|
| `effect.lens` | −100–100% | **Lens** — barrel (positive) / pincushion (negative) distortion |
| `effect.twirl` | −100–100% turn | **Twirl** — rotation strongest at the centre, falling to zero by half-radius, so the middle winds up and the rim stays put |
| `effect.warpcx` | 0–100% | **Warp.CenterX** |
| `effect.warpcy` | 0–100% | **Warp.CenterY** |
| `effect.warpedge` | SELECT | **Warp.Edge** — Clamp / Mirror / Wrap / Black. Defaults to Mirror, which is seamless and the least like a mistake at the corners |

#### Strobe

| Parameter | Range | Description |
|-----------|-------|-------------|
| `effect.strobe` | TOGGLE | Enable |
| `effect.stroberate` | 0.5–60 Hz | **StrobeRate** |
| `effect.strobeduty` | 1–99% | **StrobeDuty** — proportion of each cycle that is lit |

> Photosensitivity: flash rates of roughly 3–30 Hz carry the highest seizure
> risk, which is most of this control's range. Worth a warning before pointing
> it at an audience.

#### Sharpen, Flip & Output Grade

The tail of the chain — small global adjustments rather than looks.

| Parameter | Range | Description |
|-----------|-------|-------------|
| `effect.sharpen` | 0–100% | Unsharp mask |
| `effect.flip` | SELECT | Off / H / V / Both |
| `effect.outhue` | −180–180° | **Out.Hue** |
| `effect.outsat` | 0–200% | **Out.Sat** (100% = unchanged) |
| `effect.outbright` | 0–200% | **Out.Bright** (100% = unchanged) |

#### Video Delay Line

Replays a source some number of frames late, out of a ring buffer.
Panel: **Sources ▸ From the Signal ▸ Video Delay** (listed in source menus as
**Delay**).

| Parameter | Range | Description |
|-----------|-------|-------------|
| `delay.source` | SELECT | **Delay src** — what is recorded into the ring. Defaults to Output |
| `delay.frames` | 1–480 fr | **Delay** — how far back to read |
| `delay.size` | SELECT | **Ring depth** — 30 (0.5s) / 60 (1s) / 120 (2s) / 240 (4s) / 480 (8s) |
| `delay.bufferResolution` | SELECT | **Buffer res** — Native / 640×480 / 640×360 / 320×240. The main VRAM control |

The ceiling on `delay.frames` is a request, not a promise: the achievable depth
is lower whenever the ring is shorter or VRAM clamped it, and asking for more
frames than have been captured holds at the oldest available frame rather than
dropping to black.

#### RGB Channel Delay (source 31)

Per-channel time offset. Red, green and blue are each read from a different
frame of history and packed into one picture, so a moving edge separates into
coloured fringes trailing its own past. Anything still stays exactly itself —
where three frames agree, taking one channel from each reproduces the pixel, so
**equal values on all three are a bit-exact passthrough**.

Select it as a source (Foreground / Background / DisplaceSrc → *From the
Signal* → **RGB Delay**); the controls are in **Sources ▸ From the Signal ▸ Video Delay ▸ RGB Channel
Delay**.

| Parameter | Range | Description |
|-----------|-------|-------------|
| `rgbdelay.r` | 1–480 | Red channel age, in frames |
| `rgbdelay.g` | 1–480 | Green channel age, in frames |
| `rgbdelay.b` | 1–480 | Blue channel age, in frames |

It owns no history — it reads the **Video Delay ring**, so `Delay src`,
`Ring depth` and `Buffer res` above are its controls too. One ring, two views of
it: re-pointing Video Delay re-points this. Depth is limited by `Ring depth`,
and a channel asking for more frames than the ring has captured holds at the
oldest available frame rather than dropping to black.

Minimum is 1, not 0, because age 0 and age 1 are the same frame.

#### Motion Extraction (source 32)

Panel: **Sources ▸ From the Signal ▸ Motion Extraction**.

Produces a **matte**, not a picture: white where the source is moving, black
where it is not. Its destination is the keyer's **Key src**, not a layer —
select the thing you want to reveal as Foreground, the thing behind it as
Background, then key the Foreground by Motion. Only the moving part shows.

| Parameter | Range | Description |
|-----------|-------|-------------|
| `motion.source` | SELECT | What is watched for movement |
| `motion.gain` | 1–20 | Sensitivity — a raw frame difference is only a few percent |
| `motion.bgtime` | 0–10 s | Time for the background to absorb a change. **0 = frame differencing** |
| `motion.trail` | 0–10 s | How long a trail survives after the movement passes |
| `motion.blur` | 0–4 | Smoothness — blurs the source before comparing. 0 = off |

**`Bg adapt` is the important control, and it spans two classical methods.**
The background is a running average of the source. A long adapt time gives a
stable background, so a subject who stops moving *stays* in the matte — that is
background subtraction. At 0 the background is simply the previous frame, which
is frame differencing: only edges of change register, and anything that stops
vanishes. The useful settings are usually in between.

Both `Bg adapt` and `Trail` are **time until ~gone**, not half-lives — set
`Bg adapt` to 4 and something that leaves the frame has faded from the
background by about 4 seconds, not half-faded. The two dials use the same
convention deliberately, so a number means the same kind of thing in both.

**Moving the camera is a gesture, not a malfunction.** The background model
assumes a fixed camera: it is a picture of the scene, and only things that move
against it register. Pan, tilt or handhold and every pixel is suddenly looking
at a different part of the world than the background holds, so the matte opens
across the whole frame rather than isolating a subject. At `Bg adapt` 0 this
reads as an edge-detector on the whole image and recovers the instant you stop;
at longer settings it floods, and takes the adapt time to settle afterwards.

That is worth playing with rather than avoiding — whip the camera and the frame
ignites, hold still and it resolves back to bodies. What it is *not* is a way to
key a clean silhouette while the camera moves; nothing in this engine tracks the
camera, so if you need a stable subject matte, lock the camera off.

**Smoothness** blurs the source *before* the comparison, and it is the control
that cleans up a live camera. Sensor grain is high-frequency, and this is the
only place it can be removed cheaply: downstream it has already been multiplied
by Sensitivity and accumulated into the trail, and neither is reversible. It
also fills interiors — a blurred moving object differs from the blurred
background across its whole area rather than only at its edges, so silhouettes
come out solid instead of hollow. 1–2 is the useful range on a camera; 0 is off
and costs nothing.

> There is deliberately no brightness or contrast here. Brightness shifts the
> live frame and the background by the same amount — the background *is* an
> average of past frames — so it cancels in the difference and would do nothing
> at any setting. Contrast scales both, which gives exactly what Sensitivity
> already gives; the two would multiply.

**Trail** rides on the matte, so the streak reveals whatever the Foreground
shows *now* along that path, rather than a frozen copy of what passed through.
It uses instant attack and exponential release, and cannot blow out where two
moving things cross.

> **Setting up the key:** the keyer passes a *band* between KeyLevelBlack and
> KeyLevelWhite, so it rejects the very bright as well as the very dark. At the
> default KeyLevelWhite of 80% a fully lit matte is keyed **out** — which looks
> like the strongest motion being the one thing that fails to show. Set
> **KeyLevelWhite to 100%** and let KeyLevelBlack do the cutting.
>
> For glowing trails, turn **Alpha Emissive** on: a fading trail is light
> *added*, not an object occluding. Leave it off for a hard cutout of a person.

---

### 5.11 LUT (3D Lookup Table)

Apply professional colour grading using a `.cube` file.

| Parameter | Range | Description |
|-----------|-------|-------------|
| `effect.lutamount` | 0–100% | Blend with original (0=bypass) |

Load a LUT via **Effects ▸ LUT / Colour Grade** (standard `.cube` format, typically 32³ or 64³). Click "Clear LUT" to remove.

---

### 5.12 Interlace

| Parameter | Range | Description |
|-----------|-------|-------------|
| `output.interlace` | 0–1 | Scanline intensity |

Alternates odd/even scanlines for CRT-like effects.

---

### 5.13 Fade

| Parameter | Range | Description |
|-----------|-------|-------------|
| `output.fade` | 0–100% | Fade to black (100% = pure black) |

---

## 6. Controller Mapping System

### Assigning a Controller

**Right-click** any parameter row → select controller type from the context menu.

### Controller Types

#### Mouse

Maps mouse position over the output canvas.

| Type | Description |
|------|-------------|
| Mouse-X | Horizontal position (0=left, 1=right) |
| Mouse-Y | Vertical position (0=bottom, 1=top) |

Modifier keys can restrict activation: hold **CapsLock / Shift / Ctrl / Alt / Cmd**.

---

#### Device Motion (iPad / mobile)

The device's orientation sensors are assignable controllers — the iPad
itself becomes a physical fader.

| Type | Badge | Description |
|------|-------|-------------|
| Tilt X | TLX | Tilt toward/away from you; ±90° → 0–1, flat = 0.5 |
| Tilt Y | TLY | Tilt left/right; ±90° → 0–1, flat = 0.5 |
| Compass | CMP | Heading 0–360° → 0–1 (wraps at north — mapped value jumps there) |

Axes are compensated for screen orientation, so Tilt X always means
"toward/away" whether the device is in portrait or landscape.

**iOS permission:** the first assignment (or a tap on **Enable Motion**
in Output ▸ Global / BPM / Morph) triggers Apple's motion-access prompt — it must
come from a touch, so if a recalled preset contains tilt controllers,
tap **Enable Motion** once to activate them. The result is flashed
on-screen (`MOTION: GRANTED / DENIED`). If no prompt appears, fully
close the browser tab and reopen — iOS caches a denial per page load.
Sensors require a **secure (https) origin**.

Slew and response tables apply as with any controller — use Slew
(~0.1 s) to tame sensor jitter.

---

#### MIDI

| Type | Description |
|------|-------------|
| MIDI CC | CC 0–127 on any channel 1–16 |
| MIDI Note | Note on/off or velocity |
| MIDI PC | Program change → recall preset |

**MIDI Learn:** Right-click parameter → MIDI Learn → move a knob/fader on your controller → auto-assigned.

MIDI Clock Sync: Right-click the BPM indicator in the status bar to toggle. Derives tempo from 0xF8 clock messages (24 pulses per quarter note).

---

#### LFO

| Parameter | Range | Description |
|-----------|-------|-------------|
| Shape | Sine / Triangle / Sawtooth / Sawtooth↓ / Square / S&H | Waveform |
| Frequency | 0.001–20 Hz | Free-running rate (0.001 Hz = one cycle per ~17 minutes) |
| Phase | 0–1 | Phase offset |
| Pulse width | 0–1 | Duty cycle (square wave) |
| Mode | norm / shot / xmap | Free / one-shot / externally triggered |
| Beat sync | TOGGLE | Lock to global BPM |
| Beat div | ½/1/2/4/8/16 | Beats per LFO cycle |

When Beat sync is on, the LFO phase locks to the beat grid and retriggers on tap tempo.

---

#### Random

Generates a uniformly random value at a specified rate.

| Parameter | Range | Description |
|-----------|-------|-------------|
| Frequency | 0.001–20 Hz | How often a new random value is picked |

---

#### Step Sequencer

A row of up to 16 values, stepped through by a clock, driving one parameter.
Where an LFO gives you a fixed shape, this is a shape you draw. Choose **Step
Sequencer** from the controller menu; the badge reads **SEQ**. Right-click the
badge to edit.

- **The bars** are the steps. Drag up and down on a bar to set its value, or
  drag across the row to draw several. The step that is sounding is lit.
- **The dots** under the bars switch a step on or off. A step that is off is a
  rest: the value stays where the last step left it.

| Setting | Range | Description |
|---------|-------|-------------|
| Steps | 1–16 | How many of the bars are in use |
| Rate | steps per second | How fast it steps, when not synced |
| Sync to BPM / Beats per step | | Lock the steps to the tempo. 0.25 beats per step is sixteenth notes, 1 is one step per beat |
| Chance | 0–1 | How likely each step is to sound. Below 1, steps drop out at random and hold the value before them |
| Glide | 0–1 | How much of each step is spent sliding to its value. 0 jumps, 1 slides the whole way |
| Direction | Forward / Reverse / Ping-pong / Random | The order the steps are played in |
| Evolve | 0–1 | Each time the row comes round, every step drifts a little. The bars move as it does — what you see is what plays. 0 leaves the row alone |

**Random**, **Ramp**, **Flip** and **All on** rewrite the row in one click.

The parameter's range fields set how far the steps reach, as with any
controller, and the row is saved with states, banks and projects.

---

#### Sound Level

Audio-reactive controllers from microphone input (requires browser permission on first use).

| Type | Description |
|------|-------------|
| Sound | Overall RMS amplitude |
| Sound-Bass | Energy in bass range (0–1 kHz) |
| Sound-Mid | Energy in mid range (1–6 kHz) |
| Sound-High | Energy in high range (6+ kHz) |

Updated at 60 Hz from the Web Audio API AnalyserNode. The VU meter in the status bar visualises all four bands.

---

#### Growth activity

How much of a Growth colony is growing right now, as a controller: right-click
any control → **Growth activity**. It follows the number of threads growing —
near 1 in a boom, near 0 in a crash — so the Fairy rings Look, or any Mycelium
colony, becomes a slow wave you can put on anything else: feedback, a colour,
a level. It ranges itself against its own recent peak, so it uses the whole
range at any Size or Food. Works with the thread engine (GrowMode Curves, as
in Mycelium and Fairy rings) while Growth is routed somewhere; the other Growth
engines give 0.

---

#### Expression (Math Formula)

A JavaScript expression evaluated each frame. The variable `t` is time in seconds.

Available functions: `sin cos tan abs floor ceil round mod fract clamp mix pow sqrt noise`

**Examples:**

```
sin(t * 2) * 0.5 + 0.5        → sine wave between 0 and 1
fract(t * 0.5)                 → sawtooth, one cycle every 2 seconds
clamp(t * 0.1, 0, 1)          → linear ramp from 0→1 over 10 seconds
sin(t) * cos(t * 1.3) * 0.5 + 0.5   → Lissajous-like modulation
```

The expression output must fall within the parameter's min–max range. Compile errors are silently ignored.

---

#### Key (Keyboard)

Assign any key. Toggle parameters flip on key press. Trigger parameters fire once. Continuous parameters are 1 while held, 0 when released. Modifier combos supported.

---

#### Gamepad

| Type | Description |
|------|-------------|
| gamepad-axis-0/1/2/3 | Analogue sticks (LX/LY/RX/RY), normalised to 0–1, with a small deadzone at centre |
| gamepad-btn-0–15 | A/B/X/Y, LB/RB, LT/RT (analog), Back, Start, L3/R3, D-pad Up/Down/Left/Right |

A pad only writes when something **moves**. A resting stick does not hold its
parameter, so state recalls, slider drags and other controllers keep their value
until you touch the stick again. Toggles flip and triggers fire on the press;
holding and releasing do nothing. Only the first connected pad is read. The
Home/PS button is not offered: the browser or OS usually claims it.

**The PAD chip** in the status bar lights once the browser can see a pad. A
browser hides every gamepad until a button has been pressed on it, so press one
first.

**Gamepad Learn** (easiest route): right-click a parameter row → **Gamepad
Learn**, then press the button or push the stick you want. The menu names the
standard layout (A/Cross, LB/L1…), which says nothing on a pad whose buttons are
printed 1–10; learn asks the pad instead. The control that travelled furthest
in about half a second binds — a press counts the same as a stick pushed to its
end, and anything under half travel is ignored, so a stick resting slightly
off-centre cannot steal the binding. The PAD chip pulses while learn waits (10
seconds), and controls already mapped keep working meanwhile.

**PAD IN** sits under MIDI In in the I/O panel (Sources → Live In → I / O).
Press or move anything and it shows the control's name — exactly what the badge
will say once mapped (`G:↑`, `G:LX 0.73`, `G:RT 0.40`) — and, on the right, what
it already drives on the current page. Repeated use of one control stays on one
line with a count.

Badge names follow the standard layout: `G:A` `G:B` `G:X` `G:Y` are the four face
buttons, `G:LB` `G:RB` `G:LT` `G:RT` the shoulders, `G:SEL` `G:STA` the two middle
buttons, `G:L3` `G:R3` the stick clicks, `G:↑ ↓ ← →` the D-pad, and `G:LX` `G:LY`
`G:RX` `G:RY` the left and right sticks, side to side and up and down. On a stick,
**up reads low**: that is how every browser reports it, so use Invert if a row
should rise when you push up.

**Relative (push, stays)** — a stick springs back to centre, so as a position it
holds a value only while you hold the stick. On a continuous row bound to a
stick, right-click the badge and tick **Relative**: pushing now *moves* the
value, faster the further you push, and letting go leaves it where it got to.
A full push crosses the row's min…max in **Full range (s)** (default 2 s).
Pushing up raises the value; Invert reverses it. The badge shows `↕`. Relative
uses a much wider dead zone than a position, because a stick that does not
return exactly to centre would otherwise creep the value by itself — a worn or
dirty stick that rests far off-centre can still creep, and is better cleaned.

**Older pads with a MODE button** (Logitech RumblePad and similar): with the MODE
light on, the D-pad and left stick swap roles, so the D-pad arrives on the stick
axes. Keep MODE off.

---

#### Wacom / Stylus Pressure

Type `wacom-pressure`: stylus pressure 0–1 (only active for non-mouse pointer events).

---

#### Fixed Value

Set a parameter to a constant. Useful for pinning values during performance.

---

### Controller Options

After assigning, right-click the parameter again to access options:

| Option | Description |
|--------|-------------|
| **Invert** | Flip output: 1 − value |
| **Feedback** | Show live value overlay on output canvas |
| **Lock** | Disable controller input (freeze the value) |
| **Assign Table** | Apply a response curve (see Project ▸ Response Curves) |
| **Set Slew** | Add lag (enter time in seconds, optionally `ease` or `lag`) |

**Slew** adds smooth easing to a controller's output. For example, 0.5 sec slew on Sound makes audio reactivity feel organic rather than jittery.

**Slew curve** — the badge popover has a *Slew curve* selector, and the Set Slew
prompt accepts a curve word after the time (`0.4 bounce`). The menu is in two
groups, and the split is real rather than cosmetic.

***Any source*** — filters. No clock, no fixed endpoint: they simply chase
whatever the target is right now, so they behave the same whether the source
steps or sweeps.

| Curve | Word | Motion | Use for |
|-------|------|--------|---------|
| **Lag** (default) | `lag` | One-pole exponential. Fastest at the instant the target moves, then crawls the last of the way in. | Taming jitter — Sound, tilt, MIDI faders. |
| **Ease in/out** | `ease` | Critically damped spring. Leaves and arrives at zero velocity, so movement gathers speed and then sets down. | Almost anything. The safe default when Lag snaps too hard. |
| **Elastic (springs)** | `elastic` | The same spring *underdamped*. Sets off from rest, overshoots by about a fifth of the move, and rings into place over roughly one and a half times the slew time. | Anywhere you want the movement to feel sprung rather than driven. |

***Stepped sources*** — timed curves. These run a clock from a captured start
value to the target over exactly the slew time, which is the only way to
overshoot, ring or bounce. Built for **S&H, Random, Square and MIDI notes**.

| Curve | Word | Motion |
|-------|------|--------|
| **Super Ease in/out** | `ease2` | Quintic. Ease's shape with a much flatter start and finish — a long loiter at each end. |
| **Exponential** | `expo` | Barely moves, then rushes through the middle and pins. The most dramatic non-overshooting curve. |
| **Bounce** | `bounce` | Arrives, then settles in four decreasing hops. |
| **Back (overshoot)** | `back` | Pulls *backwards* first (anticipation), then overshoots past the target and eases back. |

Three things worth knowing about the stepped group:

- **On a continuously sweeping source they add ripple rather than smoothing it.**
  Measured against a 0.5 Hz sine at 0.3 s slew, Lag and Ease smooth it to a
  clean trail; the timed curves pass the full swing through with roughly 25–50×
  the frame-to-frame jerk. They are not broken there, they are simply the wrong
  tool — use Lag or Ease for LFO sweeps.
- **They land exactly on the target**, and in exactly the slew time. The filters
  are asymptotic and arrive a hair short, which you can see if you drive four
  quick S&H steps: Lag reaches 0.209 when asked for 0.2, `bounce` reaches 0.200.
- **Back needs headroom.** It travels outside the move at both ends, so near the
  top or bottom of a parameter's range the `min`/`max` clamp flattens the
  anticipation or the overshoot and it looks like an ordinary ease.

### Strength and Damp

The two curves that travel past their target get extra rows in the popover.

**Elastic** gets both. They are the two constants of a spring and they are
independent of each other:

| Field | Range | What it does |
|-------|-------|--------------|
| **Strength** | 0.25–4, default 1 | Stiffness. Higher is tighter and faster: more rings packed into the same Slew time, and a quicker settle. |
| **Damp** | 0.05–1, default 0.45 | Damping. Lower throws further past the target and rings longer. **At 1.00 the overshoot disappears entirely** — Elastic becomes Ease in/out. |

Slew still sets the overall time base. Damp owns how *far* it throws, Strength
owns how *fast* it gets there.

**Back** gets **Strength** only, 0–3, default 1. It scales the single constant
governing both of Back's lobes, so the anticipation and the overshoot grow and
shrink together:

| Strength | Anticipation / overshoot |
|----------|--------------------------|
| 0 | none at all — a plain in/out ease |
| 0.5 | ±3.1% of the move |
| 1 (default) | ±10.0% |
| 2 | ±27.0% |
| 3 | ±45.3% |

Back has **no Damp**, and that is deliberate rather than an omission: damping
describes how a *ring* decays, and Back has no ring. It makes one excursion at
each end and stops.

### What overshoot does at the ends of the scale

Elastic and Back deliberately travel past the target. A parameter cannot.

**Elastic bounces off `min` and `max` rather than pressing against them.** The
overshoot is a fraction of the *move*, so a large move landing near a rail
throws well past it — with nothing done about that, the value simply parks flat
on the limit for a third of a second and the character vanishes exactly where
S&H puts it most often. Instead the spring collides with the rail, reversing and
keeping part of its speed, so the excursion that cannot be shown outwards is
shown inwards as a rebound:

```
0.05 → 1.0 (into the ceiling):  0.076 0.354 0.719 1.000 0.918 0.903 0.929 0.966 0.997 0.993 …
0.95 → 0.0 (into the floor)  :  0.924 0.646 0.281 0.000 0.082 0.097 0.071 0.034 0.003 0.007 …
```

One frame on the limit, then a clear rebound. How lively that bounce is follows
**Damp** — a springier spring rebounds further, and at Damp 1.00 it does not
bounce at all, which is correct because at that setting it never overshoots.

A move that had headroom to begin with is completely unaffected; the rail
logic only engages on contact.

**Back** is a timed curve rather than a spring, so it has no velocity to
reverse and cannot bounce. Instead each of its two lobes is **fitted to the room
in front of it**:

- A move that **starts** on a rail cannot dip backwards first. The dip is scaled
  to whatever room exists — and squeezed in *time* as well, so the value leaves
  immediately rather than waiting out a dip it cannot make. Without that it sat
  frozen for about a sixth of a second at the top of every move beginning at the
  bottom of the range.
- A move that **ends** on a rail cannot overshoot. The overshoot is scaled to the
  room beyond the target, shrinking to nothing when the target is the rail
  itself.

The fit is gradual, so a move starting at 0.02 gets a small dip and one starting
at 0.20 gets the full one. A move with room at both ends is completely
unaffected.

There is no way around the second case: if a controller drives a parameter to
exactly its maximum, nothing can travel past it. Give the controller a
**min/max sub-range** on the parameter row if you want Back's overshoot
everywhere. Reducing the slew time does not help — the overshoot is a fraction
of the move, not of the time.

Note that a **response table is not a slew curve**. Tables reshape *what value*
a controller produces (amplitude); slew shapes *how the value travels in time*.
Putting an S-curve table on an S&H changes which random values come out, not how
abruptly the picture arrives at them — that is what the Slew curve is for.

---

### Mapping Pages

A controller has far fewer controls than ImWeb has parameters, so bindings live
on **four mapping pages**. Switching page swaps every physical binding at once —
the same fader, button or stick drives something different on each page.

- **Switch pages** in the I/O panel (Sources → Live In → I / O): **Map Page**
  selects 1–4 directly; **Prev Page** and **Next Page** step through them and are
  the rows to bind to hardware buttons (a desk's TRACK ◀ ▶, a pad button, a
  Flic). The page rows themselves are never paged, so you cannot strand yourself
  on a page with no way back.
- **What is paged:** every physical input — MIDI CC and notes, learned OSC
  addresses, gamepad sticks and buttons. A binding lands on the page that was
  current when you made it. **Not paged:** keyboard keys (always attached, a
  hundred of them) and generated controllers — LFO, Random, Fixed, expression,
  audio, mouse, tilt — which stay put across page switches.
- **Settings stay with the page.** Latch, Relative, MIDI channel and the other
  badge-popover settings belong to the binding on that page, and pages are saved
  in banks, `.imweb` files and the mapping autosave.
- **Soft takeover** (the **Pickup** row, on by default): after a page switch a
  MIDI fader or gamepad stick does not move its parameter until it passes
  through the current value, so nothing jumps. Controls with no position to take
  up are exempt and act on the first touch: buttons, latched rows, relative
  sticks, and every OSC binding (an OSC remote is told the new positions
  instead).
- **Feedback** (the row beside Pickup, on by default): ImWeb sends each
  MIDI-bound control's value back out, so a surface that can be told where to be
  (MIDI Designer, motorised faders, LED rings) follows Looks, Display States, the
  AI and page switches. Toggles light their pad and option buttons light the
  selected one. Only changes are sent, and a control is never answered with its
  own move. Turn it off for a controller that misbehaves when it receives MIDI.
- **Clear All MIDI** removes MIDI bindings on every page and keeps OSC and
  gamepad bindings.

### External Mapping (X-Map)

One controller can modulate parameters of another controller.

| X-Map Target | Description |
|--------------|-------------|
| hz | Modulate LFO frequency, 0.05–20 Hz **logarithmically** |
| amp | VCA-style amplitude scaling |
| value | Direct override of controller output |

**The `hz` target sweeps in octaves, not in Hz.** Rate is heard as a ratio, so
an equal move anywhere on the controller's travel gives an equal *multiplication*
of the rate. Where the useful rates sit:

| Rate | Controller travel |
|------|-------------------|
| 0.05 Hz | 0% |
| 0.1 Hz | 12% |
| 0.5 Hz | 38% |
| 1 Hz | 50% |
| 5 Hz | 77% |
| 20 Hz | 100% |

This is the range an X-map **sweeps**, not the instrument's slowest rate — an
LFO's own Freq field still reaches 0.001 Hz. The sweep sits higher because the
source is usually another LFO covering the whole travel, so it spends half its
time in the bottom half.

The bottom of the travel is 0.05 Hz, never 0 — a stopped LFO is not a slow one,
and there is no way to tell them apart while playing.

> **Changed behaviour.** This mapping used to be linear (`travel × 20 Hz`), which
> put everything below 0.5 Hz in the bottom 2.5% of the range and produced a dead
> stop at zero. An X-map on `hz` saved before this change will play much slower:
> mid-travel moves from 10 Hz to 1 Hz. Re-dial affected patches.

| X-Map Source options | |
|----------------------|-|
| LFO (any shape) | Independent LFO for modulation |
| Sound / Bass / Mid / High | Audio-reactive |
| Mouse X / Y | Spatial |
| rand1 / rand2 / rand3 | Global random noise signals |

**Example:** Assign Sound-High as an X-Map to the frequency of a grain LFO → treble content speeds up grain animation.

---

### Response Curves (Tables)

**Project ▸ Response Curves** (formerly the Tables tab) contains a visual curve editor. Draw a custom 16,384-point transformation. Assign it to any parameter via right-click → "Assign Table". The controller's output is passed through the curve before reaching the parameter.

Built-in presets: Linear, Logarithmic, Exponential, S-curve, Step.

---

## 7. Project / Bank / State

ImWeb uses a three-level memory hierarchy. Understanding it makes saving and recalling work feel natural in performance.

```
Project (.imweb)
  └── Bank 1 — SDF Metaballs
  │     └── State 0 · State 1 · … · State 31
  └── Bank 2 — Noise Feedback
        └── State 0 · State 1 · …
```

---

### Project

A Project is a complete session: all Banks, Tables, Warp Map slots, and settings. It is saved as a `.imweb` JSON file.

| Action | Key / Button |
|--------|-------------|
| Save (download) | `Cmd+S` or Project tab → **⇩ Export .imweb** |
| Load | `Cmd+O` or Project tab → **⇧ Import .imweb** |

There is no server-side auto-save. Use `Cmd+S` whenever you want a checkpoint.

---

### Banks

A Bank is a named group of up to 32 States. The Bank carries the desk map — your MIDI, OSC and gamepad assignments — which stays in place through every State change. Each State stores its own generators (LFO, Random, Fixed and the like), which change with it.

#### Switching Banks

- **Bottom-right dropdown** ("Bank 1 ▼") — click to open, then click any Bank name
- **Numpad `+` / `−`** — step forward/backward through Banks (the numpad keys only; the main-keyboard `+`/`−` do not switch Banks)
- **MIDI Program Change (PC 0–127)** — recalls Bank at the same index

#### Managing Banks (Project tab → Banks section)

| Button | Action |
|--------|--------|
| 💾 Save | Write the current state of this Bank to IndexedDB |
| 💾 Save As | Deep-copy the current Bank to a new slot, activate it |
| + New | Create a blank Bank |
| ⬇ Export | Download the Bank as a `.imbank` file |
| ⬆ Import | Load a `.imbank` file as a new Bank |
| ✕ Delete | Remove the Bank (with confirmation) |

The **bank list** below the buttons shows all Banks. Click any name to switch. The active Bank is highlighted in yellow. Click a name again to rename it inline.

#### Opening Banks as a floating window

Bottom-right dropdown → **⊞ Open Banks window** — detaches the Banks panel so it floats over the canvas for quick access during performance.

---

### States

A State is a complete, self-contained snapshot of the instrument at a moment in time. It captures:

- All **parameter values**
- The **FX chain order**
- All **controller assignments** (LFO shapes, rates, MIDI CC numbers, etc.)
- **Media filenames** (the names of the movie clip and 3D model that were loaded — as a reminder, since the File API prevents auto-reloading files)

- The **library clip on each movie deck**. Recalling the State cuts to that
  clip, loading it into the rack if needed. A deck the State saved switched off
  is left alone. States saved before this existed keep working but do not switch
  clips until they are saved again
- Whether the 3D object was a **basic shape**. Recalling such a State removes a
  loaded model, so the shape it was saved with is what shows

Each Bank holds up to **32 States**, displayed as a thumbnail grid in the bottom bar.

#### Saving a State

| Method | Action |
|--------|--------|
| **Shift+S** | Quick-save to the next empty slot; generates an auto-thumbnail |
| Right-click any tile → "Save here" | Save to that specific slot |
| Numpad `✱`, then `0–9` | Save to State 0–9 |

A plain left-click on an empty tile does nothing.

#### Recalling a State

| Method | Action |
|--------|--------|
| **`0–9`** (number row) | Recall State at that index |
| Left-click a saved tile | Recall that State |

When `global.morphspeed` > 0, recalling a State triggers a smooth morph animation instead of a snap. All continuous parameters (not toggles or triggers) interpolate using smooth-step easing.

#### Neutral State

Press **`Cmd+Shift+0`** (Ctrl+Shift+0) or click the **○** tile at the far left of the bottom bar to trigger a Neutral State. This resets all parameter values to their defaults without touching any controller assignments, and it does not ask first. Useful as a clean starting point. (`Shift+0` used to do this; it now selects clip 1 on Movie A.) The full panic reset is `Shift+Esc` — it asks for confirmation, and it *also* clears every controller assignment.

#### Per-State operations (right-click a tile)

| Option | Description |
|--------|-------------|
| Save here | Overwrite this slot with current state |
| Import .imstate | Load a `.imstate` file into this slot |
| Export .imstate | Download this State as a `.imstate` file |
| Clear | Delete this State |

#### Media reference warnings

If a State was saved with a specific movie clip or 3D model loaded, and those files are not currently loaded, ImWeb shows a toast warning: `⚠ State was saved with: Movie: "filename.mp4"`. Reload the file manually and re-save the State if needed.

---

### State Morphing

| Parameter | Range | Description |
|-----------|-------|-------------|
| `global.morph` | 0–100% | Live blend ratio between source and target state |
| `global.morphspeed` | 0–10 sec | Duration of the morph animation (0 = snap) |

When morphspeed > 0, recalling a State starts a morph animation that interpolates all continuous parameters (not toggles or selects). The `global.morph` parameter tracks progress from 0→100% and can be assigned a controller or read by the automation recorder.

---

### Global Parameters

| Parameter | Range | Description |
|-----------|-------|-------------|
| `global.bpm` | 20–300 bpm | Global tempo |
| `global.beatdetect` | TOGGLE | Auto-detect BPM from audio onsets |
| `global.tap` | TRIGGER | **Tap Tempo** (`T`) |
| `global.morph` | — | State morph time |

**Tap Tempo:** Click the BPM indicator in the status bar 2–5 times, or press `T`.
The tap interval derives BPM. All BPM-synced LFOs retrigger.

#### Clock sync

| Parameter | Range | Description |
|-----------|-------|-------------|
| `global.midisync` | TOGGLE | **MidiSync** — follow incoming MIDI clock instead of the internal BPM |
| `global.midisyncres` | 1–120 | **MidiSyncRes** — clock divisions per beat |
| `global.autosync` | 1–1000 | **AutoSync** — realign BPM-synced controllers every N beats, correcting drift |
| `global.framedone` | TOGGLE | **FrameDonePulse** — emit a pulse on each completed frame, for external sync |

#### Interface toggles

| Parameter | Range | Description |
|-----------|-------|-------------|
| `global.osd` | TOGGLE | **Param OSD** (`I`) — the on-screen display over the canvas. Default on |
| `global.osdMode` | Touched / Pinned list | **OSD Mode** — **Touched** (default): the last few controls you moved by hand, MIDI, OSC or key, each with its value and a bar, fading after a moment; a State recall shows a card with the State's name and routing instead. Controllers that move a value on their own (LFO, random, audio, mouse) are not shown. **Pinned list**: the classic ImOs9 feedback text — right-click any row → **Pin to OSD**, drag the text to place it. Pinning a row switches to Pinned list |
| `global.keylock` | TOGGLE | **KeyLock** (⌨) — block letter/number shortcuts so typing in fields works |
| `global.showwarpgrid` | TOGGLE | **WarpGrid** — overlay the warp map's grid on the canvas while editing |
| `global.debug` | TOGGLE | **Debug** (`D`) — diagnostic overlay |
| `global.tableSlot` | SELECT | **Table Slot** — the global response table, selectable per parameter as `'global'` |

`global.keylock` is the one to reach for before typing into a text field during
a show: without it, letters land as shortcuts. The ⌨ toolbar button toggles it.

---

## 8. Output & Recording

### Output Modes

| Mode | How | Description |
|------|-----|-------------|
| Main canvas | Default | In-app WebGL canvas |
| Fullscreen | `F` or double-click the canvas | Hides UI, maximises to screen |
| Second monitor | ⊡ button | Opens popup on any display, auto-letterbox |
| Ghost mode | ◫ button | Shrinks main output to a thumbnail |
| Output spy | ◧ or Shift+V | Small 160×90 preview |
| Projection mapping | ⬡ button | Corner-pin the output onto an off-axis surface |

**Second monitor:** The popup reads the same canvas via `window.opener` (same-origin). It auto-letterboxes to fill the display while preserving aspect ratio.

**Ghost mode** activates automatically when the second screen popup is opened, and deactivates when it is closed.

---

### Projection Mapping

Corner-pin the output so a projector hitting a surface off-axis still lands
square on it. Press **⬡** to show the corner handles and drag them; click a
handle and use the arrow keys to nudge it a pixel at a time.

| Parameter | Range | Description |
|-----------|-------|-------------|
| `projmap.active` | TOGGLE | **ProjMap On** |
| `projmap.tl_x` / `tl_y` | 0–1 | Top-left corner |
| `projmap.tr_x` / `tr_y` | 0–1 | Top-right corner |
| `projmap.bl_x` / `bl_y` | 0–1 | Bottom-left corner |
| `projmap.br_x` / `br_y` | 0–1 | Bottom-right corner |

The corners are ordinary parameters, so a mapping is saved with the project and
can be recalled per State — useful when one show plays to two surfaces.

---

### Resolution

Resolution is the `output.resolution` parameter, not a toolbar button. Its
control is the **Display** selector in **Output ▸ Display & Record**, beside
**Record** (recording resolution), **UI Size**, **2Display** (the second-display
window) and **2Disp rate**.

| Parameter | Options | Description |
|-----------|---------|-------------|
| `output.resolution` | Display / 720p / 1080p / 540p / Quarter / 1440p / 4K | Render resolution. **Display** follows the window |
| `output.interp` | none / linear / bicubic | Upscaling filter when rendering below display resolution (no panel row — reach it with parameter search or a controller) |
| `output.solo` | TOGGLE | **Solo** (`S`) — bypass effects and show the raw composite |

Dropping to 540p or Quarter is the first thing to try when frame rate suffers;
`output.interp` set to bicubic keeps a low render resolution from looking blocky.

---

### Recording (WebM)

Click **⏺** to start recording. Click again to stop and download. Format: WebM (VP9). Resolution follows current res setting. Recording adds GPU overhead and may reduce FPS.

---

## 9. Advanced Features

### Automation Recorder

Records all parameter changes in real-time for looped playback.

| Control | Description |
|---------|-------------|
| Rec | Start recording changes |
| Play | Loop playback of recorded clip |
| Clear | Delete recording |

The recording is saved as part of the `.imweb` project file.

---

### Step Sequencer

Rhythmically steps through presets in sync with global BPM.

| Control | Range | Description |
|---------|-------|-------------|
| Seq on/off | TOGGLE | Enable sequencer |
| Rate | ½/1/2/4/8/16 beats | Step advance rate |
| Steps | 4/8/16 | Number of steps |
| Grid | — | Click cells to enable/disable |

Each step recalls a preset. Useful for rhythmic pattern-based switching.

---

### Shader Code (GLSL)

Open it with **⤢ Open workspace** in **Effects ▸ Shader Code (GLSL)** (or in **Sources ▸ Generators ▸ Shader Code**); it opens as an extra tab, **✕** closes it.

Live-code fragment shaders in a CodeMirror editor (syntax highlighting, line numbers, iPad-friendly, resizable via the drag handle). **Apply** (or Ctrl/Cmd+Enter) compiles; **Auto** recompiles on every keystroke. A compile error never interrupts the output — the previous working shader keeps running and the error (with line numbers) shows above the editor.

**✨ Prompt AI** — describe an effect in natural language ("kaleidoscope that pulses with the bass") and the configured AI provider (AI panel, ⚙) writes the shader. Generated code is compile-checked before it reaches the editor, with one automatic repair round-trip on errors, and names its own knob labels.

**Presets** — the dropdown holds the built-ins plus your saved shaders. **📄** clears to a blank boilerplate, **💾** saves the current code under a custom name (browser localStorage, listed under "— User —"), **✕** deletes the selected user preset. The loaded shader, Auto state, and routing target are also saved in `.imweb` project files.

**Target routing** — run the shader as an insert on **Master** output (default), **Foreground**, **Background**, or the **Displace** layer source — or **Off (source only)**, no insert at all. Routing is a normal parameter: state-recallable and controller-assignable.

**As a source (Shader Code, source 35)** — the same shader is also a source in every source menu (Generators ▸ **Shader Code**; panel **Sources ▸ Generators ▸ Shader Code**, which opens this workspace). Put it on a layer, a mix bus, Growth's **Seed src**, anything that takes a source — at the same time as it runs as an insert. As a source:

- `uTexture` is **Source In** (`glsl.srcInput`): **None** (default, black — for generators) or any source, for a shader that processes one.
- The output is the **raw shader**: Blend Mode and Blend Amt apply to the insert only (a source has no stage to blend onto — compose it with a layer blend or a mix bus instead).
- A read of something that reads this source — Growth seeded from Shader Code while Source In is Growth, or Source In set to Shader Code itself — sees **last frame**, the same rule as the mix buses. Feedback is safe.
- It renders only while something reads it, into its own target (allocated on first use), so an unrouted source costs nothing. With the shader stopped (Reset), it is black.

**The VJ uniform contract** — auto-declared, just use them:

| Uniform | Meaning |
|---|---|
| `vec2 vUv` | 0..1 UV coordinates (varying) |
| `sampler2D uTexture` | input frame at the routed insert point |
| `sampler2D tAudio` | 256×2 texture: y<0.5 FFT bins, y>0.5 waveform; read `.r` |
| `sampler2D tPrev` | previous output frame — feedback and trails |
| `vec2 uResolution` | canvas size in pixels |
| `float uTime` | seconds |
| `float uBPM` / `uBeat` | detected tempo / beat phase 0..1 (0 = on the beat) |
| `float uLevel` `uBass` `uMid` `uHigh` | audio levels 0..1 (enable Sound) |
| `float uParam1..4` | performance knobs — bind any controller to the sliders below the editor |

Write GLSL ES 1.00 (`texture2D()`, `gl_FragColor`). Pasted ShaderToy-style declarations with precision qualifiers are detected and not double-injected. The **Audio React** built-in preset demonstrates bass zoom, beat flash, FFT bars, and tPrev trails.

**Parameters**

| Parameter | Range | Description |
|-----------|-------|-------------|
| `glsl.target` | SELECT | Master / Foreground / Background / Displace / Off (source only) |
| `glsl.blend` | SELECT | Blend Mode — the layer list (insert only) |
| `glsl.mix` | 0–100 | Blend Amt (insert only) |
| `glsl.srcInput` | SELECT | Source In — `uTexture` when running as the Shader Code source; None = black |
| `glsl.preset` | SELECT | Mirrors the preset dropdown — built-ins plus your `user:` shaders |
| `glsl.param1`…`4` | 0–1 | The `uParam1..4` performance knobs |

> **`glsl.preset` is deliberately not captured by Display States.** Its value is
> an index into a list you can edit, so a saved state would drift the moment you
> added or deleted a user preset — and user presets are stored per browser
> origin, so the same index means different things on `:5173` and `:4173`. It is
> in group `global` for exactly that reason. Recalling it from a *controller*
> always compiles; the **Auto** checkbox only gates the manual dropdown path.
>
> If your saved shaders seem to have vanished, check the port before assuming
> data loss — "lost presets" is almost always "different origin".

---

### Audio

The **Audio** tab is the sound half of the instrument. Everything is built
around one **tape**: a buffer that is recorded into, played back, written from
pictures and granulated. The tab's sections, top to bottom:

#### Tape and starting the sound

The top of the tab is pinned and never folds away: the **Tape**, and under it
the switches that start it.

**To start: click Audio On.** That starts the engine and opens the input. There
is nothing to set up first in another tab.

| Control | Description |
|---------|-------------|
| `audio.enable` **Audio On** | Starts the engine and, if Mic is armed, opens the input. The browser only allows audio to start from a click, so nothing starts when the page loads |
| `audio.mic` **Mic** | *Armed*, on by default: the input opens when Audio On is clicked. Turn it off to play with no input at all (the browser asks for permission the first time) |
| **Input** | Which input the microphone opens on. Remembered for next time. If the remembered input is not plugged in, the default is used and the status line says so. The same list is shown in Sources › Sound |
| `audio.monitor` **Monitoring** | Headphones / Speakers — how you are listening. Changes no level and no routing; it tells the instrument whether a mic → speakers → mic loop is physically possible, so it can warn you. Default is Speakers, the cautious assumption |

| `audio.undo` **Undo Tape** | Takes back the last thing that overwrote tape — a Spectral Render, a Stretch, a Freeze or a Normalize — exactly as it was. Press it again to redo. One level. A span longer than four minutes is not kept, and the status line says so before the write |

A status line reports what the engine last did (or refused), and a separate
warning line appears while a feedback loop is possible.

**The Tape** shows the waveform (peaks, not averages), the four partitions, a
time ruler, and every zone.

- **Zoom:** scroll on the tape; it zooms at the pointer. Scroll sideways, or
  drag the empty waveform, to move along it. Double-click to see the whole tape.
- **Zones:** Rec, Play, Spectral and Stretch each have a coloured handle in
  their own lane along the top. Drag the middle of a handle to move the zone,
  drag an end to resize it. Double-click a handle to zoom to that zone. The
  Start and Length sliders follow, and controllers still drive them.
- **Playheads:** a bright line shows where the Playback zone is reading; the
  extra playheads are thinner green lines numbered 2, 3 and 4. A yellow line
  marked GRAIN shows where the Grain Player is pointed while it runs.
- **Big:** ⤢ opens the Tape as its own window. Drag it by its title bar and
  resize it from the corner, as large as the screen allows; ✕ puts it back.

#### Engine

| Parameter | Range | Description |
|-----------|-------|-------------|
| `audio.tapeSec` | 5–600 s (default 60) | **Tape** length. Changes the running tape a moment after you let go, and keeps what is recorded (a shorter tape keeps what fits). It waits while Recording, Playback, the Grain Player or a render is running — the status line says which to stop. Partitions are fractions of the tape, so they stretch with it while the recording stays where it was in time |
| `audio.tapSrc` | Mic / Master Out | **Tap** — what the sound-reactive controllers and the Vectorscope listen to |
| `audio.outGain` | 0–1 | **Out Gain** |
| `audio.glide` | 0–50 ms | **Glide** — how long a zone's Start/Length takes to reach a new value. 0 = exact, best for scrubbing by hand |
| `audio.limitThresh` | 0.1–1 | **Ceiling** of the output limiter |
| `audio.limitRel` | 0.01–2 s | **Limit Rel** — limiter release |

The output limiter cannot be switched off — only its Ceiling and Release are
adjustable.

#### Partitions

The tape is divided into four **partitions**, **P0–P3**. Each has a **Start**
and **Length** (`apartN.start` / `apartN.len`, fractions of the whole tape).
Zones work inside one partition; a zone's **Unsafe** toggle lets it reach across
the whole tape instead.

#### Recording Zone and Playback Zone

| Parameter | Zone | Description |
|-----------|------|-------------|
| **Partition** | both | Which partition the zone works in |
| **Start** / **Length** | both | The zone's region, as fractions of its partition — so a layout means the same thing on a tape of a different length |
| **Unsafe** | both | Allow the zone outside its partition |
| **Run** | both | Start / stop recording or playback |
| **Dynamic** | Recording | The take's length is set by when you stop it (or when it reaches the end of the partition), and Length updates to match |
| **Rate** | Playback | −4 … 4; negative plays backwards |
| **Pos** | Playback | Jump the playhead to a point in the region (a seek, not a slide) |
| **Level** | Playback | The zone's fader |
| **Normalize To** | Playback | 0–1 (default 0.9). How high Normalize takes the loudest point; 1 is full level. Lower it to leave room for layering. At 0 Normalize refuses |
| **Normalize** | Playback | Rewrites the zone's stretch of tape so its loudest point sits at **Normalize To**. One gain for the whole zone and both channels, so dynamics and stereo balance are kept; silence is left alone. Drag the PLAY handle on the Tape to choose what gets normalized |
| **CueSlot** / **CueStore** | Playback | Eight stored regions, the same eight-cue scheme the movie decks have |

The Recording zone records the microphone. Mic is armed by default, so it is
open as soon as Audio is on.

#### Playheads

Three more readers of the **same** Playback zone — its partition, its Start and
Length, its Unsafe. What each has of its own is what makes it a voice.

| Parameter | Range | Description |
|-----------|-------|-------------|
| **Run Head 2 / 3 / 4** | TOGGLE | Start or stop that playhead |
| **Rate 2 / 3 / 4** | −4 … 4 | Its speed; negative plays backwards. Defaults are 0.5, −1 and 2, so switching all three on gives the zone at half speed, backwards and double speed at once |
| **Level 2 / 3 / 4** | 0–1 | Its fader |

Head 1 is the Playback zone itself. Move or resize the PLAY handle on the Tape
and all four follow. Every one of these is a controller target — an LFO or a
Step Sequencer on a Rate is the quickest way to hear what they are for.

#### Spectral Writer

Turns a picture into sound: it reads the **current output frame** — whatever
ImWeb is showing, with the whole effect chain in it — and renders it once into
a region of tape, after which it is ordinary tape. Rows become pitches, columns
become time.

| Parameter | Description |
|-----------|-------------|
| **Partition Spec** / **Start Spec** / **Length Spec** / **Unsafe Spec** | Where on the tape the render lands |
| **Scale** | 36 to choose from — see the list below |
| **Root** | Lowest pitch, in semitones (45 = A2, 110 Hz) |
| **Rows** | How many pitches (4–128). A request, not a promise: rows that would land above the highest frequency the tape can hold are dropped |
| **Columns** | How many time steps the picture is read as (2–1024) |
| **Slow ×** | 1–16. Renders the picture that many times too high and that many times shorter, made to be played back slow: set the Playback zone's **Rate** to 1 ÷ this number and it comes out the full length, at the pitch Root says, with the grain of slowed tape in it. The Tape shows the shortened zone |
| **Tilt** | −1 to 1. Gives each row its own speed. Above 0 the high rows play the picture once across the zone, and the lower a row is the faster it runs and the more often it repeats the picture — the lowest up to 8 times at 1. The repeats are always whole numbers — 1, 2, 3 … — so every row ends together at the end of the zone and the render loops cleanly; you hear the same picture as a canon, 2 against 3 against 4. Because of that Tilt moves in steps: it starts to act at about 0.2 (the lowest rows go to 2 repeats) and adds faster bands as it rises. Below 0 it is the other way up. Nothing is cut off. 0 = off |
| **Contrast** / **Floor** | How brightness becomes loudness; Floor silences the faint rows so the render is not a wash of every pitch at once |
| **Pan Image** / **Pan Width** | Off / Colour / Spread / Sweep — how the picture becomes stereo position; Width 0 = mono |
| **Level Spec** | Render level |
| **Render** / **Cancel** | Write the picture into the tape — this **overwrites** that region |

**Scales.** *Twelve-tone:* Chromatic, Major, Natural minor, Harmonic minor,
Melodic minor, Dorian, Phrygian, Lydian, Mixolydian, Locrian, Pentatonic,
Minor pentatonic, Blues, Whole tone, Octatonic, Hungarian minor, Double
harmonic, Phrygian dominant, Hirajoshi, In-sen, Messiaen 3, Fifths, Octaves.
*Microtonal:* Quarter-tone, 19-tone equal, 31-tone equal, Slendro, Pelog
(an approximation), Just major, 7-limit just, Bohlen-Pierce (repeats at 3:1,
not at the octave). *Series:* Harmonic series, Subharmonic series, Odd
harmonics, Stretched harmonics (bell-like), Mel (spaced as the ear hears
pitch, from Root to about 12 kHz).

If Start is above 0 and the zone would run past the end of its partition, the
render is shortened to fit. Turn **Unsafe Spec** on to let it cross.

#### Stretch

Makes a sound on the tape many times longer without changing its pitch — the
PaulStretch method: long, overlapping slices whose phases are scrambled, so the
result is a smooth wash at any amount instead of a slowed-down recording.

It reads **what the Playback zone is set to** and writes into its own zone.

| Parameter | Range | Description |
|-----------|-------|-------------|
| **Partition Str** / **Start Str** / **Length Str** / **Unsafe Str** | | Where the result is written. Starts on P1, because it may not overlap the Playback zone it reads from |
| **Stretch ×** | 2–100 (default 8) | How many times longer |
| **Window** | 0.05–1.5 s (default 0.25) | The grain of it. Short keeps the rhythm of the source and sounds granular; long loses every attack and becomes a smooth wash |
| **Level Str** | 0–1 | Level of the result |
| **Stretch** / **Cancel Stretch** | | Write it — this **overwrites** that region. It stops when the zone is full or the source runs out, whichever comes first |
| **Freeze** | | Holds one moment instead of moving through the sound: the first **Window** of the Playback zone, as a steady drone that fills the whole Stretch zone. Move the PLAY handle's left edge to choose the moment |

A loud source cannot push the result over full level: the top of the range is
rounded off softly. A stretch renders about four times faster than it plays. The same stretch of the
same material gives the same sound every time. A steady tone comes out with a
slow shimmer; that is the character of the method.

#### Corpus

A map of the tape's sound. **Analyse** cuts the tape into short grains
(**Grain Hop**, **Analysis Window**) and measures each by **Loudness**,
**Brightness**, **Pitch** and **Periodicity**; **Cancel Analysis** stops it.
Choose two measurements as **X Axis** / **Y Axis** (default Brightness against
Loudness) and the pad draws every grain as a point. Drag on the pad — or drive
**Corpus X** / **Corpus Y** with any controller — to point the grain player at
the sounds there. A position on the pad means "this bright, this loud", not a
place in the picture.

#### Grain Player

| Parameter | Range | Description |
|-----------|-------|-------------|
| **Partition Grain** | P0–P3 | Which partition it reads |
| **Grain Pos** | 0–1 | Position within the partition — attach an LFO for time-stretch |
| **Run Grain** | TOGGLE | Start / stop |
| **Grain Size** | 5–500 ms | Length of each grain |
| **Density** | 1–200 /s | Grains per second |
| **Grain Pitch** | ±24 st | Transposition |
| **Spray** | 0–500 ms | Random scatter of each grain's read position, either side of Grain Pos |
| **Level Grain** | 0–1 | Level |
| **Unsafe Grain** | TOGGLE | Read across the whole tape |

#### Voice

A synth voice: **Voice** (on/off), **Source** (Osc / Noise), **Wave** (Sine /
Saw / Square / Tri), **Pitch** (12–120 semitones; 57 = A3, 220 Hz), **FM Ratio**
and **FM Index** (0 = no FM), **Colour**, a filter — **Cutoff** (semitones),
**Resonance**, **Filter Type** (continuous: low-pass → band-pass → high-pass →
notch) — then **Drive** and **Level**.

#### What a Display State captures

Performance controls (zone regions, rates, levels, the voice, grain settings,
the corpus axes) **are** captured by Display States. Setup actions are **not**:
Audio On, Tape length, Mic, Monitoring, the partition layout, the cue slots,
Render / Cancel, and the corpus analysis settings. Recalling a State therefore
never erases tape, re-renders, or opens a device.

---

### AI Narrator (𝔸)

Live text description of the performance, shown as an overlay. Requires a provider (set via ⚙ → AI). It runs on the interval you set, but **only speaks when something has changed** — an untouched patch is not re-described every interval.

With **Narrator sees canvas** on (AI settings → Canvas vision), it describes the picture — colour, movement, texture — rather than the patch. Vision is off by default and costs roughly 1k extra input tokens per call.

Toggle with `N` key, the 𝔸 button, or the labelled Run button in the AI settings panel.

---

### AI Coach (⬡)

Periodic suggestions for the next move, based on recent parameter changes — and, with **Coach sees canvas** on, on the picture itself ("too dark", "gone static"). Like the Narrator, it only calls the provider when something has changed.

The suggestion toast fades after 2.5 seconds so it never sits over the output; the last 8 suggestions are kept in the **COACH SUGGESTIONS** list in the AI settings panel.

Toggle with `P` key, the ⬡ button, or the labelled Run button in the AI settings panel.

---

### AI Token Meter

The AI settings panel counts tokens for this session, the last call, per provider:model, and all time — read from each provider's own usage report, never estimated. Cost is shown where a published rate is on file; local Ollama is a real `$0.00`.

---

### OSC (Open Sound Control)

Connect external tools (Max/MSP, Pure Data, TouchOSC, a Flic button) via a WebSocket OSC bridge. A browser cannot open a UDP socket, so run the bundled relay first:

```bash
node tools/osc-relay.mjs            # UDP 9000 → WebSocket 8080
```

- **Addresses** (values are normalised 0–1, not raw units):
  - `/imweb/<paramId> <value>`: set a parameter. A toggle takes >0.5 as on, which suits a widget that sends the state it shows.
  - `/imweb/toggle/<paramId>`: flip a toggle on the press and ignore the release. Use this for a Flic or any momentary button.
  - `/imweb/trigger/<paramId>`: fire a trigger on the press and ignore the release.
  - `/imweb/state/<n>`: recall Display State n of the current bank.
  - `/imweb/preset/<n>`: load bank n.
  - A message with no argument counts as a press.
- **Feedback:** while connected, ImWeb reports changes back, batched every 50 ms with one message per parameter, so a layout follows state recalls, LFOs and the mouse. It reports **only the parameters your controller actually talks to**: a learned binding reports to its own address (a fader at `/1/fader1` tracks `/1/fader1`), and a parameter the controller has driven by id reports as `/imweb/<paramId>`. Everything else is silent — without that narrowing a patch with LFOs running measured 70–90 messages a second at a device with nothing to display. A value the remote has just set is not sent straight back to it, and triggers are not sent. A display-only widget that never sends anything is never heard from and so gets nothing; touch it once, or learn it, and it starts tracking. On a **mapping-page switch** each learned control is sent the position of the parameter now behind it, so a TouchOSC layout repositions itself instead of showing the previous page — a remote can be told where to be, which is why OSC bindings skip soft takeover. The relay sends feedback to its third argument, which should be the port your app receives on (`node tools/osc-relay.mjs 9000 8080 192.168.1.20:9001`). Without that argument it replies to the last device that sent OSC, at the port it sent from.
- **OSC Learn** (easiest route): right-click any parameter row → **OSC Learn**, then press the button or move the fader on your controller. The address it sends binds to that row, so you never type a parameter id into the controller app — point it at `/flic/1` or anything else you like. ImWeb listens for about a second and binds **the control that moved**, so a layout that streams an accelerometer or a Max patch sending continuously does not steal the binding: a swept fader beats anything jittering in place, and a button that speaks once beats a stream running at sixty a second. `/imweb/...` addresses are never learned (they already work by id). The badge then reads `OSC:/flic/1`, the arm lasts 10 seconds, and the traffic during the window does not drive the parameter being learned. Learned bindings survive a reload (mapping autosave) and are saved in banks and `.imweb` files. A learned button flips a toggle on the press, fires a trigger once, and drives a continuous parameter by value — a button that sends no value counts as full scale.
- **Latch** (any button, not just OSC): right-click a parameter's badge → **Latch (press alternates)**. On a continuous parameter, each press then alternates between that row's **min and max fields** — which is what lets a press-only device like a Flic drive it both ways, instead of only upward. The badge shows `⇄` while it is on, the release never acts, and the press always travels to whichever end the value is further from, so a state recall cannot leave the button out of step. Off by default; not offered on a toggle (a press already flips one) or on a stick axis (that is a position, not a button — for a stick, see **Relative** under Gamepad).
- **Status:** OSC dot in status bar (click to toggle/connect)

### ImWeb Remote (phone / iPad)

ImWeb's own remote: a page you open in Safari on a phone or iPad on the same
Wi-Fi. It shows the current bank's Display States as big named tiles and up to
4 pages of 12 controls you choose, by their real names and in real units, and
it follows everything ImWeb does. The layout is made in ImWeb, never on the
phone, and there is no app to install.

1. Run the relay on the Mac: `node tools/osc-relay.mjs`. It prints the address to
   open on the phone, such as `http://192.168.1.20:8080/`.
2. In ImWeb, connect OSC to `ws://localhost:8080` (click the OSC dot in the
   status bar). After the first time it reconnects by itself.
3. Right-click any control → **Remote page 1 2 3 4**: click a number to put it
   on that page, or to move it there from another page; **✕** takes it off.
   A page holds 12. The layout is saved with the project.
4. Open the printed address in Safari on the phone or iPad.

- **Pages** are the tabs along the bottom. Only pages with something on them
  get a tab. Switching is a tap, never a swipe, so a fader drag can't flip the
  page by accident. Each phone or iPad remembers the page it was on.
  **Naming a page:** right-click anything on it → **Page 2 name**, type
  ("Drums", "Ending", up to 16 characters) and its tab says that instead of
  Page 2. It is saved as you type; Enter closes the menu, Escape undoes. A name
  stays with its page when you empty it; clear the field to go back to the
  number.
- **Layout:** a page is 12 slots: one row of strips on an iPad in landscape, 6×2
  in portrait, 4×3 on a phone. A strip keeps its width when a page holds fewer,
  so a fader is always where your hand expects it. Knobs, buttons and keys take
  half a slot, so two stack in one.
- **Faders** move relative to where your finger lands, so touching one never
  makes the value jump. Full range is the same finger travel on every device.
  **Knobs** turn with the same up/down drag. A control in degrees (hues,
  rotations) is a knob by itself; for any other, right-click → **Shown as
  Fader / Knob**. **Spring** (same menu row) makes a fader or knob glide back
  to where your finger landed when you let go, in about 0.15 s: push it and the
  picture blooms, let go and you are back on the Look. Its name on the remote
  ends in ↺. **Toggles** switch on a tap, **triggers** fire on a tap,
  and a choice with up to 6 options shows a button per option. A longer
  list, such as a source, shows the current option by name with ◀ ▶ to step;
  tap the name for a grid of every option. If the row's min/max fields narrow
  a list or a range, the remote uses the same narrower span.
- **Tilt** (top right) turns the device's motion sensors into three
  controllers. In ImWeb, right-click a control → **Tilt X** (toward / away from
  you), **Tilt Y** (left / right) or **Compass** (turning on the spot). On the
  remote, hold **Tilt** and move the device; let go and the values stay where
  they are. A quick tap latches it on instead, so both hands are free: the
  button shows **Tilt ●** until you touch it again (it also lets go when the
  page is put away). It is relative, like the faders: the pose you grab the device in is
  the starting point, so pressing Tilt never makes a value jump. 90° of tilt or
  180° of turning covers the full range. The button is dashed until the sensors
  are allowed (on iPhone/iPad: tap it once and choose Allow, each time the page
  is opened). Tilt needs the secure address: on the Mac run
  `node tools/remote-cert.mjs` once, restart the relay, and it prints an
  `https://…:8443/` address plus how to make the device trust it (a
  certificate to install once per device). The plain address keeps working,
  without Tilt.
- **Shake** uses the same Tilt button. Right-click a control in ImWeb →
  **Shake (Remote)**, then hold or latch **Tilt** and shake the device. The
  value is how hard it is moving: a flick gives a pulse that falls back in
  about a third of a second, steady shaking holds a level, and a device held
  still gives 0.
- **North** is a true compass, and also uses the Tilt button. Right-click a
  control in ImWeb → **North (Remote)**, then hold or latch **Tilt**. The
  value is which way the top of the device points: facing north is the
  middle, turning east raises it, turning west lowers it, and it wraps only
  at due south. Unlike **Compass** it does not start from where you grabbed:
  the same direction in the room is always the same value. Hold the device
  fairly flat for a steady reading, and keep it away from speakers and steel.
- **Mic** sends the device's microphone level. Right-click a control in ImWeb
  → **Mic (Remote)**, then tap **Mic** on the remote and allow the microphone;
  tap again to switch it off. Only the level is sent, never the sound. It is
  scaled like ImWeb's own Sound controller, and it switches off by itself when
  the page is put away. It needs the secure address, like Tilt.
- **State tiles** recall that Display State. The lit tile is the active one.
  They stay in one row on every page; if the bank has more than fit, the last
  tile is **More…**, which opens all of them.
- **Movie clips:** right-click any clip in a deck's rack → **Clip picker on the
  Remote 1 2 3 4**. The picker shows the racked clips by name, and empty slots
  are dimmed. (The deck's **Clip** row has the same menu. It sits at the end
  of the deck's controls, below the cue row.)
- **A key on a page:** open the keyboard help (**?**), right-click a key such as
  **K** → **Remote page 1 2 3 4**. It becomes a button beside the faders, lit
  while you hold it.
- **⌨ Keys** (top right) opens ImWeb's performance shortcuts as named buttons:
  Camera (V), Movie A (M), Keyer (K), Blend (B), Solo (S), Hold (H), Tap tempo
  (T) and the rest of the single-key ones, plus any key you bound yourself
  with right-click → **Key...**. A button presses the key in ImWeb, so it does
  exactly what the key does. Keys that save, open or reset are not offered. If
  the keyboard lock in ImWeb's top bar is on, letter keys are blocked here too.
- Everything follows ImWeb: a recalled state, a Look, the AI or a hand on the
  Mac moves the controls on the phone. A control you are holding is left alone.
- The remote uses the OSC protocol (`/imweb/<paramId>`, `/imweb/toggle/…`,
  `/imweb/state/<n>`), so it works beside a Flic or TouchOSC on the same relay.
- It doesn't work: read the relay's log first. `browser ↔ browser` lines mean
  the phone and ImWeb are talking. If they never appear, check that ImWeb's OSC
  dot is on and that the phone is on the same network.

---

### Parameter Lock

Right-click any parameter → "Toggle Lock". Locked parameters ignore all controller input and appear greyed out. Right-click again to unlock.

---

### Parameter Search

Press `Cmd+K` (Ctrl+K) — or `/` on a US keyboard — to open a search overlay. Type to filter all parameters. Results navigate to the correct tab and highlight the parameter row. Press `Esc` to close.

---

### Detachable Panels

Click the ⊞ button in any section header to detach it as a floating panel. Drag by the title bar to reposition. Click ✕ to re-attach.

---

## 10. Keyboard Shortcuts Reference

### Navigation

| Key | Action |
|-----|--------|
| `?` | Keyboard help overlay |
| `Cmd+K` / `Ctrl+K` | Parameter search — works on every keyboard layout |
| `/` | Parameter search (US layout; on layouts where `/` needs Shift, use `Cmd+K`) |
| `Shift+G` | Guided tour |
| `Shift+P` | Float / dock signal path (floating always shows it) |
| `I` | Parameter OSD on/off (feedback text over the canvas) |
| `U` | State bar show/hide (canvas reclaims the strip) |
| `G` | Cycle canvas interaction mode (Camera / Pad / Locked / Draw / Warp) |
| `⌥G` | Same, backwards |
| `F` | Fullscreen (double-clicking the canvas does the same) |
| `Shift+V` | Output spy toggle |
| `D` | Debug overlay |

### Sources & Playback

| Key | Action |
|-----|--------|
| `V` | Toggle camera |
| `M` | Toggle movie playback (Deck A) |
| `Q` | Cycle Foreground source — in the LAYERS dropdown's order |
| `A` | Cycle Background source — same order |
| `Z` | Cycle DisplaceSrc — same order |
| `⇧Q` `⇧A` `⇧Z` | Same three, stepping backwards |
| `Shift+0–8` | Select a clip on the **Movie A** rack — `Shift+0` is an alias for clip 1, not a ninth slot |
| `Option+0–8` | Select a clip on the **Movie B** rack — `Option+0` is an alias for clip 1 |
| `C` | Capture frame to stills buffer |

`Q` / `A` / `Z` step through sources in exactly the order the Mix ▸ LAYERS
dropdowns list them (Live In → Media → Generators → From the Signal → Mix), not in
internal index order, so the keyboard and the menu always agree.

### Effects & Processing

| Key | Action |
|-----|--------|
| `K` | Toggle keyer |
| `B` | Toggle blend (motion persistence) |
| `S` | Solo (bypass all effects) |
| `X` | Toggle external key |
| `Shift+Esc` | The panic button — after a confirm, resets all parameters to defaults **and clears every controller assignment**; layers go back to Camera |

### Memory

| Key | Action |
|-----|--------|
| `0–9` | Recall State at index |
| `Cmd+Shift+0` | Neutral State (reset all params, keep controllers). Moved off `Shift+0`, which now selects a clip |
| `Shift+S` | Quick-save State to next empty slot (auto-thumbnail) |
| Numpad `✱`, then `0–9` | Store the current look into State 0–9 |
| Numpad `+` / `−` | Next / previous Bank — the numpad keys only; the main-keyboard `+`/`−` do not switch Banks |

### Global

| Key | Action |
|-----|--------|
| `T` | Tap tempo |
| `H` | Fade to black (toggle) |
| `Cmd+S` | Save project → asks for a project name, then downloads `.imweb` |
| `Cmd+E` | Export `.imweb` straight away, no name prompt |
| `Cmd+O` | Import `.imweb` project |

### AI & Tools

| Key | Action |
|-----|--------|
| `N` | Toggle AI Narrator |
| `P` | Toggle AI Coach |

---

## 11. File Formats

| Format | Direction | Description |
|--------|-----------|-------------|
| `.mp4 .webm .mov .avi` | Import | Video clips |
| `.png .jpg` | Import | Still images → stills buffer |
| `.glb .gltf` | Import | 3D models (with optional Draco compression) |
| `.obj` | Import | 3D mesh |
| `.stl` | Import | 3D mesh (binary or ASCII) |
| `.dae` | Import | Collada 3D model |
| `.cube` | Import | 3D LUT colour grade |
| `.imweb` | Import/Export | Full session — all Banks, Tables, Warp Maps, settings |
| `.imbank` | Import/Export | Single Bank — share a performance patch |
| `.imstate` | Import/Export | Single State — share one snapshot |

### Video Format Guide

Most video files from phones and cameras play without any conversion. For **frame-accurate `MoviePos` scrubbing**, clips should be All-Intra encoded.

| Format | Browser playback | Scrubbing |
|--------|-----------------|-----------|
| H.264 MP4 (phone/camera) | Yes | Approximate |
| H.264 MP4 All-Intra | Yes | Frame-accurate |
| WebM VP8 / VP9 | Yes | Approximate |
| H.265 / HEVC | Safari only | — |
| ProRes, DNxHD, RAW | No | — |

### imweb-prep.js — Video Converter

The companion script `imweb-prep.js` converts any supported video to the optimal ImWeb format automatically.

**Requirements:** Node.js + FFmpeg

```bash
# Install FFmpeg (macOS)
brew install ffmpeg

# Install FFmpeg (Linux)
apt install ffmpeg

# Run the converter
node imweb-prep.js
```

**Workflow:**

1. Drop raw video files into `_raw_videos/`
2. Run `node imweb-prep.js`
3. Converted files appear in `_imweb_ready/` with suffix `_ALL-I.mp4`
4. Files in `_imweb_ready/` are added to the Movie Library at startup

#### Clips prepped before v0.14 need a one-off remux

The converter now writes a **faststart** MP4 — the `moov` atom is placed at the
*front* of the file. Without it a browser cannot report a clip's duration until it
has read to the *end* of the file, which on a 200 MB+ All-Intra clip means metadata
takes seconds to arrive or never arrives under load. That was the cause of clips
loading only up to the eighth slot and of Library rows sitting at "…".

To fix existing files without re-encoding (lossless, seconds per file):

```bash
cd _imweb_ready
for f in *.mp4; do
  ffmpeg -v error -i "$f" -c copy -movflags +faststart "fs_$f" && mv "fs_$f" "$f"
done
```

Back up first. To check whether a file is already faststart, list the first two
top-level atoms — `moov` must come *before* `mdat`:

```bash
ffmpeg -v trace -i file.mp4 -f null - 2>&1 | grep -m2 -E "type:'(moov|mdat)'"
```

**Output specification:**

| Parameter | Value |
|-----------|-------|
| Codec | H.264 (libx264) |
| Profile | Main |
| GOP | 1 (All-Intra — every frame is a keyframe) |
| Quality | CRF 18 (high quality, visually lossless) |
| Pixel format | yuv420p (required for WebGL) |
| Dimensions | Forced even (prevents WebGL texture errors) |
| Audio | Stripped (saves CPU decoding overhead) |
| Preset | fast + tune fastdecode |

---

## 12. Performance & Troubleshooting

### Performance Tips

- Reduce sequencer frame counts (they each consume full-resolution VRAM)
- Turn off the 3D scene depth pass when not using it (`scene3d.depth.active = OFF`)
- Reduce noise octaves for lower GPU load
- Ghost mode has no performance impact — it is purely CSS

### Status Bar Profiler

The FPS / CPU / VRAM display at the top left shows:
- **FPS:** Frames per second
- **CPU:** Average JS time per frame (in ms)
- **VRAM:** Estimated render target memory usage

VRAM shown in red when above 800MB.

### Browser Support

| Browser | Status |
|---------|--------|
| Chrome 113+ | Recommended — full support |
| Firefox | Works; minor WebGL differences |
| Safari | Works with minor WebGL limitations |

### Common Issues

| Symptom | Cause | Fix |
|---------|-------|-----|
| Canvas blank on load | No camera permission | Allow camera access in browser |
| No MIDI input | Browser MIDI not granted | Allow MIDI in browser permissions |
| Very low FPS | Many effects active | Reduce active effects |
| Second screen black | Popup blocked | Allow popups from localhost |
| Audio reactive not working | Mic permission not granted | Allow microphone in browser |
| Movie clip won't load | Unsupported codec | Convert with `node imweb-prep.js` |
| MoviePos scrubbing jumpy | Non-All-Intra encoding | Convert with `node imweb-prep.js` |
| Only the first 7–8 clips load; the rest time out | Clips prepped without faststart — `moov` at end of file, so duration cannot be read | One-off remux with `-movflags +faststart` (see §*Clips prepped before v0.14*) |
| Library rows stay at "…" and never show a duration | Same cause | Same fix |
| Newly selected clip shows a still frame that never moves | Clip is still fetching its first data | Expected briefly on an idle slot's first play; if permanent, the clips are not faststart |
| Movie B selected as a layer but nothing appears | Deck B switched off | Routing a layer to it now switches it on; otherwise use `MovieOn B` in the Movie B panel |
| Camera won't start on iPad | Insecure (http) origin | Serve with `npm run dev:https`; trust the mkcert CA on the device |
| Tilt/Compass give no values | iOS motion permission not granted | Tap **Enable Motion** (GLOBAL); if no prompt appears, fully close the tab and reopen |
| Desktop framerate low on MacBook | macOS routed the browser to the integrated GPU | Disable "Automatic graphics switching" (Battery → Options), relaunch browser |

---

## 13. Touch & Mobile Performance

ImWeb runs as a full touch instrument on the iPad (and other tablets).
Screens ≤900 px wide — or any large touch device up to 1366 px with no
mouse — get a dedicated mobile layout; desktop is unchanged.

### Serving to an iPad

Run the dev server with `npm run dev:https` and open
`https://<your-mac-ip>:5173` on the iPad. HTTPS is required for the
camera, microphone, and motion sensors (install the mkcert root CA
profile on the iPad once — no certificate warnings after that).
Plain `npm run dev` stays http for desktop work.

### Canvas touch grammar

Touch behaviour on the output canvas is governed by **Touch Mode**
(`touch.mode`, Output ▸ Global / BPM / Morph). It has five settings, and `G` cycles all of them:

| Mode | Canvas does |
|------|-------------|
| **Camera** | Orbits, pans and zooms the 3D scene |
| **Pad** | Drives every mouse-X/Y-mapped parameter |
| **Locked** | Nothing — the safe setting mid-performance |
| **Draw** | Draws into the Draw Layer (§4.9) |
| **Warp** | Draws into the warp map (§5.6) |

The gesture table below describes the first three:

| Gesture | Camera mode | Pad mode | Locked |
|---------|-------------|----------|--------|
| 1-finger drag | Orbit 3D scene (endless — wraps past 360°) | Drive all mouse-X/Y-mapped params (crosshair shows the point) | — |
| 1-finger flick | Orbit coasts with momentum; touch again to stop it | — | — |
| 2-finger pinch | Zoom (scene scale) | Centroid drives pad | — |
| 2-finger double-tap | Toggle fullscreen | Toggle fullscreen | Toggle fullscreen |
| 3-finger tap | Cycle Touch Mode (flashes `MODE: …` on screen) | same | same |
| 3+ fingers held | Clutch — all gesture output suspends | same | — |

Grabbing the canvas in Camera mode takes control from auto-spin: the
current pose freezes into the rotation params and the spins zero, so
your finger owns the object. In Pad mode a crosshair marks the active
X/Y point — full brightness while touching, a faint ghost where the
values rest after release, hidden outside Pad mode.

### Mobile state bar

On mobile the 32-tile state bar becomes a hybrid row:

`[○ Clear] [＋ Save] [ scrolling state thumbnails ] [⋯ More]`

- **＋ Save** — quick-saves the current state to the next empty slot
  (same as `Shift+S`), with auto-thumbnail
- **○ Clear** — neutral state (same as the desktop ○ tile)
- **Thumbnail strip** — tap to recall; the active state is ringed and
  kept in view; **long-press a thumbnail** for Duplicate / Clear
- **⋯ More** — opens a full-screen pad grid of all 32 states with the
  same Save/Clear actions and long-press menu

### Touch editing in the panels

- **Double-tap** a parameter row → reset to default (as desktop
  double-click)
- **Double-tap** the value field or a min/max range field → inline
  numeric entry (iOS decimal pad; the ⌨ ImWeb virtual keyboard also
  types directly into the focused field — use it for negative numbers,
  which the iOS decimal pad cannot enter)
- **Fast flick** on a parameter row → the value glides with momentum
  and friction; touching the row again, or any controller writing the
  parameter, stops the glide instantly. Slider drags position
  absolutely and never glide.
- **Long-press** a controller badge → controller settings popover;
  long-press a row → full context menu. Every long-press in ImWeb is
  the same 400 ms.

### Desktop canvas controls (mouse / trackpad)

The same grammar reaches the desktop, gated on the same Touch Mode
(Camera mode):

| Input | Action |
|-------|--------|
| Left-drag on canvas | Orbit the 3D scene — release with speed and it coasts with the same momentum as a touch flick |
| Right-drag on canvas | Pan (`scene3d.pos.x/y`) |
| Wheel / trackpad pinch | Zoom (`scene3d.scale`) — eased so notches feel continuous. `canvas.wheelZoom` (**Wheel Zoom**, default on) disables it; `canvas.wheelSens` (**Zoom Sens**, 0.1–3) scales it. Both in the GLOBAL section |
| `G` key | Cycle Touch Mode — all five (trackpads never see 3-finger taps, macOS consumes them) |

### Camera on mobile

The status bar gains a **⇄ flip** button (front/back camera). The front
camera mirrors automatically (selfie convention) via the slot-based
**Mirror FG / Mirror BG** toggles in the Layers section — mirror flips
whatever source occupies that layer and composes with the layer's
colour correction. The **Cam Device** dropdown (Layers section) lists
all cameras once permission is granted.

---

*ImWeb v0.11 — H. Karlsson*
*Original Image/ine: Tom Demeyer, STEIM Foundation, Amsterdam*
