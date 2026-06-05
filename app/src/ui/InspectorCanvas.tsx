import { useCallback, useEffect, useLayoutEffect, useRef, useState } from 'react';
import { useStore } from '../store/store';
import { NodeRenderer } from '../renderer/NodeRenderer';
import type { Node, NodeStyle } from '../model/node';

type Rect = { top: number; left: number; width: number; height: number };

function rectInContainer(el: Element, container: HTMLElement): Rect {
  const a = el.getBoundingClientRect();
  const b = container.getBoundingClientRect();
  return {
    top: a.top - b.top,
    left: a.left - b.left,
    width: a.width,
    height: a.height,
  };
}

// Token order: narrowest → widest. Drag east/south to increase.
const WIDTH_TOKENS = ['auto', 'sm', 'md', 'lg', 'third', 'half', 'full'];
const HEIGHT_TOKENS = ['auto', 'sm', 'md', 'lg', 'full', 'screen'];

type DragState = {
  axis: 'w' | 'h' | 'wh';
  startX: number;
  startY: number;
  startW: number;
  startH: number;
  startWidthIdx: number;
  startHeightIdx: number;
  nodeId: string;
};

function clampIdx(i: number, len: number) {
  return Math.max(0, Math.min(len - 1, i));
}

export function InspectorCanvas({ root }: { root: Node }) {
  const containerRef = useRef<HTMLDivElement>(null);
  const hoveredId = useStore((s) => s.hoveredId);
  const selectedId = useStore((s) => s.selectedId);
  const editingId = useStore((s) => s.editingId);
  const setHovered = useStore((s) => s.setHovered);
  const setSelected = useStore((s) => s.setSelected);
  const patchStyle = useStore((s) => s.patchStyle);
  const chatBusy = useStore((s) => s.chatBusy);
  const chatTargets = useStore((s) => s.chatTargets);
  const addChatTarget = useStore((s) => s.addChatTarget);
  const removeChatTarget = useStore((s) => s.removeChatTarget);
  const editorMode = useStore((s) => s.editorMode);
  const visual = editorMode === 'visual';
  const isTarget = selectedId ? chatTargets.includes(selectedId) : false;

  const [hoverRect, setHoverRect] = useState<Rect | null>(null);
  const [selectRect, setSelectRect] = useState<Rect | null>(null);
  const [hoverType, setHoverType] = useState<string | null>(null);
  const [selectType, setSelectType] = useState<string | null>(null);

  const drag = useRef<DragState | null>(null);
  const dragJustEnded = useRef(false);

  const recompute = useCallback(() => {
    const c = containerRef.current;
    if (!c) return;
    const lookup = (id: string | null) => {
      if (!id) return null;
      const el = c.querySelector(`[data-node-id="${id}"]`);
      if (!el) return null;
      return {
        rect: rectInContainer(el, c),
        type: el.getAttribute('data-node-type'),
      };
    };
    const h = lookup(hoveredId);
    setHoverRect(h?.rect ?? null);
    setHoverType(h?.type ?? null);
    const s = lookup(selectedId);
    setSelectRect(s?.rect ?? null);
    setSelectType(s?.type ?? null);
  }, [hoveredId, selectedId]);

  useLayoutEffect(recompute, [recompute, root]);

  useEffect(() => {
    const onResize = () => recompute();
    window.addEventListener('resize', onResize);
    return () => window.removeEventListener('resize', onResize);
  }, [recompute]);

  // Continuously sync overlay rect while editing or after edits cause layout shifts.
  useEffect(() => {
    if (!hoveredId && !selectedId) return;
    const id = window.setInterval(recompute, 120);
    return () => window.clearInterval(id);
  }, [hoveredId, selectedId, recompute]);

  const findId = (target: EventTarget | null): string | null => {
    let el = target as HTMLElement | null;
    while (el && el !== containerRef.current) {
      const id = el.getAttribute?.('data-node-id');
      if (id) return id;
      el = el.parentElement;
    }
    return null;
  };

  // ---- drag-to-resize -----------------------------------------------------

  const beginResize = (axis: DragState['axis']) => (e: React.MouseEvent) => {
    if (!selectedId || !selectRect) return;
    e.preventDefault();
    e.stopPropagation();
    const root = useStore.getState().root;
    if (!root) return;
    const find = (n: Node): Node | null => {
      if (n.id === selectedId) return n;
      for (const c of n.children ?? []) {
        const hit = find(c);
        if (hit) return hit;
      }
      return null;
    };
    const target = find(root);
    if (!target) return;
    drag.current = {
      axis,
      startX: e.clientX,
      startY: e.clientY,
      startW: selectRect.width,
      startH: selectRect.height,
      startWidthIdx:
        WIDTH_TOKENS.indexOf(String(target.style.width ?? 'auto')) === -1
          ? WIDTH_TOKENS.length - 1
          : WIDTH_TOKENS.indexOf(String(target.style.width ?? 'auto')),
      startHeightIdx:
        HEIGHT_TOKENS.indexOf(String(target.style.height ?? 'auto')) === -1
          ? HEIGHT_TOKENS.length - 1
          : HEIGHT_TOKENS.indexOf(String(target.style.height ?? 'auto')),
      nodeId: selectedId,
    };
  };

  useEffect(() => {
    const STEP = 60; // px per token step
    const onMove = (e: MouseEvent) => {
      const d = drag.current;
      if (!d) return;
      const dx = e.clientX - d.startX;
      const dy = e.clientY - d.startY;
      const patch: Partial<NodeStyle> = {};
      if (d.axis === 'w' || d.axis === 'wh') {
        const steps = Math.round(dx / STEP);
        const idx = clampIdx(d.startWidthIdx + steps, WIDTH_TOKENS.length);
        patch.width = WIDTH_TOKENS[idx];
      }
      if (d.axis === 'h' || d.axis === 'wh') {
        const steps = Math.round(dy / STEP);
        const idx = clampIdx(d.startHeightIdx + steps, HEIGHT_TOKENS.length);
        patch.height = HEIGHT_TOKENS[idx];
      }
      patchStyle(d.nodeId, patch);
    };
    const onUp = () => {
      if (drag.current) {
        dragJustEnded.current = true;
        // Click event follows mouseup; reset on next tick so the click is suppressed.
        window.setTimeout(() => {
          dragJustEnded.current = false;
        }, 0);
      }
      drag.current = null;
    };
    window.addEventListener('mousemove', onMove);
    window.addEventListener('mouseup', onUp);
    return () => {
      window.removeEventListener('mousemove', onMove);
      window.removeEventListener('mouseup', onUp);
    };
  }, [patchStyle]);

  // Hover highlight is visual-editor chrome: only in visual mode.
  const showHover =
    visual && hoverRect && hoveredId !== selectedId && !drag.current;

  return (
    <div
      ref={containerRef}
      className="relative"
      onMouseMove={(e) => {
        // No hover tracking in AI Edit mode — canvas is preview-focused.
        if (drag.current || chatBusy || !visual) return;
        const id = findId(e.target);
        if (id !== hoveredId) setHovered(id);
      }}
      onMouseLeave={() => setHovered(null)}
      onClick={(e) => {
        if (drag.current || dragJustEnded.current || chatBusy) return;
        const id = findId(e.target);
        if (id) {
          e.preventDefault();
          setSelected(id);
        } else {
          setSelected(null);
        }
      }}
    >
      {/* Content is clipped to rounded corners here (not on the artboard), so
          the selection overlays below — which extend past node bounds — are not
          clipped at the artboard edge. */}
      <div className="rounded-lg overflow-hidden">
        <NodeRenderer node={root} />
      </div>

      {/* lock the canvas while an AI edit is generating */}
      {chatBusy && (
        <div className="absolute inset-0 z-30 bg-white/40 backdrop-blur-[1px] cursor-wait" />
      )}

      {showHover && (
        <div
          className="pointer-events-none absolute z-10"
          style={{
            top: hoverRect.top,
            left: hoverRect.left,
            width: hoverRect.width,
            height: hoverRect.height,
          }}
        >
          <div className="absolute inset-0 ring-1 ring-accent/80 rounded-[2px]" />
          {hoverType && (
            <span className="absolute -top-[22px] left-0 inline-flex items-center bg-accent text-neutral-900 text-[10px] leading-none font-medium tracking-wide px-1.5 py-1 rounded-sm whitespace-nowrap shadow-sm">
              {hoverType}
            </span>
          )}
        </div>
      )}

      {selectRect && (
        <div
          className="pointer-events-none absolute z-20"
          style={{
            top: selectRect.top,
            left: selectRect.left,
            width: selectRect.width,
            height: selectRect.height,
          }}
        >
          {/* solid pink ring */}
          <div className="absolute inset-0 ring-2 ring-accent rounded-[2px]" />

          {/* type label */}
          {selectType && editingId !== selectedId && (
            <span className="absolute -top-[22px] left-0 inline-flex items-center bg-accent text-neutral-900 text-[10px] leading-none font-medium tracking-wide px-1.5 py-1 rounded-sm whitespace-nowrap shadow-sm">
              {selectType}
            </span>
          )}

          {/* Add-to-chat: pin any component for mass editing from the AI Edit panel. */}
          {selectedId && editingId !== selectedId && (
              <button
                type="button"
                onClick={(e) => {
                  e.stopPropagation();
                  if (isTarget) removeChatTarget(selectedId);
                  else addChatTarget(selectedId);
                }}
                title={
                  isTarget
                    ? 'Remove this component from the AI Edit set'
                    : 'Add this component to AI Edit for a mass edit'
                }
                className={[
                  'pointer-events-auto absolute -top-[22px] right-0 inline-flex items-center gap-1',
                  'text-[10px] leading-none font-medium tracking-wide px-1.5 py-1 rounded-sm',
                  'whitespace-nowrap shadow-sm cursor-pointer transition-colors',
                  isTarget
                    ? 'bg-neutral-900 text-white hover:bg-neutral-800'
                    : 'bg-accent text-neutral-900 hover:bg-accent/90',
                ].join(' ')}
              >
                {isTarget ? '✓ In chat' : '+ Add to chat'}
              </button>
            )}

          {/* dimension chip (visual-editor chrome) */}
          {visual && editingId !== selectedId && (
            <span className="absolute left-1/2 -translate-x-1/2 top-full mt-1.5 inline-flex items-center bg-accent text-neutral-900 text-[10px] leading-none font-mono px-1.5 py-1 rounded-sm whitespace-nowrap shadow-sm pointer-events-none">
              {Math.round(selectRect.width)} × {Math.round(selectRect.height)}
            </span>
          )}

          {/* handles — pointer-events: auto so they catch mousedown */}
          {visual && editingId !== selectedId && (
            <>
              {/* corners */}
              <Handle position="nw" cursor="nwse-resize" onDown={beginResize('wh')} disabled />
              <Handle position="ne" cursor="nesw-resize" onDown={beginResize('w')} disabled />
              <Handle position="sw" cursor="nesw-resize" onDown={beginResize('h')} disabled />
              <Handle position="se" cursor="nwse-resize" onDown={beginResize('wh')} />
              {/* edges */}
              <Handle position="n" cursor="ns-resize" onDown={beginResize('h')} disabled />
              <Handle position="s" cursor="ns-resize" onDown={beginResize('h')} />
              <Handle position="w" cursor="ew-resize" onDown={beginResize('w')} disabled />
              <Handle position="e" cursor="ew-resize" onDown={beginResize('w')} />
            </>
          )}
        </div>
      )}
    </div>
  );
}

function Handle({
  position,
  cursor,
  onDown,
  disabled,
}: {
  position: 'nw' | 'n' | 'ne' | 'e' | 'se' | 's' | 'sw' | 'w';
  cursor: string;
  onDown: (e: React.MouseEvent) => void;
  disabled?: boolean;
}) {
  const isCorner = position.length === 2;
  const size = isCorner ? 8 : 6;
  const style: React.CSSProperties = {
    width: size,
    height: size,
    cursor: disabled ? 'default' : cursor,
    pointerEvents: disabled ? 'none' : 'auto',
    opacity: disabled ? 0.55 : 1,
  };
  const pos: Record<string, React.CSSProperties> = {
    nw: { top: -size / 2, left: -size / 2 },
    n: { top: -size / 2, left: `calc(50% - ${size / 2}px)` },
    ne: { top: -size / 2, right: -size / 2 },
    e: { top: `calc(50% - ${size / 2}px)`, right: -size / 2 },
    se: { bottom: -size / 2, right: -size / 2 },
    s: { bottom: -size / 2, left: `calc(50% - ${size / 2}px)` },
    sw: { bottom: -size / 2, left: -size / 2 },
    w: { top: `calc(50% - ${size / 2}px)`, left: -size / 2 },
  };
  return (
    <div
      onMouseDown={onDown}
      className={[
        'absolute bg-white border border-accent rounded-[2px] shadow-sm',
        isCorner ? '' : 'rounded-full',
      ].join(' ')}
      style={{ ...style, ...pos[position] }}
      title={disabled ? undefined : 'Drag to resize'}
    />
  );
}
