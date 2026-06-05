// Color token metadata — PREVIEW / MAPPING ONLY.
//
// Node styles always store the semantic token name (e.g. "blue-500"), never a
// hex. These hex values mirror the Tailwind classes in styleToClass.ts so the
// Inspector can render real swatches and map a user-picked color to the nearest
// approved token. The renderer stays fully token-locked.

// --- Shared palette hexes (Tailwind v3) -------------------------------------
const NEUTRAL_HEX: Record<string, string> = {
  'neutral-50': '#fafafa',
  'neutral-100': '#f5f5f5',
  'neutral-200': '#e5e5e5',
  'neutral-300': '#d4d4d4',
  'neutral-400': '#a3a3a3',
  'neutral-500': '#737373',
  'neutral-600': '#525252',
  'neutral-700': '#404040',
  'neutral-800': '#262626',
  'neutral-900': '#171717',
  'neutral-950': '#0a0a0a',
};

const ACCENT_HEX: Record<string, string> = {
  'red-400': '#f87171', 'red-500': '#ef4444',
  'orange-400': '#fb923c', 'orange-500': '#f97316',
  'amber-400': '#fbbf24', 'amber-500': '#f59e0b',
  'yellow-400': '#facc15', 'yellow-500': '#eab308',
  'lime-400': '#a3e635', 'lime-500': '#84cc16',
  'green-400': '#4ade80', 'green-500': '#22c55e',
  'emerald-400': '#34d399', 'emerald-500': '#10b981',
  'teal-400': '#2dd4bf', 'teal-500': '#14b8a6',
  'cyan-400': '#22d3ee', 'cyan-500': '#06b6d4',
  'sky-400': '#38bdf8', 'sky-500': '#0ea5e9',
  'blue-400': '#60a5fa', 'blue-500': '#3b82f6',
  'indigo-400': '#818cf8', 'indigo-500': '#6366f1',
  'violet-400': '#a78bfa', 'violet-500': '#8b5cf6',
  'purple-400': '#c084fc', 'purple-500': '#a855f7',
  'fuchsia-400': '#e879f9', 'fuchsia-500': '#d946ef',
  'pink-400': '#f472b6', 'pink-500': '#ec4899',
  'rose-400': '#fb7185', 'rose-500': '#f43f5e',
};

const PALETTE_HEX = { ...NEUTRAL_HEX, ...ACCENT_HEX };
const NEUTRAL_KEYS = Object.keys(NEUTRAL_HEX);
const ACCENT_KEYS = Object.keys(ACCENT_HEX);

// --- Per-field token → hex (brand tokens + expanded palette) ----------------
export const TEXT_TOKEN_COLORS: Record<string, string> = {
  default: '#171717',
  muted: '#737373',
  subtle: '#525252',
  white: '#ffffff',
  accent: '#E6A0D7',
  inverse: '#fafafa',
  ...PALETTE_HEX,
};

export const BG_TOKEN_COLORS: Record<string, string> = {
  white: '#ffffff',
  neutral: '#fafafa',
  accent: '#E6A0D7',
  'accent-soft': '#ffb1ee',
  transparent: 'transparent',
  ...PALETTE_HEX,
};

export const BORDER_TOKEN_COLORS: Record<string, string> = {
  none: 'transparent',
  default: '#e5e5e5', // border-neutral-200
  strong: '#d4d4d4', // border-neutral-300
  ...PALETTE_HEX,
};

// --- Grouped layout for the Inspector swatch grid ---------------------------
export type ColorGroup = { label: string; tokens: string[] };

export const TEXT_GROUPS: ColorGroup[] = [
  { label: 'Brand', tokens: ['default', 'muted', 'subtle', 'white', 'accent', 'inverse'] },
  { label: 'Neutral', tokens: NEUTRAL_KEYS },
  { label: 'Colors', tokens: ACCENT_KEYS },
];

export const BG_GROUPS: ColorGroup[] = [
  { label: 'Brand', tokens: ['white', 'accent', 'accent-soft', 'transparent'] },
  { label: 'Neutral', tokens: NEUTRAL_KEYS },
  { label: 'Colors', tokens: ACCENT_KEYS },
];

export const BORDER_GROUPS: ColorGroup[] = [
  { label: 'Brand', tokens: ['none', 'default', 'strong'] },
  { label: 'Neutral', tokens: NEUTRAL_KEYS },
  { label: 'Colors', tokens: ACCENT_KEYS },
];

function hexToRgb(hex: string): [number, number, number] | null {
  const m = hex.trim().replace('#', '');
  const s = m.length === 3 ? m.split('').map((c) => c + c).join('') : m;
  if (!/^[0-9a-fA-F]{6}$/.test(s)) return null;
  return [
    parseInt(s.slice(0, 2), 16),
    parseInt(s.slice(2, 4), 16),
    parseInt(s.slice(4, 6), 16),
  ];
}

// Nearest approved token by RGB euclidean distance (good enough for MVP).
// Skips non-color tokens (e.g. 'transparent'). Returns the token key or null.
export function nearestColorToken(
  hex: string,
  map: Record<string, string>
): string | null {
  const target = hexToRgb(hex);
  if (!target) return null;
  let best: string | null = null;
  let bestDist = Infinity;
  for (const [token, color] of Object.entries(map)) {
    const rgb = hexToRgb(color);
    if (!rgb) continue; // transparent / non-hex
    const dist =
      (rgb[0] - target[0]) ** 2 +
      (rgb[1] - target[1]) ** 2 +
      (rgb[2] - target[2]) ** 2;
    if (dist < bestDist) {
      bestDist = dist;
      best = token;
    }
  }
  return best;
}
