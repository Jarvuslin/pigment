# Pigment — Component Selection

Pick components based on what the user asked for. For each request type below:
**recommended** = include by default, **optional** = add when it fits the prompt,
**patterns** = layouts that usually work. Build these out of Pigment's node
types (container / text / heading / button / image / input). Most "components"
are just well-composed containers — a stat tile, a card, a sidebar row.

## Landing page
- **Recommended:** navbar, hero, product preview, feature section, social proof, CTA
- **Optional:** pricing, testimonials, FAQ
- **Patterns:** split hero, centered hero, bento feature grid, layered product preview

## AI tool
- **Recommended:** prompt input, generation panel, preview canvas, history/sidebar, result cards
- **Optional:** settings, provider selector, asset library
- **Patterns:** command-center layout, split editor/preview, modal generator

## Dashboard
- **Recommended:** sidebar nav, top bar, KPI/stat tiles, primary chart panel, data table or list
- **Optional:** filters/segment control, activity feed, detail drawer
- **Patterns:** sidebar + content, stat-tile row over main panel, bento metric grid

## Brand identity / brand kit
- **Recommended:** logo lockup, color palette swatches, type scale specimen, usage do/don't tiles
- **Optional:** iconography set, photography direction, voice & tone panel
- **Patterns:** spec-sheet grid, swatch row + type specimen stack, paired panels

## Modal / dialog
- **Recommended:** title, supporting text, primary action, secondary/cancel action
- **Optional:** input field(s), icon/visual, footer note
- **Patterns:** centered card on dimmed surface, compact single-column, two-action footer

## Pricing page
- **Recommended:** section heading, 3-tier plan cards, feature list per tier, CTA per card
- **Optional:** billing toggle (monthly/annual), comparison table, FAQ, enterprise CTA
- **Patterns:** three equal cards with one highlighted (accent) tier, comparison grid

## Mobile app screen
- **Recommended:** status/header bar, screen title, primary content list/cards, bottom tab bar or primary action
- **Optional:** search, segmented control, floating action button, avatar/profile row
- **Patterns:** single narrow column (cap width), header + scroll list + bottom bar

## Portfolio / agency page
- **Recommended:** navbar, bold intro/hero, work/project grid, services or capabilities, contact CTA
- **Optional:** about, client logos, testimonials, process steps
- **Patterns:** large type intro, project bento/masonry grid, alternating feature rows

## Ecommerce / product page
- **Recommended:** navbar, product gallery/image, title + price, buy/add-to-cart CTA, details/specs
- **Optional:** variant selector, reviews, related products, trust badges
- **Patterns:** split gallery/details, sticky buy panel, spec grid below the fold

## Waitlist / coming soon page
- **Recommended:** centered logo/wordmark, headline, short subtext, email input + join button
- **Optional:** social proof count, feature teaser, social links, countdown
- **Patterns:** centered single column, layered product teaser behind the form, minimal hero

---

When the request doesn't match a type above, pick the closest one and compose
from its recommended set. Prefer a **cohesive system of related sections** over
a pile of unrelated blocks (see QUALITY.md).
