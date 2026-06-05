// SEAM: serializers turn a Node tree into deliverables (spec / code / tokens).
// Replace these to target a different framework (Vue, Svelte, SwiftUI…)
// or to pipe the spec through an LLM for richer prose. The Node tree is the
// stable contract.
import type { Node, NodeStyle } from '../model/node';
import { styleToClass } from '../model/styleToClass';

const TAG: Record<Node['type'], string> = {
  container: 'div',
  heading: 'h2',
  text: 'p',
  button: 'button',
  image: 'img',
  input: 'input',
};

const HUMAN: Record<Node['type'], string> = {
  container: 'Container',
  heading: 'Heading',
  text: 'Text',
  button: 'Button',
  image: 'Image',
  input: 'Input',
};

const escapeJsxText = (s: string) =>
  s.replace(/[{}]/g, (m) => `{'${m}'}`);

const escapeAttr = (s: string) => s.replace(/"/g, '&quot;');

const indent = (n: number) => '  '.repeat(n);

/* ----------------------- CODE ----------------------- */

function emit(node: Node, depth: number): string[] {
  if (node.hidden) return [];
  const tag = TAG[node.type];
  const cls = styleToClass(node.style);
  const classAttr = cls ? ` className="${cls}"` : '';
  const pad = indent(depth);

  switch (node.type) {
    case 'image': {
      const src =
        node.props.src ||
        'https://placehold.co/600x400/eee/aaa?text=Image';
      return [`${pad}<img${classAttr} src="${escapeAttr(src)}" alt="" />`];
    }
    case 'input': {
      const ph = escapeAttr(node.props.placeholder ?? '');
      const phAttr = ph ? ` placeholder="${ph}"` : '';
      return [`${pad}<input${classAttr}${phAttr} />`];
    }
    case 'button': {
      const text = escapeJsxText(node.props.text ?? 'Button');
      return [`${pad}<button type="button"${classAttr}>${text}</button>`];
    }
    case 'heading':
    case 'text': {
      const text = escapeJsxText(node.props.text ?? '');
      return [`${pad}<${tag}${classAttr}>${text}</${tag}>`];
    }
    case 'container': {
      const lines: string[] = [];
      const kids = node.children ?? [];
      if (kids.length === 0) {
        lines.push(`${pad}<${tag}${classAttr} />`);
      } else {
        lines.push(`${pad}<${tag}${classAttr}>`);
        for (const c of kids) lines.push(...emit(c, depth + 1));
        lines.push(`${pad}</${tag}>`);
      }
      return lines;
    }
  }
}

export function treeToCode(root: Node, componentName = 'GeneratedUI'): string {
  const body = emit(root, 2).join('\n');
  return `export default function ${componentName}() {
  return (
${body}
  );
}
`;
}

/* ----------------------- TOKENS ----------------------- */

const STYLE_KEYS: (keyof NodeStyle)[] = [
  'bg',
  'color',
  'padding',
  'margin',
  'fontSize',
  'fontWeight',
  'fontFamily',
  'radius',
  'align',
  'width',
  'height',
  'gap',
  'shadow',
  'border',
  'layout',
];

export function treeToTokens(root: Node): Record<string, string[]> {
  const sets: Record<string, Set<string>> = {};
  for (const k of STYLE_KEYS) sets[k] = new Set();
  const walk = (n: Node) => {
    for (const k of STYLE_KEYS) {
      const v = n.style[k];
      if (v) sets[k].add(String(v));
    }
    n.children?.forEach(walk);
  };
  walk(root);
  const out: Record<string, string[]> = {};
  for (const k of STYLE_KEYS) {
    const arr = Array.from(sets[k]);
    if (arr.length) out[k] = arr.sort();
  }
  return out;
}

/* ----------------------- SPEC (Markdown) ----------------------- */

function describeBreakdown(node: Node, depth: number): string[] {
  if (node.hidden) return [];
  const pad = '  '.repeat(depth);
  const name = HUMAN[node.type];
  const label =
    node.props.text?.slice(0, 60) ||
    node.props.placeholder?.slice(0, 60) ||
    '';
  const head = label ? `${name} — "${label}"` : name;
  const lines = [`${pad}- ${head}`];
  node.children?.forEach((c) => lines.push(...describeBreakdown(c, depth + 1)));
  return lines;
}

function describeLayout(root: Node): string {
  let containers = 0;
  let texts = 0;
  let buttons = 0;
  let images = 0;
  let inputs = 0;
  const walk = (n: Node) => {
    if (n.hidden) return;
    if (n.type === 'container') containers++;
    if (n.type === 'text' || n.type === 'heading') texts++;
    if (n.type === 'button') buttons++;
    if (n.type === 'image') images++;
    if (n.type === 'input') inputs++;
    n.children?.forEach(walk);
  };
  walk(root);
  const parts: string[] = [];
  if (containers) parts.push(`${containers} container${containers === 1 ? '' : 's'}`);
  if (texts) parts.push(`${texts} text element${texts === 1 ? '' : 's'}`);
  if (buttons) parts.push(`${buttons} button${buttons === 1 ? '' : 's'}`);
  if (images) parts.push(`${images} image${images === 1 ? '' : 's'}`);
  if (inputs) parts.push(`${inputs} input${inputs === 1 ? '' : 's'}`);
  return parts.join(', ');
}

export function treeToSpec(
  root: Node,
  opts: { prompt: string; templateName: string }
): string {
  const breakdown = describeBreakdown(root, 0).join('\n');
  const tokens = treeToTokens(root);
  const tokenLines = Object.entries(tokens)
    .map(([k, vs]) => `- **${k}:** ${vs.join(', ')}`)
    .join('\n');
  const layout = describeLayout(root);

  return `# Design Spec — ${opts.templateName}

## Prompt
> ${opts.prompt}

## Overview
A ${opts.templateName.toLowerCase()} composed of ${layout}. Built with React and
Tailwind CSS using design tokens from a shared style system.

## Component breakdown
${breakdown}

## Design tokens used
${tokenLines || '_(none)_'}

## Behavior notes
- All interactive elements are buttons or inputs with default browser semantics.
- No client-side state beyond the component itself.
- All text content is static; replace with real copy or props as needed.
- Layout uses Flexbox (rows/columns) via Tailwind utility classes; no grid.

---

## Implementation prompt (paste to your coding agent)

You are implementing a React + TypeScript + Tailwind component called
\`${opts.templateName.replace(/\W/g, '')}\`. Build it exactly to spec.

Requirements:
1. Use Tailwind utility classes only (no inline styles, no custom CSS).
2. Match the component breakdown below. Preserve hierarchy and order.
3. Use semantic HTML (\`h2\` for headings, \`button\` for buttons, \`p\` for body).
4. The accent color is \`#E6A0D7\` (use \`bg-accent\` / \`text-accent\` via a Tailwind
   theme extension, or substitute Tailwind's \`fuchsia-300\`).
5. Make the component self-contained and exportable as default.

### Tree
${breakdown}

### Tokens
${tokenLines || '_(none)_'}

Deliver one file: \`${opts.templateName.replace(/\W/g, '')}.tsx\`.
`;
}
