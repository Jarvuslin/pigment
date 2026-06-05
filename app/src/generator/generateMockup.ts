// =============================================================================
// SEAM: pluggable mockup generator.
//
// `generateMockup(prompt)` is the only call-site the rest of the app knows
// about. Today it dispatches to `localTemplateGenerator` (fake, in-process,
// keyword-matched). Tomorrow, point `activeGenerator` at an LLM-backed
// implementation that returns the same `GenerationResult` shape. No other
// file changes.
//
// To plug in a real AI:
//   1. Implement `MockupGenerator` somewhere (e.g. ./openAiGenerator.ts).
//   2. Set `activeGenerator = openAiGenerator` below.
//   3. Done. UI already awaits this function and shows a generating state.
// =============================================================================

import type { Node } from '../model/node';
import { TEMPLATES, type Template } from '../templates/templates';

export type GenerationResult = {
  node: Node;
  template: Template;
  score: number;
  fallback: boolean;
};

export type MockupGenerator = {
  id: string;
  generate: (prompt: string) => Promise<GenerationResult>;
};

// --- Local (fake) generator: keyword-scored template match ------------------

const tokenize = (s: string) =>
  s
    .toLowerCase()
    .replace(/[^a-z0-9\s]/g, ' ')
    .split(/\s+/)
    .filter(Boolean);

function scoreTemplate(prompt: string, t: Template): number {
  const tokens = new Set(tokenize(prompt));
  const lower = prompt.toLowerCase();
  let score = 0;
  for (const kw of t.keywords) if (tokens.has(kw)) score += 2;
  for (const kw of t.keywords) if (lower.includes(kw)) score += 1;
  return score;
}

export const localTemplateGenerator: MockupGenerator = {
  id: 'local-template',
  async generate(prompt) {
    const ranked = TEMPLATES.map((t) => ({
      t,
      score: scoreTemplate(prompt, t),
    })).sort((a, b) => b.score - a.score);

    const best = ranked[0];
    const fallback = !best || best.score === 0;
    const chosen = fallback ? TEMPLATES[0] : best.t;
    return {
      node: chosen.build(),
      template: chosen,
      score: fallback ? 0 : best.score,
      fallback,
    };
  },
};

// --- Active adapter ---------------------------------------------------------
// Real generation via Claude (server/generate.ts). If the API call fails
// (no key, rate limit, bad output), fall back to the local template match so
// the UI still produces something instead of erroring.
import { claudeGenerator } from './claudeGenerator';

const activeGenerator: MockupGenerator = claudeGenerator;

// Diagnostics: how often does the AI path actually serve output vs. silently
// falling back to one of the 7 local templates? A high fallback rate means
// users are seeing repeated templates, not generations — which reads as
// "generic / samey" and is a pipeline problem, not a model-taste problem.
// Inspect at any time via `window.__genStats` in the browser console.
const genStats = { attempts: 0, aiOk: 0, fallback: 0 };
if (typeof window !== 'undefined') {
  (window as unknown as { __genStats: typeof genStats }).__genStats = genStats;
}

export async function generateMockup(prompt: string): Promise<GenerationResult> {
  genStats.attempts++;
  try {
    const result = await activeGenerator.generate(prompt);
    genStats.aiOk++;
    return result;
  } catch (err) {
    genStats.fallback++;
    console.warn(
      `[generateMockup] "${activeGenerator.id}" failed (fallback ${genStats.fallback}/${genStats.attempts}), ` +
        `serving a local template instead:`,
      err
    );
    return localTemplateGenerator.generate(prompt);
  }
}
