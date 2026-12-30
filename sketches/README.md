# Flow Line Sketches Guide

This directory contains SVG vector sketches used by the GenieBlog continuous flow line engine.

## How It Works

When a post on the homepage or blog list page has no `cover_image`, the continuous flow line draws a "featured sketch" for that post.

### Resolution Architecture (3 Tiers)

Sketches are resolved according to three strict deterministic tiers:

```
┌──────────────────────────────────────────────────────────┐
│  Tier 1: Explicit Front Matter Metadata                  │
│  - sketch: name | /path.svg (Preset or custom file)      │
│  - sketch_path: "M ..." (Inline SVG path)                │
└────────────────────────────┬─────────────────────────────┘
                             │ (if not set)
                             ▼
┌──────────────────────────────────────────────────────────┐
│  Tier 2: Comprehensive Multi-Category Mapping            │
│  - Inspects ALL categories on post (in order)            │
│  - Specific categories win over broad ones               │
└────────────────────────────┬─────────────────────────────┘
                             │ (if no category matches)
                             ▼
┌──────────────────────────────────────────────────────────┐
│  Tier 3: Alternating Neutral Geometric Defaults          │
│  - Even index -> "circle"                                │
│  - Odd index  -> "square"                                │
│  - (polymer is 100% excluded from fallbacks!)            │
└──────────────────────────────────────────────────────────┘
```

---

### Tier 1: In Post Front Matter
In any blog post markdown file (`content/en/blog/...` or `content/de/blog/...`), you can set:

```yaml
---
title: "My Article Title"
# Option A: Reference a built-in sketch name
sketch: chart

# Option B: Reference an external SVG file
sketch: /sketches/custom.svg

# Option C: Direct inline SVG path string
sketch_path: "M 20 60 C 40 20, 80 20, 100 60 S 160 100, 180 60"
---
```

---

### Tier 2: Category Fallback Mapping

If `sketch:` is not set, the theme inspects all categories assigned to the post:

| Category Keywords | Default Sketch | Description |
|---|---|---|
| `polymer`, `materials`, `lammps`, `macromolecule` | `polymer` | 3 bead monomers + harmonic spring bonds |
| `chemistry`, `chemie` | `flask` | Erlenmeyer flask with liquid level and bubbles |
| `barplot`, `r`, `excel`, `statistics`, `statistik`, `presentation`, `präsentation`, `powerpoint`, `indesign`, `format` | `barchart` | Four rising bars with axes; the trend line is the exit |
| `back-of-the-envelope calculation`, `ueberschlagsrechnung`, `überschlagsrechnung` | `envelope` | Tilted envelope with a sum scribbled on its back |
| `mathematik`, `mathematics`, `math`, `logarithmus`, `taschenrechner`, `calculator` | `calculator` | Pocket calculator with LCD & math keypad |
| `performance`, `leistung`, `benchmark` | `stopwatch` | Stopwatch; the line sweeps in to the hand |
| `tools`, `werkzeuge` | `wrench` | Double open-ended spanner |
| `game`, `games`, `spiel`, `spiele`, `libgdx` | `gamepad` | Game controller with D-pad and buttons |
| `config`, `settings`, `setup`, `app` | `cog` | Gear with eight teeth and hub |
| `security`, `sicherheit`, `vulnerability`, `privacy`, `exploit`, `conspiracy`, `verschwoerung`, `verschwörung`, `hope`, `hoffnung`, `imprint`, `impressum`, `legal` | `shield` | Crest shield with protective integrity check |
| `natur`, `nature`, `garten`, `garden`, `balkon`, `balcon`, `pflanzen` | `leaf` | Leaf with midrib and side veins |
| `quote`, `zitat` | `quotes` | Speech bubble with quotation marks |
| `food`, `essen` | `soup` | Steaming bowl of soup with spoon |
| `welcome`, `willkommen`, `hello world`, `hallo welt`, `note`, `notiz`, `genieblog`, `tim bernhard`, `about`, `ueber mich` | `mug` | Steaming mug on a saucer |
| `search`, `suche`, `elasticsearch`, `elastica`, `bing`, `spotlight` | `magnifier` | Magnifying glass with glint |
| `linux`, `debian`, `lubuntu` | `penguin` | Standing penguin |
| `server`, `cubietruck`, `os`, `betriebssystem`, `netatalk`, `nand`, `joomla`, `wordpress`, `pipefy` | `server` | Stacked rack server chassis & network bus |
| `computer`, `hardware`, `windows` | `chip` | Microchip IC with connector pins & circuit die |
| `browser`, `website`, `webstudio`, `web`, `html5`, `css`, `reading mode`, `lesemodus` | `browser` | Web browser window with address bar & layout |
| `latex`, `typography`, `writing`, `office` | `latex` | Open book with fanned pages & flowing ribbon |
| `studium`, `studies`, `thesis`, `phd`, `dissertation` | `gradcap` | Graduation cap with tassel |
| `php` | `elephant` | Walking elephant |
| `python` | `snake` | Winding snake with forked tongue |
| `software`, `programming`, `code`, `programmierung`, `javascript`, `java`, `c#`, `c++`, `svelte`, `symfony`, `angular`, `svg`, `image` | `code` | Code brackets & slash syntax glyph |
| `tutorial`, `guide`, `cli`, `bash`, `shell`, `ssh`, `runit` | `terminal` | Terminal console window with `>_` command prompt |
| `ideas`, `thoughts`, `idea`, `idee`, `research`, `paper`, `brainstorm` | `lightbulb` | Idea lightbulb with continuous filament |
| `cortana vs. siri`, `cortana`, `siri`, `windows phone`, `ios`, `android`, `mobile` | `mobile` | Smartphone frame merging into speech bubble |
| `moskau`, `moscow`, `st. petersburg` | `cathedral` | Russian church with onion domes |
| `sprachaufenthalt`, `language exchange`, `travel`, `languages`, `reisen` | `globe` | Paper airplane soaring with loop-de-loop contrail |
| `vibration`, `normal mode analysis`, `spectroscopy` | `tuningfork` | Tuning fork with decaying wave |
| `science`, `quantum`, `simulation`, `physics` | `atom` | Continuous orbital loops |

Broad categories (`studies`, `studium`, `programming`, `programmierung`, `language exchange`, `sprachaufenthalt`, `tutorial`, `note`, `notiz`, `php`, `symfony`, `java`, `linux`, `genieblog`) say little about a post. They only decide if none of its other categories matches.

The mapping lives in `layouts/partials/resolve-sketch.html`.

---

### Tier 3: Neutral Geometric Default Fallbacks

When no front matter metadata or category matches:
- **Even post index**: `circle` (organic 360° circular stroke)
- **Odd post index**: `square` (rounded geometric square)

*Notice: `polymer` is strictly reserved for actual polymer/materials topics and will never be assigned as an accidental fallback!*

---

## Sketches Catalog

The first 20 are also bundled in `assets/js/modules/flow/sketches.js`. All others are fetched by name when a page needs them.

| Sketch File | ViewBox | Description |
|---|---|---|
| `circle.svg` | `0 0 240 180` | Organic continuous circle with tangent lead-in, 360° trace, and exit peel. |
| `square.svg` | `0 0 240 180` | Rounded geometric square ($R=12$) with continuous baseline lead-in and horizontal exit. |
| `chart.svg` | `0 0 240 180` | Bar chart with coordinate axes, 3 ascending bars, and dynamic trendline flourish. |
| `calculator.svg` | `0 0 240 180` | Modern pocket calculator with top LCD display screen and continuous keypad grid. |
| `gear.svg` | `0 0 240 180` | Precision 6-tooth mechanical cogwheel with center axle hub and spoke transit. |
| `shield.svg` | `0 0 240 180` | Medieval security crest shield with arched crown and protective contour check. |
| `garden.svg` | `0 0 240 180` | Botanical leaf silhouette with curved lead-in stem and flowing lateral vein accents. |
| `coffee.svg` | `0 0 240 180` | Steaming beverage mug with saucer, curved handle, and dual rising steam plumes. |
| `server.svg` | `0 0 240 180` | Dual stacked server rack enclosures with drive slots, status LEDs, and bus trace. |
| `browser.svg` | `0 0 240 180` | Web browser window with title bar, tab notch, search address pill, and content blocks. |
| `latex.svg` | `0 0 240 180` | Open book with fanned pages, spine crease, and flowing bookmark integral curve. |
| `globe.svg` | `0 0 240 180` | Aerodynamic 3D paper airplane with playful loop-the-loop contrail. |
| `chip.svg` | `0 0 240 180` | IC CPU microchip with connector pins on 4 sides, pin 1 chamfer, die frame, and internal logic bus traces. |
| `mobile.svg` | `0 0 240 180` | Smartphone silhouette with speaker notch, home bar notch, screen bezel, merging into speech bubble with audio frequency waveform. |
| `terminal.svg` | `0 0 240 180` | Terminal console window with 3 window button controls, title bar divider, `>_` command prompt, and execution flow. |
| `polymer.svg` | `0 0 360 165` | 3 bead monomers + harmonic spring bonds (strictly macromolecular chemistry). |
| `lightbulb.svg` | `0 0 160 240` | Idea lightbulb with continuous filament. |
| `code.svg` | `0 0 240 160` | Code brackets & slash syntax glyph. |
| `atom.svg` | `0 0 200 200` | Continuous orbital loops. |
| `wave.svg` | `0 0 240 120` | Harmonic wave packet oscillation. |
| `flask.svg` | `0 0 480 360` | Erlenmeyer flask with liquid level and bubbles. |
| `barchart.svg` | `0 0 480 360` | Four rising bars with axes; the trend line is the exit. |
| `envelope.svg` | `0 0 480 360` | Tilted envelope with a sum scribbled on its back. |
| `stopwatch.svg` | `0 0 480 360` | Stopwatch; the line sweeps in to the hand. |
| `wrench.svg` | `0 0 480 360` | Double open-ended spanner. |
| `gamepad.svg` | `0 0 480 360` | Game controller with D-pad and buttons. |
| `cog.svg` | `0 0 480 360` | Gear with eight teeth and hub. |
| `leaf.svg` | `0 0 480 360` | Leaf with midrib and side veins. |
| `quotes.svg` | `0 0 480 360` | Speech bubble with quotation marks. |
| `soup.svg` | `0 0 480 360` | Steaming bowl of soup with spoon. |
| `mug.svg` | `0 0 480 360` | Steaming mug on a saucer. |
| `magnifier.svg` | `0 0 480 360` | Magnifying glass with glint. |
| `penguin.svg` | `0 0 480 360` | Standing penguin. |
| `gradcap.svg` | `0 0 480 360` | Graduation cap with tassel. |
| `elephant.svg` | `0 0 480 360` | Walking elephant. |
| `snake.svg` | `0 0 480 360` | Winding snake with forked tongue. |
| `cathedral.svg` | `0 0 480 360` | Russian church with onion domes. |
| `tuningfork.svg` | `0 0 480 360` | Tuning fork with decaying wave. |
| `manuscript.svg` | `0 0 480 360` | Sheet with handwriting and a pencil finishing the last line. |
| `hare.svg` | `0 0 480 360` | Hare at full stretch. |
| `umbrella.svg` | `0 0 480 360` | Tilted umbrella. |
| `car.svg` | `0 0 480 360` | Small car on a road. |
| `bubbles.svg` | `0 0 480 360` | Two speech bubbles in conversation. |

---

## How to Modify or Add a Sketch

You can edit existing `.svg` files or create new ones using **Adobe Illustrator**, **Inkscape**, **Figma**, or any vector tool:

1. **One Continuous Path**:
   The sketch must consist of a **single continuous path** (`<path id="flow-sketch-path" d="...">`).
   - The line will enter from the left side ($X \approx 20\text{–}30$), draw the shape, and exit on the right side ($X \approx 210\text{–}230$) to continue flowing down the page.
   - Avoid breaking into multiple disconnected `<path>` elements.

2. **Any ViewBox or Size**:
   The flow line engine automatically auto-centers and scales the drawing proportionally to fit the post's sketch stage on desktop and mobile.

3. **Prefer a Large ViewBox**:
   The engine samples one point every 3 to 8 path units, so details smaller than that are smoothed away. At `0 0 480 360`, twice as much detail survives as at `0 0 240 180`.

4. **Instant Preview**:
   Save the `.svg` into `static/sketches/` and reference it in your post's front matter (`sketch: your-file`). Reload the page to watch the living line draw it in real time!
