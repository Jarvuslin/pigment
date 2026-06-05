import { useState } from 'react';
import { useStore } from '../store/store';
import { InspectorCanvas } from './InspectorCanvas';
import { LayersPanel } from './LayersPanel';
import { RightSidebar } from './RightSidebar';
import { EditorToolbar } from './EditorToolbar';
import { ExportModal } from './ExportModal';

export function Workspace() {
  const root = useStore((s) => s.root);
  const template = useStore((s) => s.template);
  const reset = useStore((s) => s.reset);
  const setSelected = useStore((s) => s.setSelected);
  const undo = useStore((s) => s.undo);
  const redo = useStore((s) => s.redo);
  const canUndo = useStore((s) => s.past.length > 0);
  const canRedo = useStore((s) => s.future.length > 0);
  const fallback = useStore((s) => s.fallback);
  const prompt = useStore((s) => s.prompt);
  const dismissFallback = useStore((s) => s.dismissFallback);
  const [showExport, setShowExport] = useState(false);

  return (
    <div className="h-full w-full flex flex-col bg-canvas text-ink">
      <header className="flex items-center justify-between h-14 px-5 border-b border-hairline bg-canvas">
        <div className="flex items-center gap-3 min-w-0">
          <div className="flex items-center gap-2">
            <div className="size-2 rounded-full bg-ink" />
            <span className="text-[15px] font-normal tracking-display-tight text-ink">
              Pigment
            </span>
          </div>
          {template && (
            <>
              <span className="text-body-mid select-none">/</span>
              <span className="text-sm text-body-mid truncate">
                {template.name}
              </span>
            </>
          )}
        </div>

        <div className="flex items-center gap-2">
          <div className="flex items-center rounded-pill border border-white/20 overflow-hidden">
            <button
              onClick={undo}
              disabled={!canUndo}
              title="Undo (Ctrl+Z)"
              className="cursor-pointer text-xs px-3 py-1.5 text-body hover:text-ink hover:bg-white/5 disabled:text-body-mid disabled:cursor-not-allowed disabled:hover:bg-transparent transition-colors"
            >
              ↶ Undo
            </button>
            <div className="w-px h-5 bg-white/15" />
            <button
              onClick={redo}
              disabled={!canRedo}
              title="Redo (Ctrl+Shift+Z)"
              className="cursor-pointer text-xs px-3 py-1.5 text-body hover:text-ink hover:bg-white/5 disabled:text-body-mid disabled:cursor-not-allowed disabled:hover:bg-transparent transition-colors"
            >
              ↷ Redo
            </button>
          </div>

          <button
            onClick={() => setShowExport(true)}
            disabled={!root}
            className="cursor-pointer text-xs px-4 py-1.5 rounded-pill bg-ink text-canvas hover:bg-body disabled:bg-transparent disabled:text-body-mid disabled:border disabled:border-hairline disabled:cursor-not-allowed transition-colors"
          >
            Export
          </button>
          <button
            onClick={reset}
            className="cursor-pointer text-xs px-4 py-1.5 rounded-pill border border-white/20 text-body hover:border-white/50 hover:text-ink transition-colors"
          >
            New prompt
          </button>
        </div>
      </header>

      {fallback && (
        <div className="flex items-center justify-between gap-3 px-5 py-2 bg-white/5 border-b border-hairline text-xs text-body">
          <span>
            We didn't recognize "<span className="text-ink">{prompt}</span>" —
            showing a default layout. Try editing it, or start a new prompt.
          </span>
          <button
            onClick={dismissFallback}
            className="cursor-pointer text-ink hover:text-body transition-colors"
          >
            Dismiss
          </button>
        </div>
      )}

      {showExport && <ExportModal onClose={() => setShowExport(false)} />}

      <div className="flex-1 flex min-h-0">
        <LayersPanel />

        {/* relative column so the floating editor toolbar can overlay the canvas */}
        <div className="relative flex-1 flex min-h-0">
          <main
            className="flex-1 overflow-auto canvas-surface scrollbar-thin"
            onClick={(e) => {
              if (e.target === e.currentTarget) setSelected(null);
            }}
          >
            <div className="min-h-full w-full flex items-start justify-center px-10 py-10">
              {/* text-neutral-900 resets the inherited text color: the app's dark
                  chrome sets `body { color:#fff }`, which otherwise cascades into
                  this light artboard and makes any generated text node WITHOUT an
                  explicit color token render white-on-white (invisible). */}
              {/* No overflow-hidden here: selection labels/handles sit just
                  outside node bounds and must not be clipped at the artboard
                  edge. Content rounding is handled inside InspectorCanvas. */}
              <div className="w-full max-w-5xl bg-white text-neutral-900 rounded-lg border border-black/10 shadow-[0_8px_40px_-12px_rgba(0,0,0,0.8)]">
                {root ? (
                  <InspectorCanvas root={root} />
                ) : (
                  <div className="p-16 text-body-mid text-center">
                    No mockup.
                  </div>
                )}
              </div>
            </div>
          </main>

          {root && <EditorToolbar />}
        </div>

        <RightSidebar />
      </div>
    </div>
  );
}
