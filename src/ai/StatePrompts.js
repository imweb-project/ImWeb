/**
 * Starter prompts for the AI State Generator — things to start from when the
 * box is empty.
 *
 * Data only (no imports). These are PROMPTS, not Looks: the same prompt gives
 * a different patch on every run and on every model, so unlike
 * REIMAGINE_LOOKS there is nothing here that can be verified to "look like its
 * name". What can be controlled is that each one is ANSWERABLE on a machine
 * with nothing loaded — every prompt names sources that need no media
 * (Camera, Noise, 3D Scene, SDF, Analog TV, Growth, Particles, Output
 * feedback) and a mechanism the instrument has, in the instrument's words.
 * A prompt that asks for a movie produces a black frame in a workshop room.
 *
 * Choosing one fills the prompt box. It never runs on its own — the performer
 * edits it or presses New state.
 *
 * NOT a parameter and not indexed anywhere: reorder, reword and remove freely.
 * The user's own saved prompts live in per-origin localStorage
 * (STATE_PROMPTS_KEY), beside these, not in them.
 */
export const STATE_PROMPTS = [
  {
    name: 'Feedback vortex',
    prompt: 'A slow feedback vortex: the camera fed back into itself with a little zoom and rotation, so the picture spirals inward and leaves long soft trails. Warm colours, nothing harsh.',
  },
  {
    name: 'Keyed over noise',
    prompt: 'The camera keyed over slow drifting noise: the dark parts of the camera picture become transparent and soft coloured noise shows through. Calm, legible, the person remains recognisable.',
  },
  {
    name: 'Glitch rhythm',
    prompt: 'An aggressive digital glitch: hard displacement, blocky pixel breakup and sudden colour shifts on the camera. High contrast, restless, made for a fast beat.',
  },
  {
    name: 'Ink on paper',
    prompt: 'The camera as an ink drawing on white paper: its outlines drawn as dark lines on white (edge detection, inverted), no colour at all, with a little bloom so the lines bleed slightly. It must stay white paper in a dim room.',
  },
  {
    name: 'Deep ocean',
    prompt: 'Deep ocean drift: slow organic noise in dark blues and greens, gently displaced so it flows like water seen from below. No camera. Very slow.',
  },
  {
    name: 'Scan-line signal',
    prompt: 'An early video-synthesis look in the spirit of the Vasulkas: the camera turned into displaced horizontal scan lines whose height follows brightness, monochrome green on black.',
  },
  {
    name: 'Kaleidoscope mandala',
    prompt: 'A kaleidoscope mandala: noise or the camera mirrored into a symmetric rosette that slowly rotates, saturated jewel colours, centred.',
  },
  {
    name: 'Analog TV breakup',
    prompt: 'A failing analog television: the Analog TV source with rolling picture, horizontal tearing, noise and colour bleed. Slightly washed out, like a worn tape.',
  },
  {
    name: 'Pastel dream',
    prompt: 'A soft pastel dream: the camera turned into two pale colours, powder blue in the shadows and pale pink in the highlights (duotone, lifted gamma, low saturation), softened with bloom and gentle blurred feedback trails. Nothing dark, slow and weightless.',
  },
  {
    name: 'Strobe geometry',
    prompt: 'Hard black-and-white geometry: an SDF shape or a 3D object, sharply lit against black, with a mirror effect. Stark, graphic, no gradients.',
  },
  {
    name: 'Object in fog',
    prompt: 'A single 3D object turning slowly in fog: the 3D Scene over a dark background with bloom and a soft haze, one cool colour, cinematic.',
  },
  {
    name: 'Lichen growth',
    prompt: 'Something growing: the Growth source spreading like lichen across the frame, earthy greens and ochres, layered softly over a dark background.',
  },
];

/** localStorage key for the user's own prompts: [{ name, prompt }]. Per origin. */
export const STATE_PROMPTS_KEY = 'imweb.aiStatePrompts';
