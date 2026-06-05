import { useState } from 'react';
import { motion } from 'framer-motion';
import {
  ArrowRight,
  Component,
  Image as ImageIcon,
  LayoutTemplate,
  Layers,
  Shapes,
  Smartphone,
  Sparkles,
  Wand2,
  X,
} from 'lucide-react';

// =============================================================================
// Generate Asset modal — premium dark surface, Pigment pink accents.
// Self-contained: owns its own selector/prompt state and calls back into the
// existing generation flow via `onGenerate`. No business logic lives here.
// =============================================================================

const PINK = '#E6A0D7'; // primary accent
const PINK_SOFT = '#ffb1ee'; // secondary accent

type AssetType = 'Image' | 'UI Section' | 'Component' | 'Icon / Logo';
type StyleOption = 'Match project' | 'Minimal' | 'Bold' | 'Editorial' | 'Glassy';
type OutputFormat = 'PNG' | 'SVG' | 'React' | 'HTML/CSS';

const ASSET_TYPES: AssetType[] = ['Image', 'UI Section', 'Component', 'Icon / Logo'];
const STYLES: StyleOption[] = ['Match project', 'Minimal', 'Bold', 'Editorial', 'Glassy'];
const FORMATS: OutputFormat[] = ['PNG', 'SVG', 'React', 'HTML/CSS'];

const QUICK_CARDS: Array<{
  label: string;
  hint: string;
  prompt: string;
  type: AssetType;
  Icon: typeof ImageIcon;
}> = [
  {
    label: 'Landing section',
    hint: 'Hero + CTA block',
    prompt: 'A polished landing hero section with a headline, supporting copy, and a primary CTA.',
    type: 'UI Section',
    Icon: LayoutTemplate,
  },
  {
    label: 'App icon',
    hint: 'Rounded square mark',
    prompt: 'A modern rounded-square app icon mark with a simple, bold central glyph.',
    type: 'Icon / Logo',
    Icon: Smartphone,
  },
  {
    label: 'Brand pattern',
    hint: 'Repeatable motif',
    prompt: 'A subtle repeatable brand background pattern built from layered geometric shapes.',
    type: 'Image',
    Icon: Shapes,
  },
  {
    label: 'Product mockup',
    hint: 'Dashboard scene',
    prompt: 'A product dashboard mockup with a sidebar, summary cards, and a data chart.',
    type: 'UI Section',
    Icon: Component,
  },
];

function Eyebrow({ children }: { children: React.ReactNode }) {
  return (
    <span className="text-[11px] font-semibold uppercase tracking-[0.14em] text-white/40">
      {children}
    </span>
  );
}

// A grouped segmented control — replaces loose "pill spam" with one cohesive
// track. The active segment is the only place pink appears in the controls.
function Segmented<T extends string>({
  options,
  value,
  onChange,
  ariaLabel,
}: {
  options: readonly T[];
  value: T;
  onChange: (next: T) => void;
  ariaLabel: string;
}) {
  return (
    <div
      role="radiogroup"
      aria-label={ariaLabel}
      className="flex flex-wrap gap-1 rounded-xl border border-white/[0.06] bg-black/25 p-1"
    >
      {options.map((option) => {
        const active = option === value;
        return (
          <button
            key={option}
            type="button"
            role="radio"
            aria-checked={active}
            onClick={() => onChange(option)}
            className={`rounded-lg px-3 py-1.5 text-[13px] font-medium transition-all duration-150 ${
              active
                ? 'bg-[#E6A0D7]/14 text-[#ffb1ee] ring-1 ring-inset ring-[#E6A0D7]/30'
                : 'text-white/55 hover:bg-white/[0.05] hover:text-white/90'
            }`}
          >
            {option}
          </button>
        );
      })}
    </div>
  );
}

export function GenerateAssetModal({
  initialPrompt = '',
  onClose,
  onGenerate,
}: {
  initialPrompt?: string;
  onClose: () => void;
  onGenerate: (prompt: string) => void;
}) {
  const [prompt, setPrompt] = useState(initialPrompt);
  const [assetType, setAssetType] = useState<AssetType>('Image');
  const [styleOption, setStyleOption] = useState<StyleOption>('Match project');
  const [format, setFormat] = useState<OutputFormat>('PNG');

  const canGenerate = prompt.trim().length > 0;

  const handleGenerate = () => {
    if (!canGenerate) return;
    const styleSuffix = styleOption === 'Match project' ? '' : `, ${styleOption.toLowerCase()} style`;
    // Compose a natural-language prompt from the selections, then hand off to
    // the app's existing generation flow.
    onGenerate(`${prompt.trim()} — ${assetType}${styleSuffix} (${format})`);
  };

  return (
    <motion.div
      className="fixed inset-0 z-50 flex items-center justify-center p-4 backdrop-blur-md"
      style={{
        backgroundColor: 'rgba(8,8,10,0.72)',
        backgroundImage:
          'radial-gradient(circle, rgba(255,255,255,0.05) 1px, transparent 1px)',
        backgroundSize: '18px 18px',
      }}
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      exit={{ opacity: 0 }}
      transition={{ duration: 0.2, ease: 'easeOut' }}
      onClick={onClose}
    >
      <motion.div
        role="dialog"
        aria-modal="true"
        aria-label="Generate asset"
        onClick={(e) => e.stopPropagation()}
        className="flex max-h-[88vh] w-full max-w-[900px] flex-col overflow-hidden rounded-[24px] border border-white/[0.08] bg-[#18181b] md:flex-row"
        style={{
          boxShadow:
            '0 40px 120px -28px rgba(0,0,0,0.9), 0 0 90px -50px rgba(230,160,215,0.35)',
        }}
        initial={{ opacity: 0, scale: 0.96, y: 8 }}
        animate={{ opacity: 1, scale: 1, y: 0 }}
        exit={{ opacity: 0, scale: 0.96, y: 8 }}
        transition={{ duration: 0.22, ease: [0.16, 1, 0.3, 1] }}
      >
        {/* ── Left: controls ─────────────────────────────────────────── */}
        {/* min-h-0 lets this column shrink to the modal's capped height so the
            inner area scrolls while the CTA footer stays pinned + always visible. */}
        <div className="flex min-h-0 min-w-0 flex-col md:flex-[1.5]">
          <div className="flex min-h-0 flex-1 flex-col gap-4 overflow-y-auto p-6 md:p-7">
          <header className="flex items-start justify-between gap-4">
            <div className="space-y-1">
              <h2 className="text-[20px] font-semibold leading-tight tracking-tight text-white">
                Generate asset
              </h2>
              <p className="text-sm leading-relaxed text-white/45">
                Create reusable visuals, UI sections, or components from a prompt.
              </p>
            </div>
            <button
              type="button"
              aria-label="Close"
              onClick={onClose}
              className="-mr-1 -mt-1 shrink-0 rounded-full p-2 text-white/40 transition-colors hover:bg-white/[0.06] hover:text-white"
            >
              <X className="size-4" />
            </button>
          </header>

          {/* Prompt */}
          <div className="relative">
            <textarea
              value={prompt}
              onChange={(e) => setPrompt(e.target.value)}
              rows={2}
              autoFocus
              placeholder="A glassy hero section with floating 3D shapes and a bold CTA…"
              onKeyDown={(e) => {
                if ((e.metaKey || e.ctrlKey) && e.key === 'Enter') {
                  e.preventDefault();
                  handleGenerate();
                }
              }}
              className="w-full resize-none rounded-2xl border border-white/[0.08] bg-[#0e0e11] px-4 py-3.5 text-[15px] leading-relaxed text-white outline-none transition-colors placeholder:text-white/30 focus:border-[#E6A0D7]/45"
            />
          </div>

          {/* Selectors */}
          <div className="space-y-3">
            <div className="space-y-2">
              <Eyebrow>Asset type</Eyebrow>
              <Segmented
                ariaLabel="Asset type"
                options={ASSET_TYPES}
                value={assetType}
                onChange={setAssetType}
              />
            </div>
            <div className="space-y-2">
              <Eyebrow>Style</Eyebrow>
              <Segmented
                ariaLabel="Style"
                options={STYLES}
                value={styleOption}
                onChange={setStyleOption}
              />
            </div>
            <div className="space-y-2">
              <Eyebrow>Output format</Eyebrow>
              <Segmented
                ariaLabel="Output format"
                options={FORMATS}
                value={format}
                onChange={setFormat}
              />
            </div>
          </div>

          {/* Quick generate */}
          <div className="space-y-2">
            <Eyebrow>Quick generate</Eyebrow>
            <div className="grid grid-cols-2 gap-2.5">
              {QUICK_CARDS.map(({ label, hint, prompt: cardPrompt, type, Icon }) => (
                <button
                  key={label}
                  type="button"
                  onClick={() => {
                    setPrompt(cardPrompt);
                    setAssetType(type);
                  }}
                  className="group flex items-center gap-3 rounded-xl border border-white/[0.07] bg-white/[0.02] px-3.5 py-3 text-left transition-all duration-150 hover:border-[#E6A0D7]/35 hover:bg-white/[0.04]"
                >
                  <span className="flex size-9 shrink-0 items-center justify-center rounded-lg bg-white/[0.04] text-white/55 transition-colors group-hover:bg-[#E6A0D7]/12 group-hover:text-[#ffb1ee]">
                    <Icon className="size-[18px]" />
                  </span>
                  <span className="min-w-0">
                    <span className="block truncate text-[13px] font-medium text-white/90">
                      {label}
                    </span>
                    <span className="block truncate text-[11px] text-white/40">{hint}</span>
                  </span>
                </button>
              ))}
            </div>
          </div>

          </div>

          {/* Pinned CTA footer — always visible regardless of scroll. */}
          <div className="flex shrink-0 items-center justify-end gap-2.5 border-t border-white/[0.06] px-6 py-3.5 md:px-7">
            <button
              type="button"
              onClick={onClose}
              className="rounded-xl px-4 py-2.5 text-sm font-medium text-white/55 transition-colors hover:bg-white/[0.05] hover:text-white"
            >
              Cancel
            </button>
            <button
              type="button"
              onClick={handleGenerate}
              disabled={!canGenerate}
              className="group inline-flex items-center gap-2 rounded-xl px-5 py-2.5 text-sm font-semibold text-[#1a1216] transition-all duration-150 enabled:hover:brightness-105 disabled:cursor-not-allowed disabled:opacity-40"
              style={{
                backgroundImage: `linear-gradient(135deg, ${PINK_SOFT}, ${PINK})`,
                boxShadow: canGenerate
                  ? '0 10px 30px -10px rgba(230,160,215,0.6)'
                  : 'none',
              }}
            >
              <Sparkles className="size-4" />
              Generate asset
            </button>
          </div>
        </div>

        {/* ── Right: preview panel ───────────────────────────────────── */}
        <aside className="hidden min-h-0 min-w-0 flex-col overflow-y-auto border-l border-white/[0.06] bg-[#141416] p-7 md:flex md:flex-1">
          <div className="flex items-center justify-between">
            <Eyebrow>Preview</Eyebrow>
            <span className="flex items-center gap-1.5 text-[11px] text-white/35">
              <span
                className="size-1.5 rounded-full"
                style={{ backgroundColor: PINK, boxShadow: `0 0 8px ${PINK}` }}
              />
              Idle
            </span>
          </div>

          {/* Layered asset-thumbnail skeleton */}
          <div className="relative mt-5 h-44">
            <div className="absolute left-3 right-1 top-4 h-36 rotate-[-4deg] rounded-2xl border border-white/[0.05] bg-white/[0.015]" />
            <div className="absolute left-2 right-2 top-2 h-36 rotate-[3deg] rounded-2xl border border-white/[0.06] bg-white/[0.02]" />
            <div
              className="absolute inset-x-0 top-0 h-36 overflow-hidden rounded-2xl border border-white/[0.08] bg-[#1c1c20] p-3.5"
              style={{ boxShadow: '0 14px 40px -18px rgba(0,0,0,0.8)' }}
            >
              <div
                className="h-14 w-full animate-pulse rounded-lg"
                style={{
                  backgroundImage:
                    'linear-gradient(120deg, rgba(230,160,215,0.18), rgba(255,177,238,0.06))',
                }}
              />
              <div className="mt-3 h-2.5 w-3/4 animate-pulse rounded-full bg-white/[0.08]" />
              <div className="mt-2 h-2.5 w-1/2 animate-pulse rounded-full bg-white/[0.06]" />
            </div>
          </div>

          {/* Generation steps */}
          <ul className="mt-6 space-y-3">
            {[
              { Icon: Layers, label: 'Compose layout' },
              { Icon: Wand2, label: 'Apply style' },
              { Icon: ImageIcon, label: 'Render asset' },
            ].map(({ Icon, label }) => (
              <li key={label} className="flex items-center gap-3 text-[13px] text-white/50">
                <span className="flex size-7 items-center justify-center rounded-lg border border-white/[0.06] bg-white/[0.02] text-white/40">
                  <Icon className="size-[15px]" />
                </span>
                {label}
              </li>
            ))}
          </ul>

          {/* Selection summary — keeps the panel reactive, not static */}
          <div className="mt-auto flex flex-wrap items-center gap-1.5 border-t border-white/[0.06] pt-4 text-[11px] text-white/45">
            <span className="rounded-md bg-white/[0.04] px-2 py-1 text-white/70">{assetType}</span>
            <ArrowRight className="size-3 text-white/25" />
            <span className="rounded-md bg-white/[0.04] px-2 py-1 text-white/70">{styleOption}</span>
            <ArrowRight className="size-3 text-white/25" />
            <span
              className="rounded-md px-2 py-1 font-medium"
              style={{ backgroundColor: 'rgba(230,160,215,0.12)', color: PINK_SOFT }}
            >
              {format}
            </span>
          </div>
        </aside>
      </motion.div>
    </motion.div>
  );
}
