# ImWeb

![ImWeb Preview](assets/preview.png)

[![License: AGPL v3](https://img.shields.io/badge/License-AGPL%20v3-blue.svg)](https://www.gnu.org/licenses/agpl-3.0)
[![Version](https://img.shields.io/badge/version-v0.31.0-brightgreen)](CHANGELOG.md)
[![Tests](https://github.com/imweb-project/ImWeb/actions/workflows/test.yml/badge.svg)](https://github.com/imweb-project/ImWeb/actions/workflows/test.yml)
[![Open Collective](https://img.shields.io/badge/Open%20Collective-support-7FADF2?logo=opencollective&logoColor=white)](https://opencollective.com/imweb)
[![Live Demo](https://img.shields.io/badge/demo-live-orange)](https://imweb.image-ine.org)
[![YouTube](https://img.shields.io/badge/YouTube-%40imweb.instrument-red?logo=youtube&logoColor=white)](https://www.youtube.com/@imweb.instrument)

**ImWeb is Image/ine — reimagined** — The legendary real-time video synthesis instrument created by Tom Demeyer and Steina Vasulka at STEIM Amsterdam, continued in the modern browser and pointed toward what comes next. Free, open source, no installation required.
→ **[Try it live → imweb.image-ine.org](https://imweb.image-ine.org)**

▶ **[Watch the 77-second showreel](https://youtu.be/u24A9cMI2NY)**, and more clips on the [ImWeb YouTube channel](https://www.youtube.com/@imweb.instrument)

💖 **[Support ImWeb on Open Collective](https://opencollective.com/imweb)**

![The ImWeb window: the output in the middle, tabs and control panel on the right, saved States along the bottom](docs/img/interface-overview.jpg)

![One camera picture four ways: untouched, Kaleidoscope, Rutt-Etra scan lines, and a 3D knot leaving feedback trails](docs/img/effects-examples.jpg)

---

## Contents

[What This Is](#what-this-is) · [Quick Start](#quick-start) · [Features](#features-v0310) · [Keyboard Reference](#keyboard-reference) · [Architecture](#architecture) · [Roadmap](#roadmap) · [Contributing](#contributing) · [Credits](#credits) · [License](#license) · [Support](#support)

---

## What This Is

Image/ine was a rare instrument. Created at STEIM Amsterdam in the 1990s by Tom Demeyer in close collaboration with Steina Vasulka — one of the founders of video art — it treated video as a malleable, real-time medium for artistic performance. It ran on Mac OS 9 (1997) and later OS X (2008). No equivalent free tool has existed since.

ImWeb is a ground-up reimagining for the modern browser — an instrument rooted in the original's philosophy, extending a signal path that has always pointed toward what comes next.

**Built with** Three.js, Vite, and raw WebGL shaders — no framework dependencies, nothing between the artist and the signal.

**Signal path:**

```
INPUT SOURCES
  Camera · Movie A · Movie B · Stills Buffer · Color · Noise
  3D Scene · Draw · Growth · Slit Scan · Sequencer · GPU Particles · SDF Raymarcher
  Rutt-Etra · Shader Code · Time Displace · Volume · Delay · Motion …   (36 in all)
        ↓ any two into ↓
  Mix 1 | Mix 2 | Mix 3   (crossfade / Add / Multiply / Luma Mask / Displace)
        ↓ assigned to ↓
  Foreground | Background | DisplaceSrc
        ↓ effects chain ↓
  TransferMode → Displacement → WarpMap → Keyer → Blend
  → ColorShift → LUT → Interlace → Fade
        ↓
  Output canvas → fullscreen / second monitor / WebM record
```

---

## Quick Start

**Requires Node 18+**

```bash
npm install
npm run dev
# → open http://localhost:5173
```

Chrome 113+ recommended for best WebGL performance.
Firefox and Safari supported in WebGL mode with minor limitations.

---

## Features (v0.31.0)

### Input Sources

- Camera (WebRTC, auto-start on load)
- Movie Library — unlimited catalogue of clips with thumbnail, duration and filter box; auto-loaded from `_imweb_ready/` on startup; drag a row onto a deck or use `→A` / `→B`
- Movie decks A and B — two independent engines, 8 loaded clips each; speed (±3×), loop range, position scrub, BPM sync, mirror, mute; a full rack evicts its oldest clip, never the one playing
- Mix buses ×3 — Mix 1/2/3, each crossfading or combining any two sources (Add, Multiply, Luma Mask, Displace); the mixed signal is itself a source, so it can be composited, captured and time-displaced
- Analog TV — Phase 1 signal simulator (720×480); 4:3 cropping; hue/sat/bright/contrast grading
- Stills buffer — capture up to 64 frames (8×8 grid), FrameSelect 1/2/3
- Color source (HSV solid)
- Noise source (pixel)
- 3D scene — all geometry, transforms, material, camera; GLTF/GLB/OBJ/STL import; auto-spin; Cloner (MoGraph InstancedMesh) with Twist/Scatter/Wave/ScaleStep effectors; Blob/Morph vertex displacement; N-D Hypercube engine (4D–12D) with edge/face/instancer rendering; real-time pipeline texture on instancer geometry
- Slit scan buffer
- Draw layer (freehand canvas)
- Text layer
- GPU particle system
- Sequencer buffers ×3 — record and loop any source; variable frame count (4–480 frames)
- SDF raymarching generator — GPU-raymarched metaballs routable as pipeline source; Sphere/Box/Torus shapes; KIFS fractal folding; camera navigation; domain repetition; surface displacement; luma warp; triplanar video texturing; AO + glow; HSV colour; glass refraction + Fresnel; dedicated texSrc/refractSrc routing
- Growth — reaction-diffusion and related growth engines (incl. a Neural Cellular Automaton), seeded from Draw or any source; panel in the Draw workspace
- Volume — the recorded video history as a block of (x, y, time): orbit it as an object or cut a plane through it
- Shader Code — the Shader Code (GLSL) shader as a source of its own, reading any source as its input
- From the Signal — Time Displace, Warp Tape, Slit Scan, Video Delay, RGB Channel Delay and Motion Extraction, each with its own source selector
- Rutt-Etra Scan Processor — the 1972 scan processor, scanlines deflected by the luminance of any source and viewed through an orbiting perspective camera; drawn as beams or spherically shaded dots with independent widths; depth transfer function (gamma + pivot); asymmetric temporal slew in seconds, so live video becomes a viscous topography rather than jittery spikes; phosphor persistence with spatial bleed; phosphor tint or the source's own colour; full 360° orbit on both axes and free placement; and the raster wraps onto a Plane, Sphere, Cylinder, Torus, Catenoid, Helicoid or Gyroid
- Drag-and-drop to load video/image files

### Effects Chain

- TransferMode — 22 blend modes (Add, Difference, Multiply, Screen, Overlay, etc.)
- Displacement (amount, angle, offset, RotateGrey)
- WarpMap — draw the displacement map directly on the output canvas, or drive the same brush from LFO/MIDI/OSC via WarpDrawX/Y; shared Radius and Strength; 16 slots and 8 procedural shapes recallable from a controller, with timed crossfade between maps
- Luminance keyer (White, Black, Softness)
- Blend / frame persistence / motion blur
- ColorShift
- 3D LUT colour grading (.cube files)
- Interlace
- Fade
- Mirror / Quad mirror
- Kaleidoscope
- Bloom
- Vignette
- Chroma key (colour picker)
- Film grain, scanlines
- Video delay line
- Pixel sort
- Levels correction
- Stroboscope

### Controller Mapping

Right-click any parameter to assign:

- Mouse X/Y
- MIDI CC (with channel filter)
- LFO (Sine/Triangle/Sawtooth/Ramp Down/Square/S&H; BPM sync; beat retrigger)
- Audio FFT (bass / mid / high)
- Audio beat detection + auto-BPM
- Random
- Fixed value
- Key (keyboard trigger)
- Expression (math formula)
- OSC address (TouchOSC, Max, a Flic button) — or just **OSC Learn**: press the control and it binds
- Gamepad stick or button — or **Gamepad Learn**: move the control and it binds, whatever the pad calls it
- **Latch** — a button alternates a continuous parameter between the row's min and max
- **Relative sticks** — a stick pushes the value and lets go of it, instead of springing back
- **Four mapping pages** for every physical input (MIDI, OSC, gamepad), with soft takeover where a control has a position to take up
- Parameter lock
- Slew/smoothing (configurable lag time)

### Automation & Sequencing

- Automation recorder — record parameter movements, loop playback
- Step sequencer — rhythmic preset recall; configurable pattern
- Preset morph — smooth crossfade between two preset states

### MIDI

- MIDI CC input (per-channel filter)
- MIDI Note input
- MIDI Program Change → preset recall
- MIDI Clock sync (BPM lock)
- MIDI output feedback (motorized faders)
- MIDI In and PAD IN monitors — the last controls touched, what they are called, and what they already drive

### OSC & Gamepad

- OSC over a bundled relay (`node tools/osc-relay.mjs`) — the browser cannot open a UDP socket
- OSC feedback to exactly what the remote talks to, including a push to the new page's positions on a page switch
- Any standard gamepad; a PAD chip shows when the browser can see it

### Output

- Fullscreen (double-click canvas or `Cmd+F`)
- Second monitor — `⊡` opens letterboxed popup on any connected display
- Ghost mode — dims main canvas when second screen is active
- Output resolution — Display / 720p / 1080p / 540p / Quarter / 1440p / 4K (Output ▸ Display & Record)
- WebM recording
- Non-realtime frame capture — 📷 pauses render loop; Step Frame / Auto-Run exports numbered PNG sequence

### Project & State Management

- **Project → Bank → State hierarchy** — standard live performance mental model
- **Project files (.imweb)** — `Cmd+S` or Export button downloads the full session
- **Banks** — named groups of States; bank list in the Project tab; bank dropdown in the bottom-right corner
- **States** — unlimited fully self-contained snapshots per Bank (parameter values + FX order + controller assignments + media refs); thumbnail grid in the bottom bar
- **Neutral State** — resets all parameter values without touching controller assignments
- **Bank export/import (.imbank)** — share a single bank
- **State export/import (.imstate)** — share a single state

### Audio

The **Audio** tab is the instrument's sound half, built around one tape:

- **Tape** — 5–600 s, split into four partitions; recording and playback zones (rate −4…4, cues, dynamic-length takes)
- **Spectral Writer** — renders the current output picture into the tape as sound, quantised to one of ten scales, with stereo placement from the image
- **Corpus** — analyses the tape by loudness, brightness, pitch and periodicity; drag on a 2D pad to steer a **Grain Player** through it
- **Voice** — oscillator / noise synth with FM and a morphing filter
- Always-on output limiter; a Headphones / Speakers setting so it can warn about mic feedback loops

### AI

Built into the instrument, not beside it — and with no backend: API keys stay in your browser.

- **Seven providers** — Anthropic, Google Gemini, OpenAI, OpenRouter, DeepSeek, Kimi, and **Ollama running fully local**; switchable in one place
- **AI State Generator** — "make a slow organic ocean" becomes a patch. The parameter vocabulary is derived live from the instrument, so 594 of 731 parameters are reachable; every value is validated and the panel reports what was set, clamped or ignored
- **AI shader generation** — describe an effect and the GLSL **streams** into the editor as it is written. **Start new** or **Refine** the shader already there; compile-checked, one automatic repair round, last-good fallback; truncated or refused replies are caught rather than injected; one-click undo; dictate the prompt with the mic
- **Canvas vision** — optionally let the model *see* the output: Refine judges the picture before the code, the Narrator describes the image instead of the patch, the Coach can tell you it has gone too dark or static. Off by default
- **AI Narrator & Coach** — a description of the performance and suggestions for the next move; both speak only when the patch or the picture has actually changed, and the last Coach suggestions are kept
- **Token & cost meter** — per provider and model, from each provider's own reported usage; local models show a real $0.00
- **OSC relay** — `node tools/osc-relay.mjs` bridges UDP OSC (TouchOSC, Max, a Flic button) into the browser

### UI

- Signal path display — hidden by default; ┄ toolbar toggle; float/dock via `Shift+P`
- Six tabs — Sources · Mix · Effects · Output · Audio · Project; 3D Scene, Analog TV, Draw and Shader Code open as workspaces (**⤢ Open workspace**) from their row in Sources
- Shader Code (GLSL) editor — CodeMirror 6 with GLSL syntax highlighting; built-in and saveable user presets, recallable from MIDI/LFO over a configurable index range; auto-injected VJ uniform contract (audio FFT, previous frame, BPM/beat, level/bass/mid/high); insert routing to Master Output, Foreground, Background or Displace, or none (source only); compile errors fall back to the last good shader instead of dropping the render loop
- First-visit onboarding overlay
- Help menu (status-bar `?`) — guided tour, keyboard shortcuts, the three manuals, About
- Guided tour (`Shift+G`) — 27 steps in three tracks (Basics / Principles / Instruments); it points at controls, it never sets them
- LFO visualiser in context menu
- Vectorscope (Lissajous / waveform / FFT) as source
- Parameter search overlay (`Cmd/Ctrl+K` on any keyboard layout, or `/`)
- Keyboard help overlay (`?`)
- Audio VU meter in status bar
- Projection mapping — CSS homography corner-pin on second screen; calibration grid (`G`); corner nudge (arrow keys)

---

## Keyboard Reference

| Key | Action |
|-----|--------|
| `V` | Toggle camera |
| `K` | Toggle keyer |
| `B` | Toggle blend (motion persistence) |
| `S` | Solo (bypass all effects) |
| `C` | Capture frame to stills buffer |
| `M` | Toggle movie playback |
| `H` | Fade to black |
| `Q` | Cycle Foreground source |
| `A` | Cycle Background source |
| `Z` | Cycle DisplaceSrc source |
| `⇧Q` `⇧A` `⇧Z` | Same, backwards |
| `T` | Tap tempo |
| `G` | Cycle canvas mode (Camera / Pad / Locked / Draw / Warp) |
| `I` | Toggle parameter OSD |
| `U` | Toggle state bar |
| `?` | Keyboard help overlay |
| `Cmd/Ctrl+K` | Parameter search overlay (any keyboard layout) |
| `/` | Parameter search overlay (US layout) |
| `0–9` | Recall State 0–9 |
| `Cmd/Ctrl+Shift+0` | Neutral State (reset all parameters, keep controller assignments) |
| `Shift+Esc` | Panic — after a confirm, reset all parameters and clear controller assignments |
| `Shift+G` | Guided tour (resumes where you left off) |
| `Shift+S` | Quick-save State to next empty slot |
| `Shift+1–8` | Select clip 1–8 on Movie Deck A (`Shift+0` = clip 1) |
| `Option+1–8` | Select clip 1–8 on Movie Deck B (`Option+0` = clip 1) |
| `Cmd/Ctrl+S` | Save project → asks for a name, then downloads `.imweb` |
| `Cmd/Ctrl+E` | Export `.imweb` straight away |
| `Cmd/Ctrl+O` | Open a `.imweb` project |
| `Cmd/Ctrl+F` | Fullscreen output |
| `NumPad +/-` | Next / previous Bank (numpad only) |

---

## Architecture

```
src/
  main.js                 Application bootstrap + render loop + feature wiring
  style.css               Dark performance UI
  controls/
    ParameterSystem.js    All controllable parameters + reactivity
    ControllerManager.js  Mouse, MIDI, LFO, Sound, Key, Random, Expression drivers
    LFO.js                Sine / Triangle / Sawtooth / Ramp Down / Square / S&H oscillators
  core/
    Pipeline.js           WebGL render-target compositing chain
  shaders/
    index.js              All GLSL effect shaders (keyer, displace, warp,
                          transfermode, colorshift, interlace, noise, blend,
                          LUT, kaleidoscope, bloom, film grain, pixel sort…)
  inputs/
    CameraInput.js        WebRTC getUserMedia → VideoTexture
    MovieInput.js         Video file → VideoTexture; speed/loop/scrub/BPM sync
    StillsBuffer.js       Frame capture store (up to 64 frames, 8×8 grid)
    SlitScanBuffer.js     Rolling slit scan effect
    TextLayer.js          Canvas 2D text → Texture
    SDFGenerator.js       GPU raymarched SDF metaballs → WebGLRenderTarget
  scene3d/
    SceneManager.js       Three.js 3D scene → RenderTarget; auto-spin, model import
    GeometryFactory.js    All procedural geometry generators
  audio/                  AudioWorklet engine — tape, spectral writer, corpus, granular
  ai/
    AIFeatures.js         Seven providers behind two routers (plain + streaming);
                          State Generator, shaders, vision, Narrator/Coach, metering
  state/
    Preset.js             Banks + States, persisted to IndexedDB
  ui/
    UI.js                 Parameter rows, tabs, StateBar, MemoryPanel,
                          signal path, context menus, seq cards
```

---

## Video Preparation

```bash
# Convert raw clips to ImWeb-optimised format (H.264 All-Intra, AAC audio)
node imweb-prep.js
# Drop source files in _raw_videos/, output goes to _imweb_ready/
```

As of v0.14.0 this writes **faststart** MP4s (`-movflags +faststart`), moving the
`moov` atom to the front of the file. Without it a browser cannot report a clip's
duration until it has read to EOF — seconds on a large All-Intra clip, or never
under load.

**Clips prepped before v0.14.0 need a one-off remux.** It is lossless — no
re-encode, no quality change:

```bash
ffmpeg -i old.mp4 -c copy -movflags +faststart new.mp4
```

---

## Roadmap

Recently shipped:

- [x] TimeSpace Object — Volume (video history as a block you slice and orbit), Growth incl. a Neural Cellular Automaton, four animated 3D models, Noise rebuilt as stages, Mesh Curve projection mapping, Hypercube overhaul (v0.26)
- [x] Nothing Lost — audio recordings survive Audio Off and travel in the project file, Shader Code (GLSL) with Blend Mode and saved in states, a bank switch keeps an unsaved look, AI set up by pasting a key with Claude 5.5 models (v0.27)
- [x] Shader Source — the Shader Code (GLSL) shader as source 35 (seed Growth with it, show it on a layer while it also runs as an effect), mix buses read only by Growth/Motion/Particles/Volume now render, a movable and closable Draw Loops popup (v0.28)
- [x] Ways In — a splash with three doors and a tested Start Here bank, an OSD that shows only what you touch, one name per source, a floating ⌘K search, Teletext feeds that load again with weather by city and headlines into the Text layer, and State switches that no longer stall (v0.29)
- [x] In Play — a Live tab with the Router, Look pads, a Live strip and hover-to-play; ImWeb Remote for phone and iPad; two-way MIDI feedback; a big playable Tape with playheads, Freeze, Stretch, Normalize, Undo Tape and a step sequencer; Explain this on every control; Vectorscope Phosphor Beam; the Colorizer effect (v0.31)
- [x] Coming Apart — 3D Shatter (pieces, body parts, dust, masks, Looks), Splat World scatter and surface, nine new 3D shapes, SDF Looks, Color 2 gradients, Reimagine (AI) stills with depth, a Photo puppet, a Tutorials track in the guided tour, and pictures in the manual and tour (v0.30)
- [x] Hands on — OSC and Gamepad Learn, Latch, relative sticks, mapping pages for every physical input, PAD IN (v0.25)
- [x] AI that can see — canvas vision, streaming shader generation, Refine mode, whole-instrument State Generator, token meter (v0.24)
- [x] Text layer, playable 3D orbit camera, MIDI mapping pages with soft takeover (v0.23)
- [x] Depth of field and bokeh (v0.22)
- [x] Audio engine — tape, spectral writer, corpus navigation, granular playback (v0.20)
- [x] Touch instrument — gesture arbitration, responsive layout, iPad-sized targets (v0.10–v0.11)
- [x] Dual-deck video and mix buses (v0.12–v0.13)
- [x] Live GLSL editor — CodeMirror, AI shader generation, last-good compile fallback (v0.13)
- [x] Performative warp drawing — draw the displacement map on the output (v0.13)
- [x] Movie Library — unlimited catalogue, two racks (v0.14)
- [x] Spacetime — shared frame history, a source on every temporal engine (v0.15)
- [x] Rutt-Etra Scan Processor — seven surfaces, phosphor decay, temporal slew (v0.15)
- [x] SDF field renderer — thirteen shapes, orbit camera, two-stop glow (v0.15)
- [x] Motion Extraction — a matte of what moves, into the keyer's own key source (v0.16)
- [x] RGB Channel Delay — per-channel time offset over the existing delay ring (v0.16)
- [x] Guided tour — three tracks, parsed live from `docs/ImWeb-Guide.md` (v0.18)
- [x] Seven slew curves in two declared families, and 0.001 Hz modulation (v0.19)
- [x] Controller menus reachable by Ctrl+click, on any trackpad (v0.19)
- [x] iPad soak test of the dual-deck engine on real hardware (closed 2026-08-04)

Next:

- [ ] **The model as a co-performer** — a controller type, alongside LFO and MIDI, that writes goals the slew system turns into motion; adjustable temperament; instant hand-back to the performer
- [ ] Semantic search across your own banks and states
- [ ] Controller profiles — mappings portable between MIDI desks
- [ ] Hypercube instancer texture switching (live source change without reset)
- [ ] Performance profiling / GPU display
- [ ] Multi-quad projection mapping (independent sources per quad)
- [ ] Multi-cam workflow (per-layer camera selector)

See [CHANGELOG.md](CHANGELOG.md) for the full history and
`docs/imweb-obsidian.md` for per-phase detail.

---

## Contributing

Issues and pull requests are welcome. See [CONTRIBUTING.md](CONTRIBUTING.md) for guidelines on bug reports, feature requests, and the development workflow.

---

## Credits

Original Image/ine software: **Tom Demeyer**, STEIM Foundation, Amsterdam
Co-conspirator: **Steina Vasulka** — without her, Image/ine would not exist
ImOs9 manual: Sher Doruff
ImWeb: **[Haraldur Karlsson](https://haraldur.net)**

This project is a personal reimagining and artistic continuation. It is not affiliated with or endorsed by the STEIM Foundation (1959–2019).

---

## License

GNU Affero General Public License v3.0 — see [LICENSE](LICENSE) for full text.

The AGPL v3 was chosen deliberately: any hosted derivative of ImWeb must remain open source. The dedication to Tom Demeyer and Steina Vasulka and the copyright notice are in [CREDITS.md](CREDITS.md).

---

## Support

ImWeb is free for every artist on this planet, forever.

If it's useful to your practice, consider supporting its development:

💖 [Open Collective](https://opencollective.com/imweb) — one-time or recurring donations, fully transparent
