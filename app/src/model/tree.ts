import type { Node, NodeStyle } from './node';

export function updateNode(
  root: Node,
  id: string,
  mutator: (n: Node) => Node
): Node {
  if (root.id === id) return mutator(root);
  if (!root.children) return root;
  return {
    ...root,
    children: root.children.map((c) => updateNode(c, id, mutator)),
  };
}

export function setNodeText(root: Node, id: string, text: string): Node {
  return updateNode(root, id, (n) => ({
    ...n,
    props: { ...n.props, text },
  }));
}

export function setNodePlaceholder(root: Node, id: string, text: string): Node {
  return updateNode(root, id, (n) => ({
    ...n,
    props: { ...n.props, placeholder: text },
  }));
}

export function setNodeStyle(
  root: Node,
  id: string,
  patch: Partial<NodeStyle>
): Node {
  return updateNode(root, id, (n) => ({
    ...n,
    style: { ...n.style, ...patch },
  }));
}

export function toggleHidden(root: Node, id: string): Node {
  return updateNode(root, id, (n) => ({ ...n, hidden: !n.hidden }));
}

export function removeNode(root: Node, id: string): Node {
  if (!root.children) return root;
  const kept = root.children
    .filter((c) => c.id !== id)
    .map((c) => removeNode(c, id));
  return { ...root, children: kept };
}

// Swap the node with `id` for `replacement`, leaving every other node — its
// ancestors, siblings, and unrelated subtrees — structurally identical. Used to
// splice an AI-edited subtree back into the full tree (scope:"node").
export function replaceNodeById(
  root: Node,
  id: string,
  replacement: Node
): Node {
  if (root.id === id) return replacement;
  if (!root.children) return root;
  return {
    ...root,
    children: root.children.map((c) => replaceNodeById(c, id, replacement)),
  };
}

// Only containers may hold children. Leaf nodes (text/heading/button/image/
// input) cannot — used to reject "add elements inside this" on a leaf.
export function canHaveChildren(node: Node): boolean {
  return node.type === 'container';
}

export function findNode(root: Node | null, id: string | null): Node | null {
  if (!root || !id) return null;
  if (root.id === id) return root;
  if (!root.children) return null;
  for (const child of root.children) {
    const hit = findNode(child, id);
    if (hit) return hit;
  }
  return null;
}

export function getAncestors(root: Node | null, id: string | null): Node[] {
  if (!root || !id) return [];
  const path: Node[] = [];
  const walk = (n: Node): boolean => {
    if (n.id === id) return true;
    if (!n.children) return false;
    for (const child of n.children) {
      if (walk(child)) {
        path.unshift(n);
        return true;
      }
    }
    return false;
  };
  walk(root);
  return path;
}
