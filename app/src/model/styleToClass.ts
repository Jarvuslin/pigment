import type { NodeStyle, NodeType } from './node';

// Expanded Tailwind color palette. The literal class strings below are required:
// Tailwind's JIT scans source TEXT for class names (it does not evaluate JS), so
// each utility must appear verbatim here to be generated. Token name = the part
// after the first dash (e.g. "text-red-400" -> "red-400").
const PALETTE_TEXT = [
  'text-neutral-50', 'text-neutral-100', 'text-neutral-200', 'text-neutral-300', 'text-neutral-400', 'text-neutral-500', 'text-neutral-600', 'text-neutral-700', 'text-neutral-800', 'text-neutral-900', 'text-neutral-950',
  'text-red-400', 'text-red-500', 'text-orange-400', 'text-orange-500', 'text-amber-400', 'text-amber-500', 'text-yellow-400', 'text-yellow-500', 'text-lime-400', 'text-lime-500', 'text-green-400', 'text-green-500', 'text-emerald-400', 'text-emerald-500', 'text-teal-400', 'text-teal-500', 'text-cyan-400', 'text-cyan-500', 'text-sky-400', 'text-sky-500', 'text-blue-400', 'text-blue-500', 'text-indigo-400', 'text-indigo-500', 'text-violet-400', 'text-violet-500', 'text-purple-400', 'text-purple-500', 'text-fuchsia-400', 'text-fuchsia-500', 'text-pink-400', 'text-pink-500', 'text-rose-400', 'text-rose-500',
];
const PALETTE_BG = [
  'bg-neutral-50', 'bg-neutral-100', 'bg-neutral-200', 'bg-neutral-300', 'bg-neutral-400', 'bg-neutral-500', 'bg-neutral-600', 'bg-neutral-700', 'bg-neutral-800', 'bg-neutral-900', 'bg-neutral-950',
  'bg-red-400', 'bg-red-500', 'bg-orange-400', 'bg-orange-500', 'bg-amber-400', 'bg-amber-500', 'bg-yellow-400', 'bg-yellow-500', 'bg-lime-400', 'bg-lime-500', 'bg-green-400', 'bg-green-500', 'bg-emerald-400', 'bg-emerald-500', 'bg-teal-400', 'bg-teal-500', 'bg-cyan-400', 'bg-cyan-500', 'bg-sky-400', 'bg-sky-500', 'bg-blue-400', 'bg-blue-500', 'bg-indigo-400', 'bg-indigo-500', 'bg-violet-400', 'bg-violet-500', 'bg-purple-400', 'bg-purple-500', 'bg-fuchsia-400', 'bg-fuchsia-500', 'bg-pink-400', 'bg-pink-500', 'bg-rose-400', 'bg-rose-500',
];
const PALETTE_BORDER = [
  'border-neutral-50', 'border-neutral-100', 'border-neutral-200', 'border-neutral-300', 'border-neutral-400', 'border-neutral-500', 'border-neutral-600', 'border-neutral-700', 'border-neutral-800', 'border-neutral-900', 'border-neutral-950',
  'border-red-400', 'border-red-500', 'border-orange-400', 'border-orange-500', 'border-amber-400', 'border-amber-500', 'border-yellow-400', 'border-yellow-500', 'border-lime-400', 'border-lime-500', 'border-green-400', 'border-green-500', 'border-emerald-400', 'border-emerald-500', 'border-teal-400', 'border-teal-500', 'border-cyan-400', 'border-cyan-500', 'border-sky-400', 'border-sky-500', 'border-blue-400', 'border-blue-500', 'border-indigo-400', 'border-indigo-500', 'border-violet-400', 'border-violet-500', 'border-purple-400', 'border-purple-500', 'border-fuchsia-400', 'border-fuchsia-500', 'border-pink-400', 'border-pink-500', 'border-rose-400', 'border-rose-500',
];
const tokenOf = (cls: string) => cls.slice(cls.indexOf('-') + 1);

const BG: Record<string, string> = {
  white: 'bg-white',
  neutral: 'bg-neutral-50',
  'neutral-100': 'bg-neutral-100',
  'neutral-200': 'bg-neutral-200',
  'neutral-900': 'bg-neutral-900',
  'neutral-950': 'bg-neutral-950',
  accent: 'bg-accent',
  'accent-soft': 'bg-accent-soft',
  transparent: 'bg-transparent',
  ...Object.fromEntries(PALETTE_BG.map((c) => [tokenOf(c), c])),
};

const COLOR: Record<string, string> = {
  default: 'text-neutral-900',
  muted: 'text-neutral-500',
  subtle: 'text-neutral-600',
  white: 'text-white',
  accent: 'text-accent',
  inverse: 'text-neutral-50',
  ...Object.fromEntries(PALETTE_TEXT.map((c) => [tokenOf(c), c])),
};

const PAD: Record<string, string> = {
  none: 'p-0',
  xs: 'p-2',
  sm: 'p-3',
  md: 'p-5',
  lg: 'p-8',
  xl: 'p-12',
  'x-md': 'px-5 py-2',
  'x-lg': 'px-6 py-3',
};

const MARGIN: Record<string, string> = {
  none: 'm-0',
  xs: 'm-1',
  sm: 'm-2',
  md: 'm-4',
  lg: 'm-6',
  'b-sm': 'mb-2',
  'b-md': 'mb-4',
  'b-lg': 'mb-6',
  'b-xl': 'mb-10',
};

const FONT_SIZE: Record<string, string> = {
  xs: 'text-xs',
  sm: 'text-sm',
  base: 'text-base',
  lg: 'text-lg',
  xl: 'text-xl',
  '2xl': 'text-2xl',
  '3xl': 'text-3xl',
  '4xl': 'text-4xl',
  '5xl': 'text-5xl',
};

const FONT_WEIGHT: Record<string, string> = {
  '400': 'font-normal',
  '500': 'font-medium',
  '600': 'font-semibold',
  '700': 'font-bold',
};

// Curated web-font vocabulary. Each key maps to a literal Tailwind font-family
// utility (defined in tailwind.config.js, loaded in index.html). The literal
// class strings here are what Tailwind's JIT scans, so they get generated.
// `mono` is Geist Mono; everything else is a sans/serif display face. There is
// no "default" key — an unset fontFamily inherits the app default (Inter).
const FONT: Record<string, string> = {
  inter: 'font-inter',
  geist: 'font-geist',
  mona: 'font-mona',
  roboto: 'font-roboto',
  openSans: 'font-open-sans',
  lato: 'font-lato',
  poppins: 'font-poppins',
  montserrat: 'font-montserrat',
  manrope: 'font-manrope',
  ibmPlex: 'font-ibm-plex',
  notoSans: 'font-noto-sans',
  sourceSans: 'font-source-sans',
  raleway: 'font-raleway',
  playfair: 'font-playfair',
  mono: 'font-mono',
};

const RADIUS: Record<string, string> = {
  none: 'rounded-none',
  sm: 'rounded',
  md: 'rounded-md',
  lg: 'rounded-lg',
  xl: 'rounded-xl',
  '2xl': 'rounded-2xl',
  full: 'rounded-full',
};

const ALIGN: Record<string, string> = {
  left: 'text-left',
  center: 'text-center',
  right: 'text-right',
};

// Flex main-axis distribution (only meaningful on a flex container).
const JUSTIFY: Record<string, string> = {
  start: 'justify-start',
  center: 'justify-center',
  end: 'justify-end',
  between: 'justify-between',
  around: 'justify-around',
};

// Flex cross-axis alignment (only meaningful on a flex container).
const ITEMS: Record<string, string> = {
  start: 'items-start',
  center: 'items-center',
  end: 'items-end',
  stretch: 'items-stretch',
  baseline: 'items-baseline',
};

// Flex item growth/shrink — lets one child fill remaining space.
const FLEX: Record<string, string> = {
  none: 'flex-none',
  auto: 'flex-auto',
  '1': 'flex-1',
};

// Wrapping for card rows / responsive-ish reflow.
const WRAP: Record<string, string> = {
  nowrap: 'flex-nowrap',
  wrap: 'flex-wrap',
};

const WIDTH: Record<string, string> = {
  auto: 'w-auto',
  full: 'w-full',
  half: 'w-1/2',
  third: 'w-1/3',
  sm: 'w-64',
  md: 'w-96',
  lg: 'w-[32rem]',
};

// Cap content measure so paragraphs/heroes don't run edge-to-edge.
// `mx-auto` centers the capped block inside its parent.
const MAX_WIDTH: Record<string, string> = {
  none: 'max-w-none',
  prose: 'max-w-prose mx-auto',
  sm: 'max-w-sm mx-auto',
  md: 'max-w-md mx-auto',
  lg: 'max-w-lg mx-auto',
  xl: 'max-w-xl mx-auto',
  '2xl': 'max-w-2xl mx-auto',
  '3xl': 'max-w-3xl mx-auto',
  '4xl': 'max-w-4xl mx-auto',
};

const HEIGHT: Record<string, string> = {
  auto: 'h-auto',
  full: 'h-full',
  screen: 'h-screen',
  sm: 'h-32',
  md: 'h-48',
  lg: 'h-72',
};

const GAP: Record<string, string> = {
  none: 'gap-0',
  xs: 'gap-1',
  sm: 'gap-2',
  md: 'gap-4',
  lg: 'gap-6',
  xl: 'gap-10',
};

// Line-height — tighter on display headings, looser on body copy.
const LEADING: Record<string, string> = {
  tight: 'leading-tight',
  snug: 'leading-snug',
  normal: 'leading-normal',
  relaxed: 'leading-relaxed',
};

// Letter-spacing — negative tracking is the display-type signature.
const TRACKING: Record<string, string> = {
  tighter: 'tracking-tighter',
  tight: 'tracking-tight',
  normal: 'tracking-normal',
  wide: 'tracking-wide',
  wider: 'tracking-wider',
};

const SHADOW: Record<string, string> = {
  none: 'shadow-none',
  sm: 'shadow-sm',
  md: 'shadow-md',
  lg: 'shadow-lg',
};

const BORDER: Record<string, string> = {
  none: '',
  default: 'border border-neutral-200',
  strong: 'border border-neutral-300',
  // Colored borders: each token draws a 1px border in that palette color.
  ...Object.fromEntries(PALETTE_BORDER.map((c) => [tokenOf(c), 'border ' + c])),
};

const pick = (map: Record<string, string>, v?: string) =>
  v && map[v] ? map[v] : '';

export function styleToClass(s: NodeStyle): string {
  const parts: string[] = [];
  parts.push(pick(BG, s.bg));
  parts.push(pick(COLOR, s.color));
  parts.push(pick(PAD, s.padding));
  parts.push(pick(MARGIN, s.margin));
  parts.push(pick(FONT_SIZE, s.fontSize));
  parts.push(pick(FONT_WEIGHT, s.fontWeight));
  parts.push(pick(FONT, s.fontFamily));
  parts.push(pick(RADIUS, s.radius));
  parts.push(pick(ALIGN, s.align));
  parts.push(pick(LEADING, s.leading));
  parts.push(pick(TRACKING, s.tracking));
  parts.push(pick(WIDTH, s.width));
  parts.push(pick(MAX_WIDTH, s.maxWidth));
  parts.push(pick(HEIGHT, s.height));
  parts.push(pick(GAP, s.gap));
  parts.push(pick(JUSTIFY, s.justify));
  parts.push(pick(ITEMS, s.items));
  parts.push(pick(FLEX, s.flex));
  parts.push(pick(WRAP, s.wrap));
  parts.push(pick(SHADOW, s.shadow));
  parts.push(pick(BORDER, s.border));
  if (s.layout === 'row') parts.push('flex flex-row');
  if (s.layout === 'col') parts.push('flex flex-col');
  return parts.filter(Boolean).join(' ');
}

// --- Per-type interaction states & sensible defaults ------------------------
// `styleToClass` only translates explicit tokens. Buttons/inputs generated
// without hover/focus states look dead, images squish, and a token-less button
// is invisible. These fill those gaps WITHOUT overriding anything the model set.

// Always-applied classes (interaction states, object-fit). Safe on any colors.
const STATE: Partial<Record<NodeType, string>> = {
  button:
    'cursor-pointer transition-[filter,opacity] hover:brightness-95 active:brightness-90 ' +
    'focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-offset-1 focus-visible:ring-neutral-400 ' +
    'disabled:opacity-50 disabled:pointer-events-none',
  input:
    'transition-colors focus:outline-none focus:ring-2 focus:ring-neutral-300 focus:border-neutral-400',
  image: 'object-cover max-w-full',
};

// Defaults that fill a property ONLY when the node left it unset — so explicit
// tokens always win and no two classes ever target the same CSS property.
function defaultsFor(type: NodeType, s: NodeStyle): string {
  const out: string[] = [];
  if (type === 'button') {
    if (!s.padding) out.push('px-4 py-2');
    if (!s.radius) out.push('rounded-md');
    if (!s.fontWeight) out.push('font-medium');
    if (!s.fontSize) out.push('text-sm');
    // Only fill a button surface when it's truly unstyled (no bg, border, or
    // text color) — never clobber an intentional secondary/ghost button.
    if (!s.bg && !s.border && !s.color) out.push('bg-neutral-900 text-white');
  }
  if (type === 'input') {
    if (!s.border) out.push('border border-neutral-300');
    if (!s.radius) out.push('rounded-md');
    if (!s.padding) out.push('px-3 py-2');
    if (!s.bg) out.push('bg-white');
    if (!s.color) out.push('text-neutral-900');
    if (!s.width) out.push('w-full');
    if (!s.fontSize) out.push('text-sm');
  }
  return out.join(' ');
}

// What the renderer should use: defaults first (overridable), then explicit
// tokens, then always-on states. Guarded so order never causes a real conflict.
export function classesForNode(type: NodeType, style: NodeStyle): string {
  return [defaultsFor(type, style), styleToClass(style), STATE[type] ?? '']
    .filter(Boolean)
    .join(' ');
}

export const STYLE_OPTIONS = {
  bg: Object.keys(BG),
  color: Object.keys(COLOR),
  padding: Object.keys(PAD),
  margin: Object.keys(MARGIN),
  fontSize: Object.keys(FONT_SIZE),
  fontWeight: Object.keys(FONT_WEIGHT),
  fontFamily: Object.keys(FONT),
  radius: Object.keys(RADIUS),
  align: Object.keys(ALIGN),
  leading: Object.keys(LEADING),
  tracking: Object.keys(TRACKING),
  width: Object.keys(WIDTH),
  maxWidth: Object.keys(MAX_WIDTH),
  height: Object.keys(HEIGHT),
  gap: Object.keys(GAP),
  justify: Object.keys(JUSTIFY),
  items: Object.keys(ITEMS),
  flex: Object.keys(FLEX),
  wrap: Object.keys(WRAP),
  shadow: Object.keys(SHADOW),
  border: Object.keys(BORDER),
};
