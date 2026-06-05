// =============================================================================
// Shared server-side validation + helpers for the AI endpoints
// (generate.ts, edit.ts). Single source of truth for the token-locked Node
// schema so generation and editing strip/validate identically.
// =============================================================================

import { z } from 'zod';
import { nanoid } from 'nanoid';
import { readFileSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import { dirname, join } from 'node:path';
import type { IncomingMessage } from 'node:http';
import { STYLE_OPTIONS } from '../src/model/styleToClass';
import type { Node, NodeType } from '../src/model/node';

export const NODE_TYPES: NodeType[] = [
  'container',
  'text',
  'heading',
  'button',
  'image',
  'input',
];

// --- Validation schema: mirrors model/node.ts, minus the id (we assign it) ---
const tuple = (xs: string[]) => xs as [string, ...string[]];

export const StyleSchema = z
  .object({
    bg: z.enum(tuple(STYLE_OPTIONS.bg)).optional(),
    color: z.enum(tuple(STYLE_OPTIONS.color)).optional(),
    padding: z.enum(tuple(STYLE_OPTIONS.padding)).optional(),
    margin: z.enum(tuple(STYLE_OPTIONS.margin)).optional(),
    fontSize: z.enum(tuple(STYLE_OPTIONS.fontSize)).optional(),
    fontWeight: z.enum(tuple(STYLE_OPTIONS.fontWeight)).optional(),
    fontFamily: z.enum(tuple(STYLE_OPTIONS.fontFamily)).optional(),
    radius: z.enum(tuple(STYLE_OPTIONS.radius)).optional(),
    align: z.enum(tuple(STYLE_OPTIONS.align)).optional(),
    leading: z.enum(tuple(STYLE_OPTIONS.leading)).optional(),
    tracking: z.enum(tuple(STYLE_OPTIONS.tracking)).optional(),
    width: z.enum(tuple(STYLE_OPTIONS.width)).optional(),
    maxWidth: z.enum(tuple(STYLE_OPTIONS.maxWidth)).optional(),
    height: z.enum(tuple(STYLE_OPTIONS.height)).optional(),
    gap: z.enum(tuple(STYLE_OPTIONS.gap)).optional(),
    justify: z.enum(tuple(STYLE_OPTIONS.justify)).optional(),
    items: z.enum(tuple(STYLE_OPTIONS.items)).optional(),
    flex: z.enum(tuple(STYLE_OPTIONS.flex)).optional(),
    wrap: z.enum(tuple(STYLE_OPTIONS.wrap)).optional(),
    shadow: z.enum(tuple(STYLE_OPTIONS.shadow)).optional(),
    border: z.enum(tuple(STYLE_OPTIONS.border)).optional(),
    layout: z.enum(['row', 'col']).optional(),
  })
  .strip(); // drop any token the model invents rather than rejecting the tree

export type LlmNode = {
  type: NodeType;
  props?: { text?: string; src?: string; placeholder?: string };
  style?: z.infer<typeof StyleSchema>;
  children?: LlmNode[];
};

export const LlmNodeSchema: z.ZodType<LlmNode> = z.lazy(() =>
  z.object({
    type: z.enum(tuple(NODE_TYPES)),
    props: z
      .object({
        text: z.string().optional(),
        src: z.string().optional(),
        placeholder: z.string().optional(),
      })
      .strip()
      .optional(),
    style: StyleSchema.optional(),
    children: z.array(LlmNodeSchema).optional(),
  })
);

// Turn the validated LLM node into a real app Node (assign stable ids).
export function toNode(n: LlmNode): Node {
  return {
    id: nanoid(6),
    type: n.type,
    props: n.props ?? {},
    style: n.style ?? {},
    children: n.children?.map(toNode),
  };
}

export function readBody(req: IncomingMessage): Promise<string> {
  return new Promise((resolve, reject) => {
    let data = '';
    req.on('data', (chunk) => (data += chunk));
    req.on('end', () => resolve(data));
    req.on('error', reject);
  });
}

export function stripFences(text: string): string {
  const fenced = text.match(/```(?:json)?\s*([\s\S]*?)```/);
  return (fenced ? fenced[1] : text).trim();
}

// Dev signal only. `StyleSchema.strip()` drops unknown style keys and zod
// rejects out-of-enum values — both silently, so a model "near-miss" renders
// unstyled with no trace. Walk the raw tree and log any style token outside the
// vocabulary so we can see when the model reaches for tokens we don't have.
// Pure logging: never alters the output.
export function auditTokens(raw: unknown, dropped: string[], path = 'root'): void {
  if (!raw || typeof raw !== 'object') return;
  const n = raw as Record<string, unknown>;
  const style = n.style;
  if (style && typeof style === 'object') {
    for (const [k, v] of Object.entries(style as Record<string, unknown>)) {
      if (k === 'layout') continue; // valid key, not part of STYLE_OPTIONS maps
      const allowed = (STYLE_OPTIONS as Record<string, string[]>)[k];
      if (!allowed) dropped.push(`${path}.style.${k} (unknown key)`);
      else if (typeof v === 'string' && !allowed.includes(v))
        dropped.push(`${path}.style.${k}="${v}"`);
    }
  }
  const kids = n.children;
  if (Array.isArray(kids))
    kids.forEach((c, i) => auditTokens(c, dropped, `${path}.children[${i}]`));
}

// --- Design rules (pigment-rules/*.md) -------------------------------------
// Load Pigment's house design rules. Both generation and editing prepend these
// as a high-priority design brief so edits stay on-brand. Loaded once at module
// init so the assembled system prompt stays static and caches cleanly.
// Resolves relative to this file: app/server -> repo-root/pigment-rules.
const RULES_DIR = join(dirname(fileURLToPath(import.meta.url)), '..', '..', 'pigment-rules');
const RULE_FILES = ['DESIGN.md', 'COMPONENTS.md', 'GENERATION.md', 'QUALITY.md'];

function loadDesignBrief(): string {
  const sections = RULE_FILES.map((file) => {
    try {
      return readFileSync(join(RULES_DIR, file), 'utf8').trim();
    } catch (err) {
      // Non-fatal: if a rules file is missing we still generate, just without
      // that section. Log so it's visible in dev.
      console.warn(`[schema] could not read pigment-rules/${file}:`, (err as Error).message);
      return '';
    }
  }).filter(Boolean);
  return sections.join('\n\n---\n\n');
}

export const DESIGN_BRIEF = loadDesignBrief();

// Compact enumeration of the legal style tokens, for embedding in prompts.
export const STYLE_TOKENS_JSON = JSON.stringify(STYLE_OPTIONS, null, 2);
