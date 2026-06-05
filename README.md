# Pigment

An AI design workspace. Describe a UI in plain language, and Pigment generates an
editable mockup using Claude. Iterate on it with an Inspector-style editor, then
export a Markdown design spec, clean React + Tailwind code, design tokens, and a
PNG preview for a coding agent to implement.

## Stack

React 19 · TypeScript · Vite · Tailwind CSS v3 · Zustand · Anthropic Claude SDK ·
Framer Motion · html-to-image

## Setup

```bash
cd app
npm install
cp .env.example .env       # then add your Anthropic API key
npm run dev                # http://localhost:5173
```

Node 20+ recommended.

The Anthropic API key is read **server-side only** — a dev-only Vite middleware
(`app/vite.config.ts`) proxies `/api/generate` and `/api/edit` so the key never
reaches the browser bundle.

### Scripts

```bash
npm run dev       # dev server with the AI middleware
npm run build     # type-check + production build → dist/
npm run preview   # serve the production build
npm run lint      # eslint
```

## How to use

1. On the landing screen, type a UI idea ("a SaaS pricing page", "a mobile login
   screen") or pick an example.
2. Claude generates an editable mockup; you land in the workspace.
3. Hover any element on the canvas to highlight it. Click to select.
4. Edit properties in the right Inspector — text, colors, padding, radius,
   alignment, layout. Changes apply live.
5. Double-click any text/heading/button to edit content in place.
6. Use the Layers panel to toggle visibility or delete nodes.
7. Undo / Redo via the header buttons or `Ctrl/Cmd+Z` and `Ctrl/Cmd+Shift+Z`.
8. **Export** a Markdown spec, React + Tailwind code, design tokens JSON, and a
   PNG preview.

## Architecture

The whole app is a function over one durable contract: a `Node` tree.

```
app/
├── src/
│   ├── model/
│   │   ├── node.ts          # Node type (the contract)
│   │   ├── styleToClass.ts  # style tokens → Tailwind classes
│   │   ├── colorTokens.ts   # semantic color palette
│   │   └── tree.ts          # pure helpers: find, update, delete, toggle
│   ├── generator/           # client calls to the AI generate/edit endpoints
│   ├── renderer/
│   │   └── NodeRenderer.tsx # recursive Node → React elements
│   ├── store/
│   │   └── store.ts         # Zustand: view, root, selection, history
│   ├── export/
│   │   └── serializers.ts   # tree → Markdown spec / TSX / tokens JSON
│   ├── templates/           # fallback mockup trees
│   └── ui/                  # Landing, Workspace, Inspector, Layers, Export…
└── server/                  # dev-only AI handlers (run server-side)
    ├── generate.ts          # prompt → Node tree via Claude
    ├── edit.ts              # page/selection edits via Claude
    └── schema.ts            # JSON schema + design-rule injection

pigment-rules/               # house style fed into the generation prompt
├── DESIGN.md                # default design identity
├── COMPONENTS.md            # component/pattern selection
├── GENERATION.md            # generation process
└── QUALITY.md               # quality bar
```

### Key data flow

```
prompt → /api/generate (Claude) ─► Node tree
                                    │
                                    ├─► NodeRenderer  → visible canvas
                                    ├─► LayersPanel   → tree view
                                    ├─► Inspector     → property edits → store
                                    └─► serializers   → spec / code / tokens / png
```

Selection lives in the store as a single `selectedId`; an overlay draws the
hovered/selected element's bounding rect with `pointer-events: none`, so highlight
outlines never shift layout. Undo/redo is snapshot-based (capped history), and
inline text edits commit once on blur/Enter rather than per keystroke.

## License

Private / unlicensed.
