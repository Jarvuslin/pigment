// SEAM: client-side entry point for AI edits. Mirrors generateMockup, but for
// editing an existing tree. Calls the dev-server endpoint (server/edit.ts) which
// holds the API key and validates output through the token-locked schema.
import type { Node } from '../model/node';

export type EditScope = 'page' | 'node';

export type EditRequest = {
  currentTree: Node;
  instruction: string;
  scope: EditScope;
  // Phase 4 will send the selected subtree for scope:"node".
  subtree?: Node;
  nodeId?: string;
};

export type EditResult = {
  node: Node;
  message?: string;
};

export async function editMockup(req: EditRequest): Promise<EditResult> {
  const res = await fetch('/api/edit', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(req),
  });

  if (!res.ok) {
    const body = (await res.json().catch(() => ({}))) as { error?: string };
    throw new Error(body.error ?? `Edit failed (${res.status})`);
  }

  return (await res.json()) as EditResult;
}
