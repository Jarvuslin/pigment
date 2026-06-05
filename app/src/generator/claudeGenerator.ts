import type { Node } from '../model/node';
import type { Template } from '../templates/templates';
import type { GenerationResult, MockupGenerator } from './generateMockup';

// Synthesize a Template record for an AI result so the rest of the app
// (store, inspector, export) keeps working unchanged.
function aiTemplate(prompt: string): Template {
  return {
    id: 'claude',
    name: 'AI generated',
    description: prompt,
    keywords: [],
    build: () => {
      throw new Error('AI templates are not rebuildable');
    },
  };
}

// Calls the dev-server endpoint (server/generate.ts) which holds the API key.
export const claudeGenerator: MockupGenerator = {
  id: 'claude',
  async generate(prompt): Promise<GenerationResult> {
    const res = await fetch('/api/generate', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ prompt }),
    });

    if (!res.ok) {
      const body = (await res.json().catch(() => ({}))) as { error?: string };
      throw new Error(body.error ?? `Generation failed (${res.status})`);
    }

    const { node } = (await res.json()) as { node: Node };
    return {
      node,
      template: aiTemplate(prompt),
      score: 1,
      fallback: false,
    };
  },
};
