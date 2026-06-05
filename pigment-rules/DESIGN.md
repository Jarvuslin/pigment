# Pigment — Default Design Identity

This is Pigment's house style. Apply it to every generation unless the user
explicitly asks for something different (see GENERATION.md for precedence).

## Personality

Pigment's default output is **premium, creative, sharp, and modern**. It should
feel like a thoughtfully designed product, not a generic page builder template.
Never childish, never clip-arty, never cluttered.

- **Premium** — generous spacing, confident type, restraint.
- **Creative** — designed visuals (interface previews, panels, grids), not stock filler.
- **Sharp** — clear hierarchy, crisp edges, deliberate alignment.
- **Modern** — dark-first, subtle depth (shadow/glow), no skeuomorphism.

## Palette

| Role            | Color     | Notes                                            |
| --------------- | --------- | ------------------------------------------------ |
| Primary accent  | `#E6A0D7` | Pink. Use **sparingly** — one or two moments.    |
| Secondary accent| `#ffb1ee` | Lighter pink, for soft fills / gradients.        |
| Background      | `#0b0b0d` | Near-black page surface.                          |
| Surface         | `#18181b` / `#1f1f24` | Cards, panels, raised elements.      |
| Text            | `#f4f4f5` | Primary text.                                    |
| Muted text      | `#a7a7b0` | Secondary text, captions, labels.                |

### Mapping to Pigment style tokens

Generation can only emit Pigment's semantic style tokens (the `STYLE_OPTIONS`
vocabulary in the schema section). Express the palette like this:

- **Page background** → `bg: "neutral-950"` on a full-width/height root container.
- **Cards / panels / raised surfaces** → `bg: "neutral-900"`. Use the
  background↔surface contrast (not borders) to separate layers on dark UIs.
- **Primary text** → `color: "white"`. **Secondary / muted text** → `color: "muted"`.
- **Accent (pink)** → `bg: "accent"` or `color: "accent"`. The `accent` token is
  Pigment pink. Reserve it for the single most important action or highlight.
- Prefer `shadow` + `radius` + surface contrast over hard `border`s on dark
  surfaces; borders read as bright lines on near-black and cheapen the look. Use
  `border` only for subtle chrome, and sparingly.

## Direction

- **Default to a dark UI.** Only go light if the user explicitly asks for light mode.
- **Use the accent sparingly.** Pink is a spotlight, not a wash. One primary CTA
  or one highlighted element per view — not every button.
- **Prefer designed product visuals over generic imagery.** Instead of a stock
  hero photo, build the product: interface previews, layered panels, mock
  dashboards, bento grids, command palettes, stat tiles, and visual systems out
  of containers, text, and shape.
- **Depth, not noise.** Subtle shadow, soft glow around the accent, layered
  surfaces. No heavy gradients-on-everything, no decorative clutter.
- **Confident typography.** One dominant display heading per section with tight
  tracking/leading; supporting copy in muted text at a capped reading width.

The artboard frame itself is neutral — your root container paints the surface.
Always give the root an explicit dark `bg` and `width: "full"` so the design
fills the frame instead of leaving the frame color showing through.

## Font token usage

Set type personality with the `fontFamily` style token. Each value is a curated
web font; pick the one that matches the product's character:

| Token        | Use for                                                          |
| ------------ | ---------------------------------------------------------------- |
| `inter`      | Default product UI. The safest body font.                        |
| `geist`      | Premium SaaS — Vercel-like headings and clean interfaces.        |
| `mona`       | Modern GitHub-like product UI.                                   |
| `roboto`     | Google / Android-style general app UI.                           |
| `openSans`   | Readable, content-heavy pages.                                   |
| `lato`       | Friendly business / agency pages.                                |
| `poppins`    | Modern startup landing pages.                                    |
| `montserrat` | Bold marketing headings and hero text.                           |
| `manrope`    | Soft, modern consumer apps.                                      |
| `ibmPlex`    | Enterprise, infrastructure, AI tools, dashboards.                |
| `notoSans`   | Multilingual / global product UI.                                |
| `sourceSans` | Editorial, docs, clean informational pages.                      |
| `raleway`    | Elegant portfolios, agencies, lightweight marketing.            |
| `playfair`   | Luxury / editorial **headings only** — never body text.          |
| `mono`       | Code, data, terminal UI, technical labels, small eyebrows.       |

**Generation guidance**

- **Default to `inter`** when no strong style is implied.
- Use only **1–2 font families** per design.
- Don't set `fontFamily` on every node — set it on a section/container and let
  children inherit. Reserve per-node fonts for deliberate contrast (e.g. a
  `playfair` heading over `inter` body).
- Use `playfair` only for headings / accent text, never body copy.
- Use `mono` sparingly, for genuinely technical UI.
- Never emit an unknown `fontFamily` value — only the tokens above exist; any
  other value is silently dropped.
