// Floating editor toolbar, bottom-center over the canvas. Two modes:
//   - Cursor (default) → Visual Editor: select/inspect nodes (right sidebar = Inspector)
//   - Chat            → AI Edit panel (right sidebar = EditPanel)
import { MousePointer2, MessageSquare } from 'lucide-react';
import { useStore } from '../store/store';
import type { EditorMode } from '../store/store';

function ToolButton({
  label,
  active,
  onClick,
  children,
}: {
  label: string;
  active?: boolean;
  onClick?: () => void;
  children: React.ReactNode;
}) {
  return (
    <button
      type="button"
      title={label}
      aria-label={label}
      aria-pressed={active}
      onClick={onClick}
      className={[
        'inline-flex items-center justify-center size-9 rounded-xl transition-colors cursor-pointer',
        active
          ? 'bg-accent text-neutral-900'
          : 'text-body-mid hover:text-ink hover:bg-white/10',
      ].join(' ')}
    >
      {children}
    </button>
  );
}

export function EditorToolbar() {
  const mode = useStore((s) => s.editorMode);
  const setMode = useStore((s) => s.setEditorMode);
  const select = (m: EditorMode) => () => setMode(m);

  return (
    <div className="pointer-events-none absolute bottom-6 left-1/2 -translate-x-1/2 z-40">
      <div className="pointer-events-auto flex items-center gap-1 rounded-2xl border border-white/10 bg-elevated/80 backdrop-blur-md px-1.5 py-1.5 shadow-[0_10px_40px_-10px_rgba(0,0,0,0.7)]">
        <ToolButton
          label="Cursor — select & inspect"
          active={mode === 'visual'}
          onClick={select('visual')}
        >
          <MousePointer2 size={17} strokeWidth={2} />
        </ToolButton>

        <ToolButton
          label="Chat — AI edit"
          active={mode === 'edit'}
          onClick={select('edit')}
        >
          <MessageSquare size={17} strokeWidth={2} />
        </ToolButton>
      </div>
    </div>
  );
}
