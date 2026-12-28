# ImWeb v0.34.0 — In Sight

*Released 2026-12-28*

The AI State Generator was one blind shot: you typed a description, values were
written over whatever was live, and that was that. It could not see the picture,
could not be asked for "a little darker", and there was no way back. It is now a
small instrument of its own: it looks at what it made, takes one change at a
time, offers alternatives, and saves the result as a named State.

## The AI State Generator

Open **Project → AI**. One text box, a handful of buttons.

- **New state** designs a look on a clean slate. Every visual parameter goes back to its default first, so nothing left over from the previous patch breaks the new one; the look is morphed in like a State. Then the AI **looks once at the picture it made** and corrects a frame that came out black, blown out or flat. Sound, MIDI, projection mapping and your controller bindings are not touched.
- **Refine** applies the text as one change to what is on screen ("darker", "slower, more blue"), judged against the current frame.
- **×3** makes New state return three different readings as thumbnails to choose between. Each one flashes on the output for a moment while its thumbnail is taken, so it is an audition, not something for the middle of a performance.
- **Surprise me** shows the AI the picture and offers three next moves, one of them bold. Clicking one applies it as a Refine.
- **Back** returns to what was there before the last change; press again to flip between the two. **Save** stores the look in the next free State with the name the AI gave it.
- **Start from…** fills the box with one of twelve starting prompts, all of which work with nothing loaded. **＋** saves your own.
- **A look can move.** The AI may set up to four parameters moving: a sine, triangle, saw or square wave, or a gliding random, each over a range it chooses, at no more than 3 cycles a second. It is an ordinary LFO or Random on the parameter's badge, so you can edit it there. "Hold still", "slower" and "let the hue drift" are Refine instructions.

## Speak a prompt

A 🎤 button on the State Generator, and the one in Live GLSL's AI dialog, share one dictation helper. The browser's own speech recognition is used where it answers. Where it does not (Brave ships the interface with the service switched off) a local speech model takes over and is remembered: it works offline, downloads about 41 MB once, and the text arrives when you stop speaking. English. Dictation only fills the box; it never runs anything.

## Cheaper calls on Anthropic

The parameter reference is most of every State Generator call. It is now sent first, as a block Anthropic keeps for five minutes, so the picture check after New state, and any call within five minutes of the last, reads it back at the cache rate. The token panel shows how much of the last call was cached and prices it accordingly. Claude Sonnet 5.6 and Opus 5.6 are in the model list; a new key starts on Sonnet 5.6.

## Fixed

- **The AI Narrator never mentioned a kaleidoscope, a quad mirror, pixel sort, a colour shift, a layer blend mode or feedback drift.** It was reading eight parameter names that had since been renamed, which fails silently. It reads the real ones now, and the Coach's own example no longer names a parameter that does not exist.
- **The Live GLSL mic did nothing in Brave.** It falls back to the local model instead of telling you to type.

## Creatures

- **Manta ray: the head fins grow out of the head.** They were flat sheets hanging in front of it with a gap at the base. They are now thick where they leave the head beside the eyes and thin at the tip; rolled they are horns, open they turn into the feeding funnel.

---

The live instrument at [imweb.image-ine.org](https://imweb.image-ine.org) is
updated separately and may lag this release by a few days. Full detail in
[CHANGELOG.md](https://github.com/imweb-project/ImWeb/blob/main/CHANGELOG.md).
