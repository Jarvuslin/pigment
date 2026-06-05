// AI Edit panel — the right sidebar in edit mode. Inspector-style, prompt-first,
// compact dark console (not a generic chat thread). Styled after Vercel's AI
// Elements (PromptInput + Suggestions) using Pigment's own tokens — no new deps.
//
// "Apply edit" runs the existing edit pipeline in the store (`sendChat` →
// `/api/edit`), scoped to Page / the selected node / a pinned set of components.
import { Sparkles, X, CornerDownLeft, History } from 'lucide-react';
import { useStore } from '../store/store';
import { findNode } from '../model/tree';

const SUGGESTIONS = [
  'Make premium',
  'More contrast',
  'Simplify',
  'Add CTA',
  'More playful',
  'Improve spacing',
];

const TYPE_LABEL: Record<string, string> = {
  container: 'Container',
  heading: 'Heading',
  text: 'Text',
  button: 'Button',
  image: 'Image',
  input: 'Input',
};

const labelFor = (root: ReturnType<typeof findNode>, id: string) => {
  const n = findNode(root, id);
  return n ? TYPE_LABEL[n.type] ?? n.type : 'Removed';
};

function SectionLabel({ children }: { children: React.ReactNode }) {
  return (
    <span className="font-mono text-[10px] uppercase tracking-[0.14em] text-body-mid">
      {children}
    </span>
  );
}

export function EditPanel() {
  const root = useStore((s) => s.root);
  const selectedId = useStore((s) => s.selectedId);
  const draft = useStore((s) => s.chatDraft);
  const scope = useStore((s) => s.chatScope);
  const busy = useStore((s) => s.chatBusy);
  const targets = useStore((s) => s.chatTargets);
  const messages = useStore((s) => s.chatMessages);
  const setDraft = useStore((s) => s.setChatDraft);
  const setScope = useStore((s) => s.setChatScope);
  const removeTarget = useStore((s) => s.removeChatTarget);
  const clearTargets = useStore((s) => s.clearChatTargets);
  const sendChat = useStore((s) => s.sendChat);

  const selected = findNode(root, selectedId);
  const selectedLabel = selected
    ? TYPE_LABEL[selected.type] ?? selected.type
    : null;

  const hasTargets = targets.length > 0;
  const pageActive = scope === 'page';
  const canApply = draft.trim().length > 0 && !busy;

  const apply = () => {
    if (!canApply) return;
    sendChat();
  };

  // Suggestion chips populate the composer, appending to any existing draft.
  const addChip = (c: string) =>
    setDraft(draft.trim() ? `${draft.trim()} ${c}` : c);

  // Most-recent assistant results, newest first.
  const recent = messages.filter((m) => m.role === 'assistant').slice(-6).reverse();

  return (
    <div className="flex-1 min-h-0 flex flex-col text-body">
      {/* Header */}
      <div className="shrink-0 flex items-center justify-between gap-2 h-10 px-3 border-b border-hairline">
        <div className="flex items-center gap-1.5 min-w-0">
          <Sparkles size={13} className="text-accent shrink-0" />
          <span className="text-xs font-medium text-ink">AI Edit</span>
          <span className="text-[11px] text-body-mid truncate">
            · Describe a change
          </span>
        </div>
        <button
          type="button"
          title="Clear instruction"
          disabled={!draft.trim()}
          onClick={() => setDraft('')}
          className="inline-flex items-center justify-center size-5 rounded text-body-mid hover:text-ink hover:bg-white/10 disabled:opacity-30 disabled:hover:bg-transparent disabled:cursor-not-allowed cursor-pointer transition-colors"
        >
          <X size={13} />
        </button>
      </div>

      {/* Body */}
      <div className="flex-1 overflow-auto scrollbar-thin">
        {/* Composer — AI Elements PromptInput: textarea + footer action in one box */}
        <div className="px-3 py-3 border-b border-hairline">
          <div className="rounded-md border border-hairline bg-canvas-soft focus-within:border-white/25 transition-colors">
            <textarea
              value={draft}
              rows={2}
              disabled={busy}
              onChange={(e) => setDraft(e.target.value)}
              onKeyDown={(e) => {
                if (e.key === 'Enter' && !e.shiftKey) {
                  e.preventDefault();
                  apply();
                }
              }}
              placeholder="Make the hero more premium…"
              className="w-full resize-none bg-transparent text-xs leading-relaxed text-ink placeholder:text-neutral-600 px-2.5 py-2 outline-none disabled:opacity-60"
            />
            <div className="flex items-center justify-between gap-2 px-2 py-1.5 border-t border-hairline">
              <span className="inline-flex items-center gap-1 text-[10px] text-body-mid">
                <CornerDownLeft size={11} />
                to apply
              </span>
              <button
                type="button"
                disabled={!canApply}
                onClick={apply}
                className="inline-flex items-center gap-1 h-6 px-2 rounded text-[11px] font-medium bg-accent text-neutral-900 hover:bg-accent-soft disabled:opacity-40 disabled:cursor-not-allowed cursor-pointer transition-colors"
              >
                <Sparkles size={11} />
                {busy ? 'Applying…' : 'Apply edit'}
              </button>
            </div>
          </div>
        </div>

        {/* Apply to — plain inspector context, no card */}
        <div className="px-3 py-3 border-b border-hairline flex flex-col gap-2">
          <div className="flex items-center justify-between gap-2">
            <SectionLabel>Apply to</SectionLabel>
            <div className="inline-flex rounded border border-hairline overflow-hidden">
              <button
                type="button"
                onClick={() => setScope('page')}
                className={[
                  'px-2 h-5 inline-flex items-center justify-center text-[11px] cursor-pointer transition-colors',
                  pageActive
                    ? 'bg-white/10 text-ink'
                    : 'text-body-mid hover:text-ink hover:bg-white/5',
                ].join(' ')}
              >
                Page
              </button>
              <button
                type="button"
                disabled={!hasTargets && !selectedId}
                onClick={() => setScope(hasTargets ? 'targets' : 'node')}
                title={
                  !hasTargets && !selectedId
                    ? 'Select a component on the canvas first'
                    : undefined
                }
                className={[
                  'px-2 h-5 inline-flex items-center justify-center text-[11px] border-l border-hairline transition-colors',
                  !pageActive
                    ? 'bg-white/10 text-ink'
                    : 'text-body-mid hover:text-ink hover:bg-white/5',
                  !hasTargets && !selectedId
                    ? 'opacity-40 cursor-not-allowed'
                    : 'cursor-pointer',
                ].join(' ')}
              >
                {hasTargets ? `${targets.length} selected` : 'Selection'}
              </button>
            </div>
          </div>

          {hasTargets ? (
            <div className="flex flex-col gap-1.5">
              <div className="flex items-center justify-between">
                <span className="text-[11px] text-body-mid">
                  {targets.length} pinned for mass edit
                </span>
                <button
                  type="button"
                  onClick={clearTargets}
                  className="text-[10px] text-body-mid hover:text-ink cursor-pointer transition-colors"
                >
                  Clear
                </button>
              </div>
              <div className="flex flex-wrap gap-1">
                {targets.map((id) => (
                  <span
                    key={id}
                    className="inline-flex items-center gap-1 text-[10px] px-1.5 py-0.5 rounded border border-hairline text-body"
                  >
                    {labelFor(root, id)}
                    <span className="font-mono text-body-mid">{id}</span>
                    <button
                      type="button"
                      title="Remove from mass edit"
                      onClick={() => removeTarget(id)}
                      className="text-body-mid hover:text-ink cursor-pointer"
                    >
                      <X size={10} />
                    </button>
                  </span>
                ))}
              </div>
            </div>
          ) : !pageActive && selectedLabel ? (
            <div className="flex items-center gap-1.5 text-[11px] text-body">
              <span className="text-ink">{selectedLabel}</span>
              {selected && (
                <span className="font-mono text-[10px] text-body-mid">
                  {selected.id}
                </span>
              )}
            </div>
          ) : null}

          <p className="text-[11px] text-body-mid leading-snug">
            {pageActive
              ? 'Restyle or restructure the full design.'
              : hasTargets
                ? 'Applies your instruction to each pinned component.'
                : 'Only edits the selected area.'}
          </p>
        </div>

        {/* Suggestions — compact command-style shortcuts */}
        <div className="px-3 py-3 border-b border-hairline flex flex-col gap-2">
          <SectionLabel>Suggestions</SectionLabel>
          <div className="flex flex-wrap gap-1">
            {SUGGESTIONS.map((s) => (
              <button
                key={s}
                type="button"
                disabled={busy}
                onClick={() => addChip(s)}
                className="inline-flex items-center text-[11px] px-1.5 py-0.5 rounded border border-hairline text-body-mid hover:text-ink hover:bg-white/5 disabled:opacity-40 disabled:cursor-not-allowed cursor-pointer transition-colors"
              >
                {s}
              </button>
            ))}
          </div>
        </div>

        {/* Recent edits */}
        <div className="px-3 py-3 flex flex-col gap-2">
          <SectionLabel>Recent edits</SectionLabel>
          {recent.length === 0 ? (
            <div className="flex items-center gap-2 text-[11px] text-body-mid">
              <History size={13} className="shrink-0 opacity-70" />
              <span>No edits yet — applied changes appear here.</span>
            </div>
          ) : (
            <div className="flex flex-col gap-1">
              {recent.map((m) => (
                <div
                  key={m.id}
                  className={[
                    'text-[11px] leading-snug',
                    m.error ? 'text-red-300' : 'text-body',
                  ].join(' ')}
                >
                  {m.text}
                </div>
              ))}
            </div>
          )}
        </div>
      </div>

      {/* Footer note */}
      <div className="shrink-0 px-3 py-2 border-t border-hairline">
        <p className="text-[10px] text-body-mid">
          AI edits use Pigment's design tokens.
        </p>
      </div>
    </div>
  );
}
