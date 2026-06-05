// =============================================================================
// Server-side AI mockup generator (dev-only, runs inside the Vite dev server).
//
// Holds ANTHROPIC_API_KEY (never shipped to the browser) and turns a prompt
// into a validated `Node` tree. Mounted at POST /api/generate by vite.config.ts.
//
// Why server-side: the API key stays on the machine. The browser only ever
// talks to /api/generate on the same origin.
// =============================================================================

import Anthropic from '@anthropic-ai/sdk';
import type { IncomingMessage, ServerResponse } from 'node:http';
import { STYLE_OPTIONS } from '../src/model/styleToClass';
import {
  LlmNodeSchema,
  toNode,
  readBody,
  stripFences,
  auditTokens,
  DESIGN_BRIEF,
} from './schema';

// --- Prompt ----------------------------------------------------------------
// The system prompt is static, so it caches cleanly across requests.
const SYSTEM_PROMPT = `You are a UI mockup generator for "Pigment", a design tool.
Given a user's description, return a single JSON object describing a UI as a tree of nodes.

Output ONLY the JSON object — no prose, no markdown fences.

Node shape:
{
  "type": "container" | "text" | "heading" | "button" | "image" | "input",
  "props": { "text"?: string, "src"?: string, "placeholder"?: string },
  "style": { ...semantic style tokens... },
  "children": [ ...nodes... ]
}

Rules:
- The root must be a "container".
- "container" nodes use "children" and a "style.layout" of "row" or "col". Leaf nodes (text/heading/button/image/input) have no children.
- Put visible copy in props.text (heading, text, button), props.placeholder (input), props.src (image, use a real-looking https URL or leave empty).
- Use ONLY these style token values (any other value is invalid):
${JSON.stringify(STYLE_OPTIONS, null, 2)}
- layout: "row" | "col"
- Aim for 15-40 nodes — rich but coherent.

LAYOUT — this is what separates good UI from bad. Flexbox positioning is NOT
automatic; you must set it explicitly:
- "justify" controls main-axis distribution, "items" controls cross-axis
  alignment. They ONLY work on a container that has a "layout".
- A navbar is layout:"row" with justify:"between" + items:"center" (logo left,
  links/CTA right). Without justify:"between" everything jams to the left.
- Center a hero's contents with layout:"col" + items:"center" + align:"center".
- Vertically center anything in a row with items:"center".
- For equal-width cards in a row, give each card flex:"1" (NOT width:"full").
  Add wrap:"wrap" so they reflow. Put gap:"lg" on the row for gutters.
- Cap reading width: long paragraphs and hero subtext get maxWidth:"2xl" (or
  "prose") so lines don't run edge-to-edge. Section wrappers can use a maxWidth
  to center the whole content column.

TYPOGRAPHY:
- Big headings (fontSize 4xl/5xl) read better with tracking:"tight" and
  leading:"tight". Body copy can use leading:"relaxed".
- Establish hierarchy: one dominant heading, supporting subtext in color:"subtle".

COLOR & CONTRAST (never ship unreadable text — follow the DESIGN brief above for
the actual palette; these are the mechanics):
- Choose text colors that contrast strongly with their surface. On the dark
  default that means color:"white" for primary text and color:"muted" for
  secondary text; never put dark text on a dark surface or vice versa.
- The "accent" token is the brand spotlight, not a default button fill. Use it
  sparingly — color:"accent" for a highlight, or one filled accent button. The
  accent is a LIGHT pink, so a filled bg:"accent" button needs a DARK label
  (color:"default"); never white-on-accent.
- Give the root container an explicit surface bg (dark by default) and
  width:"full" so it fills the artboard frame instead of leaving it showing.
- Generous spacing reads as quality: section padding "xl", card padding "lg",
  gap "md"/"lg" between siblings.

EXAMPLE — a navbar done right (note justify/items doing the positioning work,
and the dark-default surface from the DESIGN brief):
{
  "type": "container",
  "style": { "layout": "row", "justify": "between", "items": "center", "padding": "x-lg", "bg": "neutral-950", "width": "full" },
  "children": [
    { "type": "heading", "props": { "text": "Acme" }, "style": { "fontSize": "xl", "fontWeight": "700", "tracking": "tight", "color": "white" } },
    { "type": "container", "style": { "layout": "row", "items": "center", "gap": "lg" }, "children": [
      { "type": "text", "props": { "text": "Features" }, "style": { "color": "muted", "fontSize": "sm" } },
      { "type": "text", "props": { "text": "Pricing" }, "style": { "color": "muted", "fontSize": "sm" } },
      { "type": "button", "props": { "text": "Sign in" }, "style": { "bg": "accent", "color": "default", "padding": "x-md", "radius": "md", "fontSize": "sm", "fontWeight": "600" } }
    ] }
  ]
}`;

// Final system prompt: design brief first (identity), then the schema/structural
// rules. The user prompt is sent separately as the user message (see below).
const FULL_SYSTEM_PROMPT = DESIGN_BRIEF
  ? `${DESIGN_BRIEF}\n\n===== SCHEMA & OUTPUT RULES (these bound HOW you express the design above) =====\n\n${SYSTEM_PROMPT}`
  : SYSTEM_PROMPT;

const client = new Anthropic(); // reads ANTHROPIC_API_KEY from env

export async function handleGenerate(
  req: IncomingMessage,
  res: ServerResponse
): Promise<void> {
  const send = (status: number, body: unknown) => {
    res.statusCode = status;
    res.setHeader('Content-Type', 'application/json');
    res.end(JSON.stringify(body));
  };

  try {
    if (!process.env.ANTHROPIC_API_KEY) {
      send(500, { error: 'ANTHROPIC_API_KEY is not set. See app/.env.example.' });
      return;
    }

    const { prompt } = JSON.parse((await readBody(req)) || '{}') as {
      prompt?: string;
    };
    if (!prompt || !prompt.trim()) {
      send(400, { error: 'Missing "prompt".' });
      return;
    }

    const stream = client.messages.stream({
      // Sonnet is the tier Anthropic uses for its own design generation
      // (Artifacts): strong frontend/layout taste, far faster + cheaper than
      // Opus for this large structured-JSON task. Opus was overkill and slow.
      model: 'claude-sonnet-4-6',
      max_tokens: 8000,
      // NOTE: no extended `thinking`. For this deterministic JSON-tree task,
      // adaptive thinking spent the entire max_tokens budget on thinking blocks
      // and hit the cap before emitting any text — the message came back with no
      // text block ("Model returned no text content"), which silently fell back
      // to a static template. Plain generation is faster and reliably returns text.
      system: [
        {
          type: 'text',
          text: FULL_SYSTEM_PROMPT,
          cache_control: { type: 'ephemeral' },
        },
      ],
      messages: [{ role: 'user', content: prompt.trim() }],
    });

    const message = await stream.finalMessage();
    const textBlock = message.content.find((b) => b.type === 'text');
    if (!textBlock || textBlock.type !== 'text') {
      // Most common cause: the response was truncated at max_tokens before any
      // text was produced. Surface that explicitly instead of a generic message.
      const truncated = message.stop_reason === 'max_tokens';
      send(502, {
        error: truncated
          ? 'Model hit the token limit before producing output. Try a simpler prompt or raise max_tokens.'
          : 'Model returned no text content.',
      });
      return;
    }

    let parsed: unknown;
    try {
      parsed = JSON.parse(stripFences(textBlock.text));
    } catch {
      send(502, { error: 'Model output was not valid JSON.' });
      return;
    }

    const dropped: string[] = [];
    auditTokens(parsed, dropped);
    if (dropped.length)
      console.warn(
        `[generate] ${dropped.length} out-of-vocab style token(s) will be dropped:`,
        dropped.slice(0, 20)
      );

    const result = LlmNodeSchema.safeParse(parsed);
    if (!result.success) {
      send(502, {
        error: 'Model output did not match the Node schema.',
        issues: result.error.issues.slice(0, 5),
      });
      return;
    }

    send(200, { node: toNode(result.data) });
  } catch (err) {
    if (err instanceof Anthropic.AuthenticationError) {
      send(401, { error: 'Invalid ANTHROPIC_API_KEY.' });
    } else if (err instanceof Anthropic.RateLimitError) {
      send(429, { error: 'Rate limited — try again shortly.' });
    } else if (err instanceof Anthropic.APIError) {
      send(err.status ?? 500, { error: err.message });
    } else {
      send(500, { error: (err as Error).message });
    }
  }
}
