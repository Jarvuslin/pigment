// SEAM: in-memory store. Swap this for a backend-synced store
// (e.g. Liveblocks/Yjs/your own) to add persistence and collaboration.
// The shape of `root` (Node tree) is the durable contract.
import { create } from 'zustand';
import { nanoid } from 'nanoid';
import type { Node, NodeStyle } from '../model/node';
import type { Template } from '../templates/templates';
import {
  setNodeText,
  setNodePlaceholder,
  setNodeStyle,
  toggleHidden,
  removeNode,
  findNode,
  replaceNodeById,
  canHaveChildren,
  getAncestors,
} from '../model/tree';
import { editMockup } from '../generator/editMockup';

export type View = 'landing' | 'generating' | 'workspace';

// --- Editor mode -------------------------------------------------------------
// The right sidebar + canvas are driven by a mode, picked from the bottom
// floating toolbar (not by sidebar tabs). 'edit' = AI Edit panel + preview-
// focused canvas (the DEFAULT). 'visual' = Cursor tool: Inspector + emphasized
// selection chrome.
export type EditorMode = 'edit' | 'visual';

// --- Chat (Phase 2: UI state only; no backend / model calls) ----------------
// 'targets' applies one instruction to a pinned set of containers (mass edit).
export type ChatScope = 'page' | 'node' | 'targets';
export type ChatRole = 'user' | 'assistant';
export type ChatMessage = {
  id: string;
  role: ChatRole;
  text: string;
  // assistant-only: render as a failure (and the draft is restored for retry).
  error?: boolean;
};

const MAX_HISTORY = 50;

type State = {
  view: View;
  prompt: string;
  root: Node | null;
  template: Template | null;
  selectedId: string | null;
  hoveredId: string | null;
  editingId: string | null;
  fallback: boolean;
  past: Node[];
  future: Node[];

  // Which editor mode is active (drives sidebar + canvas chrome).
  editorMode: EditorMode;

  // Chat (Phase 2: local UI state only)
  chatDraft: string;
  chatScope: ChatScope;
  chatMessages: ChatMessage[];
  chatBusy: boolean;
  // Pinned containers for mass edits ("Add to chat"). Node ids.
  chatTargets: string[];

  setPrompt: (p: string) => void;
  startGeneration: (p: string) => void;
  finishGeneration: (root: Node, template: Template, fallback: boolean) => void;
  dismissFallback: () => void;

  setSelected: (id: string | null) => void;
  setHovered: (id: string | null) => void;
  setEditing: (id: string | null) => void;

  setEditorMode: (m: EditorMode) => void;
  setChatDraft: (d: string) => void;
  setChatScope: (s: ChatScope) => void;
  // Mass-edit target set. addChatTarget pins a container and opens Chat.
  addChatTarget: (id: string) => void;
  removeChatTarget: (id: string) => void;
  clearChatTargets: () => void;
  sendChat: () => void;
  // Replace the whole tree from an AI edit, snapshotting for one-step undo.
  applyEdit: (node: Node) => void;

  commitText: (id: string, text: string) => void;
  commitPlaceholder: (id: string, text: string) => void;
  patchStyle: (id: string, patch: Partial<NodeStyle>) => void;
  toggleNodeHidden: (id: string) => void;
  deleteNode: (id: string) => void;

  undo: () => void;
  redo: () => void;

  reset: () => void;
};

// Heuristic: does the instruction read like "add elements inside this"? Used to
// pre-empt asking the model to insert children into a leaf node, which it can't
// hold. Intentionally loose — the server also strips invalid children as a net.
const looksLikeAddChildren = (text: string): boolean =>
  /\b(add|insert|append|include|put|another|more|extra)\b/i.test(text);

const snapshot = (
  state: Pick<State, 'root' | 'past'>
): { past: Node[] } => {
  if (!state.root) return { past: state.past };
  const next = [...state.past, state.root];
  if (next.length > MAX_HISTORY) next.shift();
  return { past: next };
};

export const useStore = create<State>((set, get) => ({
  view: 'landing',
  prompt: '',
  root: null,
  template: null,
  selectedId: null,
  hoveredId: null,
  editingId: null,
  fallback: false,
  past: [],
  future: [],

  editorMode: 'edit',
  chatDraft: '',
  chatScope: 'page',
  chatMessages: [],
  chatBusy: false,
  chatTargets: [],

  setPrompt: (p) => set({ prompt: p }),
  startGeneration: (p) => set({ view: 'generating', prompt: p }),
  finishGeneration: (root, template, fallback) =>
    set({
      view: 'workspace',
      root,
      template,
      fallback,
      selectedId: null,
      hoveredId: null,
      editingId: null,
      past: [],
      future: [],
      editorMode: 'edit',
      chatDraft: '',
      chatScope: 'page',
      chatMessages: [],
      chatBusy: false,
      chatTargets: [],
    }),
  dismissFallback: () => set({ fallback: false }),

  // Selecting a node auto-defaults the chat scope to "node"; deselecting falls
  // back to "page" (a "node" scope is meaningless with nothing selected). This
  // only sets the default — the user can still flip the toggle. It does NOT
  // switch tabs (force-opening Chat is deferred to Phase 5's explicit polish).
  setSelected: (id) =>
    set((s) => ({
      selectedId: id,
      editingId: null,
      // Don't yank scope away from a pinned mass-edit set; only auto-default
      // the single-selection scope when no targets are pinned.
      chatScope:
        s.chatTargets.length > 0 ? s.chatScope : id ? 'node' : 'page',
    })),
  setHovered: (id) => set({ hoveredId: id }),
  setEditing: (id) => set({ editingId: id }),

  setEditorMode: (m) => set({ editorMode: m }),
  setChatDraft: (d) => set({ chatDraft: d }),
  setChatScope: (s) => set({ chatScope: s }),

  // Pin the given component to the mass-edit set and show the AI Edit panel.
  // Guards against duplicates and nesting (a target inside another target would
  // make the splice ambiguous).
  addChatTarget: (id) => {
    const { root, chatTargets } = get();
    const node = findNode(root, id);
    // Any component can be pinned for a mass edit (not just containers).
    if (!root || !node) return;
    if (chatTargets.includes(id)) {
      set({ chatScope: 'targets', editorMode: 'edit' });
      return;
    }
    const nested = chatTargets.some(
      (t) =>
        getAncestors(root, id).some((a) => a.id === t) ||
        getAncestors(root, t).some((a) => a.id === id)
    );
    if (nested) return;
    set({
      chatTargets: [...chatTargets, id],
      chatScope: 'targets',
      // Pinning is an AI-edit action — make sure the AI Edit panel is showing.
      editorMode: 'edit',
    });
  },

  removeChatTarget: (id) =>
    set((s) => {
      const chatTargets = s.chatTargets.filter((t) => t !== id);
      return {
        chatTargets,
        // Fall back to a sensible scope once the set empties.
        chatScope:
          chatTargets.length > 0 ? 'targets' : s.selectedId ? 'node' : 'page',
      };
    }),

  clearChatTargets: () =>
    set((s) => ({
      chatTargets: [],
      chatScope: s.selectedId ? 'node' : 'page',
    })),

  // Phase 3: real page edits. For scope:"page" we call /api/edit with the full
  // tree + instruction and apply the validated result (one-step undo via
  // applyEdit). scope:"node" (selected-subtree edits) is deferred to Phase 4 —
  // until then it returns a guiding message instead of calling the endpoint.
  sendChat: async () => {
    const { chatDraft, chatScope, chatBusy, root } = get();
    const text = chatDraft.trim();
    if (!text || chatBusy || !root) return;

    // Close out a turn with an assistant message. `error` styles it as a
    // failure; `restore` puts the instruction back in the box so the user can
    // retry or adjust without retyping (used for failures and guidance).
    const finish = (
      msg: string,
      opts: { error?: boolean; restore?: boolean } = {}
    ) =>
      set((s) => ({
        chatMessages: [
          ...s.chatMessages,
          { id: nanoid(6), role: 'assistant', text: msg, error: opts.error },
        ],
        chatDraft: opts.restore ? text : s.chatDraft,
        chatBusy: false,
      }));

    set((s) => ({
      chatMessages: [...s.chatMessages, { id: nanoid(6), role: 'user', text }],
      chatDraft: '',
      chatBusy: true,
    }));

    // --- Selected-node (subtree) edit --------------------------------------
    if (chatScope === 'node') {
      const { selectedId } = get();
      const selected = findNode(root, selectedId);
      if (!selectedId || !selected) {
        finish(
          'Nothing is selected. Click a component on the canvas, or switch “Apply to” to Page.',
          { restore: true }
        );
        return;
      }
      // Don't force invalid structure: a leaf can't hold children.
      if (!canHaveChildren(selected) && looksLikeAddChildren(text)) {
        const label = selected.type;
        finish(
          `A ${label} can’t contain other elements. Select a container or section to add things inside, or ask me to restyle this ${label} instead.`,
          { restore: true }
        );
        return;
      }
      try {
        const { node } = await editMockup({
          currentTree: root,
          instruction: text,
          scope: 'node',
          subtree: selected,
          nodeId: selectedId,
        });
        // Keep the selection stable: reuse the original id for the new subtree
        // root so the node stays selected/inspectable after the edit.
        const replacement: Node = { ...node, id: selectedId };
        const current = get().root;
        if (current) {
          set((s) => ({
            ...snapshot(s),
            future: [],
            root: replaceNodeById(current, selectedId, replacement),
          }));
        }
        finish(`Done — updated the ${selected.type}. Undo if it’s not right.`);
      } catch (err) {
        finish(`Couldn’t update the selection: ${(err as Error).message}`, {
          error: true,
          restore: true,
        });
      }
      return;
    }

    // --- Mass edit (pinned containers) -------------------------------------
    if (chatScope === 'targets') {
      // Resolve to currently-valid targets only.
      const ids = get().chatTargets.filter((id) => findNode(root, id));
      if (ids.length === 0) {
        finish(
          'No components are pinned for mass edit. Select a container on the canvas and choose “Add to chat”.',
          { restore: true }
        );
        return;
      }
      try {
        // Each container is edited independently against the model, then all
        // results are spliced into one new tree for a single one-step undo.
        const results = await Promise.all(
          ids.map(async (id) => {
            const subtree = findNode(root, id)!;
            const { node } = await editMockup({
              currentTree: root,
              instruction: text,
              scope: 'node',
              subtree,
              nodeId: id,
            });
            return { id, node };
          })
        );
        let next = get().root;
        if (next) {
          for (const r of results) {
            // Reuse the original id so the target stays pinned/selectable.
            next = replaceNodeById(next, r.id, { ...r.node, id: r.id });
          }
          const updated = next;
          set((s) => ({ ...snapshot(s), future: [], root: updated }));
        }
        finish(
          `Done — updated ${ids.length} component${ids.length > 1 ? 's' : ''}. Undo if it’s not right.`
        );
      } catch (err) {
        finish(`Couldn’t apply the mass edit: ${(err as Error).message}`, {
          error: true,
          restore: true,
        });
      }
      return;
    }

    // --- Page edit ----------------------------------------------------------
    try {
      const { node } = await editMockup({
        currentTree: root,
        instruction: text,
        scope: 'page',
      });
      get().applyEdit(node);
      finish('Done — updated the page. Undo if it’s not right.');
    } catch (err) {
      finish(`Couldn’t update the page: ${(err as Error).message}`, {
        error: true,
        restore: true,
      });
    }
  },

  applyEdit: (node) => {
    const { root } = get();
    if (!root) return;
    set((s) => ({
      ...snapshot(s),
      future: [],
      root: node,
      // The tree was replaced wholesale; old node ids no longer resolve.
      selectedId: null,
      hoveredId: null,
      editingId: null,
      chatTargets: [],
    }));
  },

  commitText: (id, text) => {
    const { root } = get();
    if (!root) return;
    const current = root;
    set((s) => ({
      ...snapshot(s),
      future: [],
      root: setNodeText(current, id, text),
      editingId: null,
    }));
  },

  commitPlaceholder: (id, text) => {
    const { root } = get();
    if (!root) return;
    const current = root;
    set((s) => ({
      ...snapshot(s),
      future: [],
      root: setNodePlaceholder(current, id, text),
    }));
  },

  patchStyle: (id, patch) => {
    const { root } = get();
    if (!root) return;
    const current = root;
    set((s) => ({
      ...snapshot(s),
      future: [],
      root: setNodeStyle(current, id, patch),
    }));
  },

  toggleNodeHidden: (id) => {
    const { root } = get();
    if (!root) return;
    const current = root;
    set((s) => ({
      ...snapshot(s),
      future: [],
      root: toggleHidden(current, id),
    }));
  },

  deleteNode: (id) => {
    const { root } = get();
    if (!root || root.id === id) return; // never delete root
    const current = root;
    set((s) => ({
      ...snapshot(s),
      future: [],
      root: removeNode(current, id),
      selectedId: s.selectedId === id ? null : s.selectedId,
      hoveredId: s.hoveredId === id ? null : s.hoveredId,
      editingId: s.editingId === id ? null : s.editingId,
      // Deleting the selected node leaves nothing selected → "node" scope is no
      // longer meaningful; fall back to page (mirrors setSelected(null)).
      chatScope: s.selectedId === id ? 'page' : s.chatScope,
      // Drop a deleted node from the mass-edit set.
      chatTargets: s.chatTargets.filter((t) => t !== id),
    }));
  },

  undo: () => {
    const { past, root, future } = get();
    if (past.length === 0 || !root) return;
    const prev = past[past.length - 1];
    set({
      root: prev,
      past: past.slice(0, -1),
      future: [...future, root],
      editingId: null,
    });
  },

  redo: () => {
    const { past, root, future } = get();
    if (future.length === 0 || !root) return;
    const next = future[future.length - 1];
    set({
      root: next,
      future: future.slice(0, -1),
      past: [...past, root],
      editingId: null,
    });
  },

  reset: () =>
    set({
      view: 'landing',
      prompt: '',
      root: null,
      template: null,
      fallback: false,
      selectedId: null,
      hoveredId: null,
      editingId: null,
      past: [],
      future: [],
      editorMode: 'edit',
      chatDraft: '',
      chatScope: 'page',
      chatMessages: [],
      chatBusy: false,
      chatTargets: [],
    }),
}));
