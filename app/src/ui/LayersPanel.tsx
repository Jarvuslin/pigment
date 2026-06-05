import { useState } from 'react';
import { useStore } from '../store/store';
import type { Node } from '../model/node';

const TYPE_LABEL: Record<Node['type'], string> = {
  container: 'Container',
  heading: 'Heading',
  text: 'Text',
  button: 'Button',
  image: 'Image',
  input: 'Input',
};

const TYPE_GLYPH: Record<Node['type'], string> = {
  container: '▢',
  heading: 'H',
  text: 'T',
  button: '⏵',
  image: '◰',
  input: '▭',
};

function Chevron({ open }: { open: boolean }) {
  return (
    <svg
      width="10"
      height="10"
      viewBox="0 0 10 10"
      className={
        'shrink-0 text-neutral-500 transition-transform ' +
        (open ? 'rotate-90' : '')
      }
    >
      <path
        d="M3.5 2L6.5 5L3.5 8"
        fill="none"
        stroke="currentColor"
        strokeWidth="1.4"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
    </svg>
  );
}

function Row({
  node,
  depth,
  isRoot,
  expanded,
  setExpanded,
}: {
  node: Node;
  depth: number;
  isRoot: boolean;
  expanded: Record<string, boolean>;
  setExpanded: (id: string, v: boolean) => void;
}) {
  const selectedId = useStore((s) => s.selectedId);
  const hoveredId = useStore((s) => s.hoveredId);
  const setSelected = useStore((s) => s.setSelected);
  const setHovered = useStore((s) => s.setHovered);
  const toggleNodeHidden = useStore((s) => s.toggleNodeHidden);
  const deleteNode = useStore((s) => s.deleteNode);

  const isSelected = selectedId === node.id;
  const isHovered = hoveredId === node.id;
  const hasChildren = !!(node.children && node.children.length > 0);
  const isOpen = expanded[node.id] !== false; // default open
  const label =
    node.props.text?.slice(0, 28) ||
    node.props.placeholder?.slice(0, 28) ||
    TYPE_LABEL[node.type];

  return (
    <div className="relative">
      <div
        className={[
          'group relative flex items-center mx-2 pr-1.5 text-xs rounded-md transition-colors',
          isSelected
            ? 'bg-white/[0.08] text-ink'
            : isHovered
            ? 'bg-white/[0.06] text-ink'
            : 'text-body-mid hover:bg-white/5',
        ].join(' ')}
        onMouseEnter={() => setHovered(node.id)}
        onMouseLeave={() => setHovered(null)}
      >
        {/* indentation guides (vertical lines per depth) */}
        {depth > 0 && (
          <div
            className="absolute top-0 bottom-0 pointer-events-none"
            style={{ left: 8, width: depth * 12 }}
          >
            {Array.from({ length: depth }).map((_, i) => (
              <span
                key={i}
                className="absolute top-0 bottom-0 border-l border-white/10"
                style={{ left: i * 12 + 6 }}
              />
            ))}
          </div>
        )}

        <button
          type="button"
          onClick={() => setSelected(node.id)}
          className="flex-1 min-w-0 text-left flex items-center gap-1.5 py-1.5 relative"
          style={{ paddingLeft: 6 + depth * 12 }}
        >
          {hasChildren ? (
            <span
              role="button"
              onClick={(e) => {
                e.stopPropagation();
                setExpanded(node.id, !isOpen);
              }}
              className="inline-flex items-center justify-center w-3.5 h-3.5 rounded hover:bg-white/10 transition"
            >
              <Chevron open={isOpen} />
            </span>
          ) : (
            <span className="inline-block w-3.5" />
          )}
          <span
            className={[
              'w-3 inline-block text-center text-[11px]',
              isSelected
                ? 'text-ink'
                : node.hidden
                ? 'text-body-mid/60'
                : 'text-body-mid',
            ].join(' ')}
          >
            {TYPE_GLYPH[node.type]}
          </span>
          <span
            className={[
              'truncate',
              node.hidden ? 'line-through text-neutral-600' : '',
            ].join(' ')}
          >
            {label}
          </span>
        </button>
        <div className="flex items-center opacity-0 group-hover:opacity-100 transition-opacity">
          <button
            type="button"
            onClick={(e) => {
              e.stopPropagation();
              toggleNodeHidden(node.id);
            }}
            title={node.hidden ? 'Show' : 'Hide'}
            className="size-6 inline-flex items-center justify-center text-neutral-500 hover:text-neutral-100 rounded transition-colors"
          >
            {node.hidden ? (
              <svg width="12" height="12" viewBox="0 0 16 16" fill="none">
                <path
                  d="M2 8c1.5-2.4 3.7-3.8 6-3.8s4.5 1.4 6 3.8c-1.5 2.4-3.7 3.8-6 3.8S3.5 10.4 2 8z"
                  stroke="currentColor"
                  strokeWidth="1.2"
                />
                <path d="M3 3l10 10" stroke="currentColor" strokeWidth="1.2" />
              </svg>
            ) : (
              <svg width="12" height="12" viewBox="0 0 16 16" fill="none">
                <path
                  d="M2 8c1.5-2.4 3.7-3.8 6-3.8s4.5 1.4 6 3.8c-1.5 2.4-3.7 3.8-6 3.8S3.5 10.4 2 8z"
                  stroke="currentColor"
                  strokeWidth="1.2"
                />
                <circle cx="8" cy="8" r="2" fill="currentColor" />
              </svg>
            )}
          </button>
          {!isRoot && (
            <button
              type="button"
              onClick={(e) => {
                e.stopPropagation();
                deleteNode(node.id);
              }}
              title="Delete"
              className="size-6 inline-flex items-center justify-center text-neutral-500 hover:text-red-400 rounded transition-colors"
            >
              <svg width="12" height="12" viewBox="0 0 16 16" fill="none">
                <path
                  d="M4 4l8 8M12 4l-8 8"
                  stroke="currentColor"
                  strokeWidth="1.4"
                  strokeLinecap="round"
                />
              </svg>
            </button>
          )}
        </div>
      </div>
      {hasChildren && isOpen && (
        <div>
          {node.children!.map((c) => (
            <Row
              key={c.id}
              node={c}
              depth={depth + 1}
              isRoot={false}
              expanded={expanded}
              setExpanded={setExpanded}
            />
          ))}
        </div>
      )}
    </div>
  );
}

export function LayersPanel() {
  const root = useStore((s) => s.root);
  const [expanded, setExpandedMap] = useState<Record<string, boolean>>({});
  const setExpanded = (id: string, v: boolean) =>
    setExpandedMap((m) => ({ ...m, [id]: v }));

  return (
    <aside className="w-[260px] shrink-0 border-r border-hairline bg-panel flex flex-col">
      <div className="flex items-center justify-between h-10 px-4 border-b border-hairline sticky top-0 bg-panel z-10">
        <div className="eyebrow">Layers</div>
        <button
          onClick={() => setExpandedMap({})}
          title="Expand all"
          className="cursor-pointer font-mono text-[10px] uppercase tracking-wider text-body-mid hover:text-ink transition-colors"
        >
          expand
        </button>
      </div>
      <div className="flex-1 overflow-auto scrollbar-thin py-1.5">
        {root ? (
          <Row
            node={root}
            depth={0}
            isRoot
            expanded={expanded}
            setExpanded={setExpanded}
          />
        ) : (
          <div className="px-4 text-xs text-body-mid">No mockup yet.</div>
        )}
      </div>
    </aside>
  );
}
