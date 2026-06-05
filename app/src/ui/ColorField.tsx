// Premium token-color control for the Inspector. Renders grouped swatches
// (Brand / Neutral / Colors) of the approved tokens plus a "More colors" picker
// (react-colorful) that maps a freely-picked hex to the NEAREST approved token.
// It only ever emits token names — never raw hex — so node.style stays
// token-locked.
import { useMemo, useState } from 'react';
import { HexColorPicker } from 'react-colorful';
import { Plus } from 'lucide-react';
import { nearestColorToken, type ColorGroup } from '../model/colorTokens';

const CHECKER: React.CSSProperties = {
  backgroundColor: '#1a1a1a',
  backgroundImage:
    'linear-gradient(45deg,#444 25%,transparent 25%,transparent 75%,#444 75%),linear-gradient(45deg,#444 25%,transparent 25%,transparent 75%,#444 75%)',
  backgroundSize: '8px 8px',
  backgroundPosition: '0 0, 4px 4px',
};

function Swatch({
  color,
  selected,
  title,
  onClick,
}: {
  color: string;
  selected: boolean;
  title: string;
  onClick: () => void;
}) {
  const transparent = color === 'transparent';
  return (
    <button
      type="button"
      title={title}
      aria-label={title}
      onClick={onClick}
      className={[
        'size-4 rounded transition-shadow',
        selected
          ? 'ring-2 ring-accent ring-offset-1 ring-offset-panel'
          : 'ring-1 ring-inset ring-black/30 hover:ring-white/50',
      ].join(' ')}
      style={transparent ? CHECKER : { backgroundColor: color }}
    />
  );
}

export function ColorField({
  label,
  value,
  groups,
  colorMap,
  onChange,
}: {
  label: string;
  value: string | undefined;
  groups: ColorGroup[];
  colorMap: Record<string, string>;
  onChange: (token: string | undefined) => void;
}) {
  const [open, setOpen] = useState(false);
  const [hex, setHex] = useState<string>(() => {
    const c = value ? colorMap[value] : undefined;
    return c && c !== 'transparent' ? c : '#E6A0D7';
  });

  const nearest = useMemo(() => nearestColorToken(hex, colorMap), [hex, colorMap]);
  const nearestHex = nearest ? colorMap[nearest] : undefined;

  return (
    <div className="py-1.5 flex flex-col gap-1.5 min-w-0">
      <div className="flex items-center justify-between gap-2">
        <span className="text-[11px] text-neutral-500">{label}</span>
        <div className="flex items-center gap-1.5">
          <span className="font-mono text-[10px] text-body-mid">
            {value ?? '—'}
          </span>
          {value && (
            <button
              type="button"
              title="Clear"
              onClick={() => onChange(undefined)}
              className="text-[10px] leading-none text-body-mid hover:text-ink cursor-pointer"
            >
              ✕
            </button>
          )}
          <button
            type="button"
            title="More colors"
            aria-label="More colors"
            onClick={() => setOpen((o) => !o)}
            className={[
              'size-4 rounded border flex items-center justify-center cursor-pointer transition-colors',
              open
                ? 'border-accent text-accent'
                : 'border-dashed border-white/30 text-body-mid hover:text-ink hover:border-white/50',
            ].join(' ')}
          >
            <Plus size={10} />
          </button>
        </div>
      </div>

      {groups.map((g) => (
        <div key={g.label} className="flex flex-col gap-1">
          <span className="text-[9px] uppercase tracking-[0.1em] text-body-mid/60">
            {g.label}
          </span>
          <div className="flex flex-wrap gap-1">
            {g.tokens.map((t) => (
              <Swatch
                key={t}
                color={colorMap[t] ?? '#000000'}
                title={t}
                selected={value === t}
                onClick={() => onChange(t)}
              />
            ))}
          </div>
        </div>
      ))}

      {open && (
        <div className="rounded-md border border-hairline bg-elevated p-2 flex flex-col gap-2">
          <HexColorPicker
            color={hex}
            onChange={setHex}
            style={{ width: '100%', height: 120 }}
          />
          <div className="flex items-center justify-between gap-2 text-[11px]">
            <span className="inline-flex items-center gap-1.5 min-w-0">
              <span
                className="size-3.5 rounded border border-black/30 shrink-0"
                style={{ backgroundColor: hex }}
              />
              <span className="font-mono text-body truncate">{hex}</span>
            </span>
            <span className="inline-flex items-center gap-1.5 text-body-mid shrink-0">
              Closest:
              {nearestHex && (
                <span
                  className="size-3 rounded-[3px] border border-black/30"
                  style={
                    nearestHex === 'transparent'
                      ? CHECKER
                      : { backgroundColor: nearestHex }
                  }
                />
              )}
              <span className="text-ink">{nearest ?? '—'}</span>
            </span>
          </div>
          <div className="flex justify-end gap-1.5">
            <button
              type="button"
              onClick={() => setOpen(false)}
              className="h-6 px-2 rounded text-[11px] text-body-mid hover:text-ink hover:bg-white/10 cursor-pointer transition-colors"
            >
              Cancel
            </button>
            <button
              type="button"
              disabled={!nearest}
              onClick={() => {
                if (nearest) {
                  onChange(nearest); // apply the TOKEN, never the raw hex
                  setOpen(false);
                }
              }}
              className="h-6 px-2.5 rounded text-[11px] font-medium bg-accent text-neutral-900 hover:bg-accent-soft disabled:opacity-40 disabled:cursor-not-allowed cursor-pointer transition-colors"
            >
              Apply token
            </button>
          </div>
        </div>
      )}
    </div>
  );
}
