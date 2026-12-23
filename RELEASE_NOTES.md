# ImWeb v0.32.0 — Alive

*Released 2026-12-23*

This release puts living things into the instrument. Ten procedural creatures
move in the 3D scene, each with its own skeleton and its own list of movements,
and can wear any source as a skin. Growth gains lineage and hunger: threads
carry a small genome, families drift apart, eat the ground bare, starve and
come back. And the phone in your hand becomes a set of sensors: tilt, shake,
microphone and a true compass, each a controller for any parameter.

## Watch it

- [**Creatures**](https://github.com/imweb-project/ImWeb/releases/download/v0.32.0/imweb-v0.32-creatures.mp4) (33 s, with sound): creatures in the 3D scene through the Colorizer and feedback. The sound is a live Tape recording read by four playheads.

## Creatures

- **Ten animals in the 3D scene.** Octopus, Centipede, Cobra, Cuttlefish, Manta ray, Parotia (bird of paradise), Feather star, Pods, Jellyfish and Peacock spider. Open the 3D workspace → **Creature**, switch it on and pick an **Animal**. It shows wherever 3D Scene is routed, and its shape reaches 3D Depth.
- **Movements that flow.** Each animal has 8 to 26 movements. Every one loops without a seam, and the animal glides from one into the next. **Creature Advance** plays the list as one piece, picks at random, or stays on one.
- **Skins.** Soft is the animal's own skin with its colours, markings and fur. Chrome and Glassy replace the surface. **Video** wears any source — the camera, a movie, the draw layer, a mix bus — wrapped so it sticks to the skin as the animal bends. **Skin Tiles** sets how many times the picture repeats.
- **No pause on a skin change.** Every skin is prepared while the animal loads, so changing skin in mid-performance is instant.
- **Creature files.** **Export…** saves the animal on screen as a `.imcreature` file: its movements and colours as plain numbers and names. Edit it in a text editor and load it with **Import…**. A creature file holds no code, so one from a stranger is safe to try. A new guide, *Making creatures*, explains how.
- All the creature controls take LFO, MIDI and OSC like any other row, and Display States save them: a state can recall "Cuttlefish, movement 26, Chrome".

## Growth: lineage and hunger

- **Mutation** (Hyphae and Curves). Each growing thread carries a small genome: a colour, a wiggle, a branch rate and, in Curves, a thickness. A fork passes it on with a small random change, so the colony splits into families that drift apart in colour and habit.
- **Food** (Curves). The ground holds food. A growing thread eats what it crosses and the ground recovers slowly. Around 30–60, growth comes in a boom and a crash; with a fade, faded ground is recolonised in waves.
- **Families compete.** With Mutation and Food both on, thick threads grow faster and eat more; fine threads are slower, thrifty and bushy. Each dominates at different times.
- **Look: Fairy rings.** Arcs that sweep outward over fresh ground, starve behind themselves and return when the ground has recovered, coloured by family. The piece keeps living.
- **Controller: Growth activity.** How much of a colony is growing right now drives any other control: right-click a control → **Growth activity**. Near 1 in a boom, near 0 in a crash.

## ImWeb Remote: the phone as a sensor

- **Tilt.** Hold the new **Tilt** button on the remote and move the device: **Tilt X**, **Tilt Y** and **Compass** are controllers in the right-click menu. It is relative, so pressing Tilt never jumps a parameter. A quick tap latches it on.
- **Shake** is how hard the device is being moved. **Mic** is the device's microphone level; only the level is sent, no sound leaves the device.
- **North** is a true compass: the same direction in the room gives the same value every time.
- The sensors need a secure address. Run `node tools/remote-cert.mjs` once, restart the relay, and follow what it prints.

## Also new

- **Your MIDI map stays when you change Display State.** The map now belongs to the desk: recalling a state changes the look and its LFOs, and leaves every MIDI, OSC and gamepad assignment where it is.
- **⇧Q / ⇧A / ⇧Z** step the Foreground, Background and Displace source backwards. Suggested by Baldur.
- **A visit counter** on imweb.image-ine.org (GoatCounter, hosted by Tom Demeyer): opens per day and the referring site only. No cookies, no addresses.

## Fixed

- **Selected option buttons are easier to read**: contrast up from 2.6:1 to 6.0:1.
- **The Cobra moves cleanly**, and its raised hood turns to face the camera.
- **3D Depth with Transparent Background on** no longer keeps every earlier frame.

---

The live instrument at [imweb.image-ine.org](https://imweb.image-ine.org) is
updated separately and may lag this release by a few days. Full detail in
[CHANGELOG.md](https://github.com/imweb-project/ImWeb/blob/main/CHANGELOG.md).
