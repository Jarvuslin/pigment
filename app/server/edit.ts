// =============================================================================
// Server-side AI mockup editor (dev-only, runs inside the Vite dev server).
//
// POST /api/edit { currentTree, instruction, scope } -> { node, message? }
//
// Phase 3: only scope:"page" is supported — the model receives the full current
// tree + an instruction and returns the FULL updated tree, validated through the
// same token-locked schema as generation. Selected-node (scope:"node") edits are
// added in Phase 4.
// =============================================================================

import Anthropic from '@anthropic-ai/sdk';
import type { IncomingMessage, ServerResponse } from 'node:http';
import type { Node } from '../src/model/node';
import { canHaveChildren } from '../src/model/tree';
import {
  LlmNodeSchema,
  toNode,
  readBody,
  stripFences,
  auditTokens,
  DESIGN_BRIEF,
  STYLE_TOKENS_JSON,
} from './schema';

// Static system prompt → caches cleanly across requests. The current tree and
// instruction travel in the user message, not here.
const EDIT_RULES = `You are editing an existing UI mockup for "Pigment", a design tool.

You receive the CURRENT design as a JSON node tree and an instruction describing
a change. Return the FULL updated tree as a single JSON object — no prose, no
markdown fences.

Rules:
- Output the ENTIRE tree, not a diff. Preserve every part the instruction does
  not ask you to change — same nodes, same copy, same structure.
- Make the requested change well; do not redesign unrelated sections.
- Node shape:
  { "type": "container"|"text"|"heading"|"button"|"image"|"input",
    "props": { "text"?, "src"?, "placeholder"? },
    "style": { ...semantic tokens... },
    "children": [ ...nodes... ] }
- The root must be a "container". Leaf nodes (text/heading/button/image/input)
  have no children. You may add children only inside "container" nodes.
- Use ONLY these style token values (any other value is invalid and dropped):
${STYLE_TOKENS_JSON}
- layout: "row" | "col"
- Keep text readable: strong contrast against the surface, accent used sparingly.`;

// Node scope: the model edits a SINGLE component subtree, not the whole page.
const NODE_EDIT_RULES = `You are editing a SINGLE component (one subtree) taken from a larger UI mockup
for "Pigment", a design tool.

You receive that component as a JSON node and an instruction. Return the updated
component as a single JSON object — no prose, no markdown fences.

Rules:
- Return ONLY this component subtree, not a whole page. Keep the same root "type"
  unless the instruction explicitly asks to change it.
- Output the entire subtree; preserve parts the instruction does not mention.
- You may add children ONLY if the root is a "container". Leaf components
  (text/heading/button/image/input) must have no children — never add children
  to a leaf; restyle or reword it instead.
- Node shape:
  { "type": "container"|"text"|"heading"|"button"|"image"|"input",
    "props": { "text"?, "src"?, "placeholder"? },
    "style": { ...semantic tokens... },
    "children": [ ...nodes... ] }
- Use ONLY these style token values (any other value is invalid and dropped):
${STYLE_TOKENS_JSON}
- layout: "row" | "col"
- Keep text readable: strong contrast against the surface, accent used sparingly.`;

const withBrief = (rules: string, header: string) =>
  DESIGN_BRIEF ? `${DESIGN_BRIEF}\n\n===== ${header} =====\n\n${rules}` : rules;

const FULL_EDIT_SYSTEM_PROMPT = withBrief(
  EDIT_RULES,
  'EDITING & OUTPUT RULES (these bound HOW you edit the design above)'
);
const FULL_NODE_EDIT_SYSTEM_PROMPT = withBrief(
  NODE_EDIT_RULES,
  'COMPONENT EDITING & OUTPUT RULES (these bound HOW you edit the design above)'
);

const client = new Anthropic(); // reads ANTHROPIC_API_KEY from env

type EditBody = {
  currentTree?: Node;
  instruction?: string;
  scope?: 'page' | 'node';
  subtree?: Node;
  nodeId?: string;
};

export async function handleEdit(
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

    const { currentTree, instruction, scope, subtree } = JSON.parse(
      (await readBody(req)) || '{}'
    ) as EditBody;

    if (!instruction || !instruction.trim()) {
      send(400, { error: 'Missing "instruction".' });
      return;
    }
    if (scope && scope !== 'page' && scope !== 'node') {
      send(400, { error: `Unsupported scope "${scope}".` });
      return;
    }

    const isNode = scope === 'node';

    // The target whose JSON we hand the model: the selected subtree for node
    // edits, the whole tree otherwise.
    const target = isNode ? subtree : currentTree;
    if (!target || typeof target !== 'object') {
      send(400, {
        error: isNode ? 'Missing "subtree".' : 'Missing "currentTree".',
      });
      return;
    }

    const userMessage = isNode
      ? `Instruction: ${instruction.trim()}\n\nComponent (JSON):\n${JSON.stringify(target)}`
      : `Instruction: ${instruction.trim()}\n\nCurrent design (JSON):\n${JSON.stringify(target)}`;

    const stream = client.messages.stream({
      model: 'claude-sonnet-4-6',
      max_tokens: 8000,
      system: [
        {
          type: 'text',
          text: isNode ? FULL_NODE_EDIT_SYSTEM_PROMPT : FULL_EDIT_SYSTEM_PROMPT,
          cache_control: { type: 'ephemeral' },
        },
      ],
      messages: [{ role: 'user', content: userMessage }],
    });

    const message = await stream.finalMessage();
    const textBlock = message.content.find((b) => b.type === 'text');
    if (!textBlock || textBlock.type !== 'text') {
      const truncated = message.stop_reason === 'max_tokens';
      send(502, {
        error: truncated
          ? 'Model hit the token limit before producing output. Try a simpler instruction.'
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
        `[edit] ${dropped.length} out-of-vocab style token(s) will be dropped:`,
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

    let node = toNode(result.data);

    // Safety net for node edits: a leaf component must never gain children, even
    // if the model ignored the rule. (canHaveChildren is the single source of
    // truth, shared with the client.)
    if (isNode && !canHaveChildren(node) && node.children?.length) {
      node = { ...node, children: undefined };
    }

    send(200, {
      node,
      message: isNode ? 'Updated the selection.' : 'Updated the page.',
    });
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
