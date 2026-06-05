import { useState } from 'react';
import { useStore } from '../store/store';
import { findNode, getAncestors } from '../model/tree';
import { STYLE_OPTIONS } from '../model/styleToClass';
import {
  TEXT_TOKEN_COLORS,
  BG_TOKEN_COLORS,
  BORDER_TOKEN_COLORS,
  TEXT_GROUPS,
  BG_GROUPS,
  BORDER_GROUPS,
} from '../model/colorTokens';
import { ColorField } from './ColorField';
import type { Node, NodeStyle } from '../model/node';

const TYPE_LABEL: Record<string, string> = {
  container: 'Container',
  heading: 'Heading',
  text: 'Text',
  button: 'Button',
  image: 'Image',
  input: 'Input',
};

function CollapsibleSection({
  title,
  defaultOpen = true,
  children,
}: {
  title: string;
  defaultOpen?: boolean;
  children: React.ReactNode;
}) {
  const [open, setOpen] = useState(defaultOpen);
  return (
    <div className="border-b border-hairline last:border-b-0">
      <button
        type="button"
        onClick={() => setOpen((o) => !o)}
        className="w-full flex items-center justify-between py-2.5 group cursor-pointer"
      >
        <span className="font-mono text-[11px] uppercase tracking-[0.12em] text-body-mid group-hover:text-ink transition-colors">
          {title}
        </span>
        <svg
          width="10"
          height="10"
          viewBox="0 0 10 10"
          className={
            'text-neutral-500 transition-transform ' +
            (open ? 'rotate-180' : '')
          }
        >
          <path
            d="M2 4l3 3 3-3"
            fill="none"
            stroke="currentColor"
            strokeWidth="1.4"
            strokeLinecap="round"
            strokeLinejoin="round"
          />
        </svg>
      </button>
      {open && <div className="pb-4 flex flex-col gap-2">{children}</div>}
    </div>
  );
}

function Row({
  label,
  children,
}: {
  label: string;
  children: React.ReactNode;
}) {
  return (
    <label className="grid grid-cols-[80px_minmax(0,1fr)] items-center gap-2.5 min-w-0">
      <span className="text-[11px] text-neutral-500">{label}</span>
      <div className="min-w-0">{children}</div>
    </label>
  );
}

const controlBase =
  'w-full min-w-0 text-xs border border-hairline rounded-md px-2.5 py-1.5 bg-white/5 text-ink ' +
  'hover:border-white/25 focus:border-white/50 outline-none transition-colors';

function Select({
  value,
  options,
  onChange,
}: {
  value: string | undefined;
  options: string[];
  onChange: (v: string | undefined) => void;
}) {
  return (
    <select
      value={value ?? ''}
      onChange={(e) =>
        onChange(e.target.value === '' ? undefined : e.target.value)
      }
      className={controlBase + ' pr-7 appearance-none bg-no-repeat cursor-pointer [&>option]:bg-elevated'}
      style={{
        backgroundImage:
          "url(\"data:image/svg+xml;utf8,<svg xmlns='http://www.w3.org/2000/svg' width='10' height='10' viewBox='0 0 10 10'><path d='M2 4l3 3 3-3' fill='none' stroke='%23a3a3a3' stroke-width='1.4' stroke-linecap='round' stroke-linejoin='round'/></svg>\")",
        backgroundPosition: 'right 8px center',
        backgroundSize: '10px 10px',
      }}
    >
      <option value="">—</option>
      {options.map((o) => (
        <option key={o} value={o}>
          {o}
        </option>
      ))}
    </select>
  );
}

function TextInput({
  value,
  onChange,
  placeholder,
}: {
  value: string;
  onChange: (v: string) => void;
  placeholder?: string;
}) {
  return (
    <input
      type="text"
      value={value}
      placeholder={placeholder}
      onChange={(e) => onChange(e.target.value)}
      className={controlBase + ' placeholder:text-neutral-600'}
    />
  );
}

function Segmented<T extends string>({
  value,
  options,
  onChange,
}: {
  value: T | undefined;
  options: { value: T; label: React.ReactNode; title?: string }[];
  onChange: (v: T | undefined) => void;
}) {
  return (
    <div className="inline-flex w-full rounded-md border border-hairline bg-white/5 p-0.5 gap-0.5">
      {options.map((o) => {
        const active = value === o.value;
        return (
          <button
            key={o.value}
            type="button"
            title={o.title}
            onClick={() => onChange(active ? undefined : o.value)}
            className={[
              'flex-1 inline-flex items-center justify-center h-6 rounded text-[11px] cursor-pointer transition-colors',
              active
                ? 'bg-ink text-canvas'
                : 'text-body-mid hover:text-ink hover:bg-white/10',
            ].join(' ')}
          >
            {o.label}
          </button>
        );
      })}
    </div>
  );
}

// SVG icons for segmented controls
const AlignLeft = (
  <svg width="12" height="12" viewBox="0 0 16 16" fill="none">
    <path d="M2 4h12M2 8h7M2 12h12" stroke="currentColor" strokeWidth="1.4" strokeLinecap="round" />
  </svg>
);
const AlignCenter = (
  <svg width="12" height="12" viewBox="0 0 16 16" fill="none">
    <path d="M2 4h12M5 8h6M2 12h12" stroke="currentColor" strokeWidth="1.4" strokeLinecap="round" />
  </svg>
);
const AlignRight = (
  <svg width="12" height="12" viewBox="0 0 16 16" fill="none">
    <path d="M2 4h12M7 8h7M2 12h12" stroke="currentColor" strokeWidth="1.4" strokeLinecap="round" />
  </svg>
);
const DirRow = (
  <svg width="12" height="12" viewBox="0 0 16 16" fill="none">
    <rect x="2" y="4" width="3.5" height="8" rx="1" fill="currentColor" opacity="0.8" />
    <rect x="6.25" y="4" width="3.5" height="8" rx="1" fill="currentColor" opacity="0.8" />
    <rect x="10.5" y="4" width="3.5" height="8" rx="1" fill="currentColor" opacity="0.8" />
  </svg>
);
const DirCol = (
  <svg width="12" height="12" viewBox="0 0 16 16" fill="none">
    <rect x="4" y="2" width="8" height="3.5" rx="1" fill="currentColor" opacity="0.8" />
    <rect x="4" y="6.25" width="8" height="3.5" rx="1" fill="currentColor" opacity="0.8" />
    <rect x="4" y="10.5" width="8" height="3.5" rx="1" fill="currentColor" opacity="0.8" />
  </svg>
);

const SIZE_KEYS: { key: keyof NodeStyle; label: string }[] = [
  { key: 'padding', label: 'Padding' },
  { key: 'margin', label: 'Margin' },
  { key: 'gap', label: 'Gap' },
  { key: 'width', label: 'Width' },
  { key: 'height', label: 'Height' },
];

// bg + color + border are rendered with the swatch/picker ColorField; the rest
// stay as token Selects (radius/shadow are sizes).
const APPEARANCE_KEYS: { key: keyof NodeStyle; label: string }[] = [
  { key: 'radius', label: 'Radius' },
  { key: 'shadow', label: 'Shadow' },
];

const TYPO_KEYS: { key: keyof NodeStyle; label: string }[] = [
  { key: 'fontSize', label: 'Font size' },
  { key: 'fontWeight', label: 'Weight' },
  // Empty ("—") option clears the token → font inherits the app default (Inter).
  { key: 'fontFamily', label: 'Font' },
];

// The inner panel body, rendered as the "Inspect" tab inside RightSidebar.
// The outer <aside> frame and tab header now live in RightSidebar.tsx.
export function InspectorPanel() {
  const root = useStore((s) => s.root);
  const selectedId = useStore((s) => s.selectedId);
  const commitText = useStore((s) => s.commitText);
  const commitPlaceholder = useStore((s) => s.commitPlaceholder);
  const patchStyle = useStore((s) => s.patchStyle);

  const selected: Node | null = findNode(root, selectedId);
  const ancestors = getAncestors(root, selectedId);

  return (
    <div className="flex-1 min-h-0 flex flex-col">
      {selected && (
        <div className="flex items-center justify-end h-8 px-4 border-b border-hairline shrink-0">
          <div className="text-[10px] font-mono text-body-mid">
            {selected.id}
          </div>
        </div>
      )}
      <div className="flex-1 overflow-auto scrollbar-thin px-4">
        {!selected ? (
          <div className="mt-10 px-1">
            <div className="text-sm font-normal text-ink mb-1.5">
              Nothing selected
            </div>
            <p className="text-xs text-body-mid leading-relaxed">
              Hover the canvas to highlight elements. Click one to edit its
              properties. Double-click any text to edit in place.
            </p>
          </div>
        ) : (
          <div>
            <div className="py-4 border-b border-hairline">
              <div className="eyebrow mb-1.5">Element</div>
              <div className="text-sm font-normal text-ink">
                {TYPE_LABEL[selected.type] ?? selected.type}
              </div>
              {ancestors.length > 0 && (
                <div className="mt-2 flex flex-wrap items-center gap-1 text-[11px] text-body-mid">
                  {ancestors.map((a) => (
                    <span key={a.id} className="flex items-center gap-1">
                      <span>{TYPE_LABEL[a.type] ?? a.type}</span>
                      <span className="text-body-mid/60">›</span>
                    </span>
                  ))}
                  <span className="text-body">
                    {TYPE_LABEL[selected.type] ?? selected.type}
                  </span>
                </div>
              )}
            </div>

            {(selected.type === 'text' ||
              selected.type === 'heading' ||
              selected.type === 'button') && (
              <CollapsibleSection title="Content">
                <Row label="Text">
                  <TextInput
                    value={selected.props.text ?? ''}
                    onChange={(v) => commitText(selected.id, v)}
                  />
                </Row>
              </CollapsibleSection>
            )}

            {selected.type === 'input' && (
              <CollapsibleSection title="Content">
                <Row label="Placeholder">
                  <TextInput
                    value={selected.props.placeholder ?? ''}
                    onChange={(v) => commitPlaceholder(selected.id, v)}
                  />
                </Row>
              </CollapsibleSection>
            )}

            <CollapsibleSection title="Layout">
              {selected.type === 'container' && (
                <Row label="Direction">
                  <Segmented
                    value={selected.style.layout}
                    options={[
                      { value: 'row', label: DirRow, title: 'Row' },
                      { value: 'col', label: DirCol, title: 'Column' },
                    ]}
                    onChange={(v) =>
                      patchStyle(selected.id, {
                        layout: v as NodeStyle['layout'],
                      })
                    }
                  />
                </Row>
              )}
              <Row label="Align">
                <Segmented
                  value={selected.style.align}
                  options={[
                    { value: 'left', label: AlignLeft, title: 'Left' },
                    { value: 'center', label: AlignCenter, title: 'Center' },
                    { value: 'right', label: AlignRight, title: 'Right' },
                  ]}
                  onChange={(v) =>
                    patchStyle(selected.id, {
                      align: v as NodeStyle['align'],
                    })
                  }
                />
              </Row>
            </CollapsibleSection>

            <CollapsibleSection title="Size">
              {SIZE_KEYS.map(({ key, label }) => (
                <Row label={label} key={key}>
                  <Select
                    value={selected.style[key] as string | undefined}
                    options={
                      STYLE_OPTIONS[key as keyof typeof STYLE_OPTIONS] ?? []
                    }
                    onChange={(v) =>
                      patchStyle(selected.id, {
                        [key]: v,
                      } as Partial<NodeStyle>)
                    }
                  />
                </Row>
              ))}
            </CollapsibleSection>

            <CollapsibleSection title="Appearance">
              <ColorField
                label="Background"
                value={selected.style.bg}
                groups={BG_GROUPS}
                colorMap={BG_TOKEN_COLORS}
                onChange={(v) => patchStyle(selected.id, { bg: v })}
              />
              <ColorField
                label="Text color"
                value={selected.style.color}
                groups={TEXT_GROUPS}
                colorMap={TEXT_TOKEN_COLORS}
                onChange={(v) => patchStyle(selected.id, { color: v })}
              />
              <ColorField
                label="Border"
                value={selected.style.border}
                groups={BORDER_GROUPS}
                colorMap={BORDER_TOKEN_COLORS}
                onChange={(v) => patchStyle(selected.id, { border: v })}
              />
              {APPEARANCE_KEYS.map(({ key, label }) => (
                <Row label={label} key={key}>
                  <Select
                    value={selected.style[key] as string | undefined}
                    options={
                      STYLE_OPTIONS[key as keyof typeof STYLE_OPTIONS] ?? []
                    }
                    onChange={(v) =>
                      patchStyle(selected.id, {
                        [key]: v,
                      } as Partial<NodeStyle>)
                    }
                  />
                </Row>
              ))}
            </CollapsibleSection>

            <CollapsibleSection title="Typography" defaultOpen={false}>
              {TYPO_KEYS.map(({ key, label }) => (
                <Row label={label} key={key}>
                  <Select
                    value={selected.style[key] as string | undefined}
                    options={
                      STYLE_OPTIONS[key as keyof typeof STYLE_OPTIONS] ?? []
                    }
                    onChange={(v) =>
                      patchStyle(selected.id, {
                        [key]: v,
                      } as Partial<NodeStyle>)
                    }
                  />
                </Row>
              ))}
            </CollapsibleSection>
          </div>
        )}
      </div>
    </div>
  );
}
