# Pigment — UI Generation Quality Roadmap

Root-cause summary and the staged plan to fix generated-UI quality.
Audit verdict: **mostly a frontend-code (token vocabulary) + prompt problem; the
model is a distant third.** The LLM can only emit a fixed enum of style tokens,
so the visual ceiling is set by `styleToClass.ts`, not by the model.

---

## ✅ Done — the 1-day batch (shipped)

These are already implemented and build-green.

1. **Expanded the design-token vocabulary** — `app/src/model/styleToClass.ts`,
   `app/src/model/node.ts`. Added the tokens that actually make layouts look
   intentional:
   - `justify` (start/center/end/between/around) → flex main-axis distribution
   - `items` (start/center/end/stretch/baseline) → flex cross-axis alignment
   - `flex` (none/auto/1) → let a child fill remaining space
   - `wrap` (wrap/nowrap) → card-row reflow
   - `maxWidth` (sm…4xl/prose, with `mx-auto`) → cap reading measure, center columns
   - `leading` + `tracking` → line-height and the negative-tracking display look

   > Before this, `align` only set `text-align`; there was **no way** to center a
   > row, space-between a navbar, or build an equal-width card grid. That single
   > gap caused most of the "broken / left-jammed / misaligned" output.

2. **Schema kept in lockstep** — `app/server/generate.ts` `StyleSchema` now lists
   the new fields, so `.strip()` no longer deletes them. `STYLE_OPTIONS` is the
   single source of truth (auto-derived from the maps), so the prompt advertises
   the new tokens automatically.

3. **Rewrote the system prompt** — `app/server/generate.ts`:
   - Concrete layout rules (navbar = `justify:between` + `items:center`; cards =
     `flex:1` + `wrap`; cap hero text with `maxWidth`).
   - Contrast rules: primary button = `neutral-900` + `white`; **accent is a
     highlight, never white-on-orange** (was ~2.3:1, failed WCAG).
   - One worked few-shot example (a correctly-aligned navbar).
   - States the output is a **light artboard** so the model stops guessing.

4. **Fixed low-contrast templates** — `app/src/templates/templates.ts`: the three
   `bg:'accent' + color:'white'` buttons → `bg:'neutral-900'`.

5. **Fallback-rate diagnostics** — `app/src/generator/generateMockup.ts`: tracks
   AI-success vs. silent-template-fallback. Inspect via `window.__genStats` in the
   browser console.

**Measure the impact first:** generate ~20 varied prompts, read `window.__genStats`.
A high `fallback` count means users are seeing the same 7 templates, not AI output
— that's a reliability problem (model emits invalid JSON/tokens), addressed in
Week 1 item 1 below.

---

## 🔜 Week 1 — reliability + polish

1. **Repair/retry loop instead of silent fallback.**
   `app/server/generate.ts` currently: parse → `safeParse` → on any failure the
   client falls back to a local template. Add **one** correction round: feed the
   zod `issues` back to the model ("you used invalid token X; fix and resend").
   Only fall back to templates after the retry fails. Directly cuts the
   `__genStats.fallback` rate (biggest lever if Haiku is the runtime model).

2. **Surface dropped tokens.** `.strip()` (schema) and `pick()` (renderer) both
   silently discard unknown values, so a model "near-miss" renders unstyled with
   no signal. Log a warning when either drops a token; consider folding those into
   the retry prompt.

3. **Interaction states.** `app/src/renderer/NodeRenderer.tsx` buttons/inputs are
   class-only and look dead. Add static `hover:`/`focus-visible:`/`disabled:`
   classes to the button and input renderers (e.g. a `STATE` block in
   `styleToClass.ts` keyed off node type). Add `object-cover` to `<img>` so images
   stop squishing.

4. **Sane defaults for unstyled nodes.** A container with `{}` style renders as a
   bare `<div>` (zero padding/gap → collapse). Apply minimal defaults per node
   type in the renderer or a `withDefaults(style, type)` helper so output is never
   raw/unstyled.

5. **Type-rhythm defaults in the prompt examples.** Encode "4xl/5xl headings get
   `tracking:tight` + `leading:tight`" into a second few-shot (a hero section), not
   just prose.

---

## 🏗️ Larger / architectural

1. **One shared design system for chrome + generated output.**
   The app chrome is a dark xAI brand (`tailwind.config.js` canvas `#0a0a0a`, white
   pills, Geist Mono — see `visual.md`), but generated mockups use a generic
   light Tailwind palette. They can never match the brand. Promote the token maps
   to a real design system with **light/dark surface variants** and a single source
   of truth, so generated UI can wear the product's identity. Decide explicitly:
   does generated output stay light-mode, or inherit the brand?

2. **Plan → generate → critique pipeline.**
   Today it's single-shot (prompt → JSON → render); zod checks structure, never
   quality. Split into: (a) a short **layout plan** (sections + intent), (b) node-
   tree generation against that plan, (c) an automated **critique pass** — a linter
   or model checking contrast, alignment presence, max-width on text blocks, node-
   count sanity — that auto-fixes or regenerates before render.

3. **Responsive + device targets.** No `sm:/md:` capability anywhere; artboard is a
   fixed `max-w-5xl` (`app/src/ui/Workspace.tsx`). Add breakpoint-prefixed tokens,
   let the prompt specify a target width (desktop / mobile), and render the artboard
   at the chosen breakpoint.

4. **Component-level visual regression tests.** Snapshot the 7 templates and a set
   of saved AI specs; gate token/renderer changes on visual diffs so quality is
   measured, not vibes. (Formalizes Experiment E below.)

---

## Experiments to keep validating cause (cheap, decisive)

- **F — Fallback rate.** `window.__genStats` after ~20 prompts. >20% fallback ⇒
  reliability problem, not taste. *(diagnostics already wired)*
- **B — Model swap, identical prompt.** Run the same 10 prompts on Haiku vs. Opus
  (`app/server/generate.ts` `model:`). Compare valid-JSON rate + token histogram.
  Prediction: Opus is more reliable but hits the same vocabulary ceiling.
- **C — Prompt-only.** Already partly done; A/B the old vs. new system prompt on the
  same model.
- **D — Re-render old specs with new tokens.** Render previously-saved AI trees
  through the expanded `styleToClass.ts` (no regeneration). If they snap into
  alignment, the renderer was the cap. *(now testable)*
- **E — Screenshot diff** AI output vs. the `landing` template at the same width.

---

## Verdict & confidence

**Mixed, dominated by frontend code (token vocabulary + renderer), then prompt,
model a distant third. Confidence ~85%.** The 1-day batch removes the structural
ceiling (alignment/grid/measure) and the worst prompt gaps (contrast, no examples,
no brand/target context). Expect the bulk of "generic / broken / misaligned"
complaints to drop **regardless of whether the runtime model is Haiku or Opus** —
which is itself the proof that the model was never the main cause.

> Note: `app/server/generate.ts` ships `model: 'claude-opus-4-6'`. If your runtime
> is actually Haiku, confirm where that override lives — it changes only the
> reliability math (Week 1, item 1), not the verdict.
