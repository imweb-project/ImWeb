# ImWeb v0.33.0 — Menagerie

*Released 2026-12-26*

Three more animals join the ten that arrived in v0.32, and all thirteen are now
lit the way they were designed. A tarsier clings to bamboo and leaps between two
stems, a platypus walks, digs and swims, and a blue dragon floats belly up at
the surface. A creature you made yourself now travels inside the project file.

## Three new animals

Open the 3D workspace → **Creature**, switch it on and pick an **Animal**.

- **Tarsier.** A small furred body clinging upright to a bamboo stem, a round head with two huge amber eyes, thin ears that turn on their own, long hind legs, and fingers and toes with pads that wrap the stem. Seventeen movements, from Cling and Doze through Owl (the head turns right round to look behind) to Leap and Bound, where it springs to the second stem, turns in the air and lands feet first. Hands and feet hold their places on the stem while the body moves; the long tail lies down the bark and trails behind in a leap; the pupils open and close with what it is doing.
- **Platypus.** A low furred body on a spine that bends, a leathery bill that opens, a flat tail, webbed feet. Sixteen movements: Rest, Curl, Groom, Walk, Scurry, Explore and Dig on land; Float, Swim, Dive, Glide and Roll in the water; Forage and Chew; Startle and Alert. On land its feet hold their places on the ground; in the water the front feet row in turn with the webs spread.
- **Glaucus (the blue dragon).** *Glaucus atlanticus*, the sea slug that floats belly up at the surface of the open ocean: three pairs of arms, each with a fan of blue fingers, long and short mixed. Fourteen movements, among them Scull, Paddle, Fan, Twirl, Ball (it curls up with its fans shut) and Flip (it rolls over and shows its silver back). The fingers trail every stroke of the arms and lag behind the swell, as things do in water.

Like the others, every movement loops without a seam, the animal glides from one into the next, and each wears the Soft, Chrome, Glassy or Video skin.

## All creatures

- **Lit as they were designed.** The 3D scene's lights are a flat ambient and a key; the animals' looks were made under a soft sky light. Each animal now carries that difference as a fill of its own, so tops are brighter and undersides fall into shade as intended, with nothing else in the scene touched. It follows **Ambient**, which still takes the animal down to black.
- **A project carries its custom creature.** An imported `.imcreature` now travels inside the `.imweb` file and is back before any state is recalled.

## Fixed

- **A custom creature came back as the wrong animal on another machine.** The creature lived only in the browser it was imported into, while saved states stored its movements by number, so the same project recalled the base animal's own movements elsewhere.
- **Manta ray: light, not cracks.** The sunlight over its back was a net of thin sharp lines that read as cracked skin; it is now soft bands in patches that come and go, and cheaper to draw. The back is satin in some places and dull in others, and hazes blue-grey at a glancing angle, so the thickness of the body shows.
- **Peacock spider: real legs.** The short knee joint was the fattest part and the legs ended blunt; each leg now has a stout coxa, the femur thickest in its middle, then thinner joint by joint down to a fine pointed foot.
- **Peacock spider: hair.** The sparse leg hair stood off the skin as a haze of specks and the white fluff on the face stood in rows of dots; the leg hair is now drawn out along each leg and the face fluff is scattered.
- **3D Depth paused the first time a creature was in it.** The animal's depth and normal shaders are now prepared while it loads, as its skins are.

## Keyboard shortcuts

- **⌥G steps the canvas mode backwards.** **G** cycles Camera / Pad / Locked / Draw / Warp forwards; **Option+G** goes back one, so a mode you stepped past is one key away. It joins **⇧Q / ⇧A / ⇧Z** from v0.32, which step the Foreground, Background and Displace source backwards. (**⇧G** stays the guided tour.)

---

The live instrument at [imweb.image-ine.org](https://imweb.image-ine.org) is
updated separately and may lag this release by a few days. Full detail in
[CHANGELOG.md](https://github.com/imweb-project/ImWeb/blob/main/CHANGELOG.md).
