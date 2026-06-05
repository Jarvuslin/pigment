/** @type {import('tailwindcss').Config} */
export default {
  content: ['./index.html', './src/**/*.{ts,tsx}'],
  theme: {
    extend: {
      colors: {
        // ── Surface ladder (xAI: canvas is the only true surface) ──
        canvas: '#0a0a0a',
        'canvas-soft': '#1a1c20', // hovered nav items, inputs
        'canvas-card': '#191919', // feature / content cards
        'canvas-mid': '#363a3f', // nested surfaces, code mockups
        hairline: '#212327', // 1px dividers / card chrome
        // tool-panel surfaces (editor chrome)
        panel: '#0d0d0f',
        elevated: '#191919',

        // ── Text ──
        ink: '#ffffff', // primary text — white on near-black
        body: '#dadbdf', // secondary body
        'body-mid': '#7d8187', // captions, fine print, mute

        // ── Accent — Pigment pink, reserved for product/editor moments only ──
        // (the dark surface is the brand; pink is the spotlight — used sparingly
        //  for the primary action/highlight and for editor selection chrome)
        accent: {
          DEFAULT: '#E6A0D7', // Pigment pink
          soft: '#ffb1ee', // lighter pink — soft fills / gradients
        },
      },
      fontFamily: {
        // App defaults — `font-sans` (body) and `font-mono` (eyebrows/chrome)
        // are used throughout the editor UI; keep their full fallback chains.
        sans: ['Inter', 'ui-sans-serif', 'system-ui', 'sans-serif'],
        mono: ['"Geist Mono"', 'ui-monospace', 'SFMono-Regular', 'monospace'],
        // Curated fontFamily-token vocabulary (see FONT in styleToClass.ts).
        inter: ['Inter', 'sans-serif'],
        geist: ['Geist', 'sans-serif'],
        // Mona Sans is not on Google Fonts; not bundled yet, so it falls back
        // to Inter. TODO: bundle Mona Sans (github/mona-sans) to enable it.
        mona: ['"Mona Sans"', 'Inter', 'sans-serif'],
        roboto: ['Roboto', 'sans-serif'],
        'open-sans': ['"Open Sans"', 'sans-serif'],
        lato: ['Lato', 'sans-serif'],
        poppins: ['Poppins', 'sans-serif'],
        montserrat: ['Montserrat', 'sans-serif'],
        manrope: ['Manrope', 'sans-serif'],
        'ibm-plex': ['"IBM Plex Sans"', 'sans-serif'],
        'noto-sans': ['"Noto Sans"', 'sans-serif'],
        'source-sans': ['"Source Sans 3"', 'sans-serif'],
        raleway: ['Raleway', 'sans-serif'],
        playfair: ['"Playfair Display"', 'serif'],
      },
      borderRadius: {
        pill: '9999px',
      },
      letterSpacing: {
        display: '-0.04em', // negative tracking on display headlines
        'display-tight': '-0.025em',
      },
    },
  },
  plugins: [],
};
