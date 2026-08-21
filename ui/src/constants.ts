// ---------------------------------------------------------------------------
// Ares Design System tokens — aligned with sibling viewports' DESIGN-SYSTEM.md
//
// "Luminance as information. Chromatic austerity. Engineered geometry."
//
// This file is the SINGLE canonical token source for the viewport.
// All components import from here — no hardcoded hex values in components.
// (Copied/trimmed from amplifier-resolver-dot-graph-viewport's constants.ts.)
// ---------------------------------------------------------------------------

// ---------------------------------------------------------------------------
// Color palette — The Void + Binary Color Doctrine
// ---------------------------------------------------------------------------

export const COLORS = {
  // Background layers — "The Void" (near-black with cold blue undertone)
  void: '#080A10', // THE canvas — the absence of signal
  surface1: '#0D151C', // sidebar, header
  surface2: '#131B22', // card/panel body
  surface3: '#1A2630', // active items, chart areas
  input: '#161B22', // form inputs
  overlay: 'rgba(0, 0, 0, 0.70)', // modal backdrop

  // Accent — Binary Color Doctrine (ONE accent, ONE alarm, nothing else)
  cyan: '#00E5FF', // THE accent — active, links, focus, running
  cyanHot: '#00FFFF', // peak intensity — plasma state
  cyanDim: '#00ACC1', // muted accent — completed edges, dimmed

  // Alarm — red means exactly ONE thing: system needs a human
  alarm: '#FF003C', // THE alarm — awaiting-input, urgent
  error: '#FF4D4D', // past error, no longer active

  // Completion — green is badges/icons ONLY, never fill or glow
  completed: '#00FF80', // done — badges and icons only

  // Status
  pending: '#37474F', // cold gray — not yet started
  warning: '#FFB300', // amber — caution (use sparingly)
  failedDim: '#9B1C1C', // past failure — desaturated, reduced opacity

  // Text hierarchy
  textPrimary: '#FFFFFF', // headings, primary content
  textSecondary: '#9EAAB6', // labels, timestamps
  textTertiary: '#5C7080', // disabled, placeholder
  textAccent: '#00E5FF', // interactive text, links
  textOnPrimary: '#080A10', // text ON filled cyan buttons

  // Borders — two tiers
  borderSubtle: '#20252C', // dividers within a surface
  borderDim: '#2A323D', // card outlines, input borders
  borderAccent: '#00E5FF', // active/focused border
  borderAlarm: '#FF003C', // alarm border
} as const

// ---------------------------------------------------------------------------
// Glow system — "Luminance IS the information architecture"
// All glows are colored light emission, NOT conventional shadows.
// ---------------------------------------------------------------------------

export const GLOWS = {
  // Cyan glows (normal operation)
  cyanSoft: '0 0 6px rgba(0, 229, 255, 0.35)',
  cyanMedium: '0 0 10px rgba(0, 229, 255, 0.55), 0 0 20px rgba(0, 229, 255, 0.25)',
  cyanStrong: '0 0 14px rgba(0, 229, 255, 0.75), 0 0 30px rgba(0, 229, 255, 0.40)',
  cyanPlasma: '0 0 8px #00FFFF, 0 0 24px rgba(0, 255, 255, 0.6), 0 0 60px rgba(0, 255, 255, 0.2)',

  // Red glows (alarm state)
  redSoft: '0 0 6px rgba(255, 0, 60, 0.35)',
  redMedium: '0 0 10px rgba(255, 0, 60, 0.60), 0 0 20px rgba(255, 0, 60, 0.30)',
  redStrong: '0 0 16px rgba(255, 0, 60, 0.80), 0 0 40px rgba(255, 0, 60, 0.40)',

  // Green glows (completion)
  greenSoft: '0 0 6px rgba(0, 255, 128, 0.40)',
  greenMedium: '0 0 10px rgba(0, 255, 128, 0.55)',

  // Text glows
  textCyan: '0 0 6px rgba(0, 229, 255, 0.80)',
  textRed: '0 0 6px rgba(255, 0, 60, 0.80)',
} as const

// ---------------------------------------------------------------------------
// Typography — monospace-first
// ---------------------------------------------------------------------------

export const FONTS = {
  mono: "'JetBrains Mono', 'IBM Plex Mono', 'Geist Mono', monospace", // PRIMARY voice
  ui: "'Inter', 'Geist', 'Roboto', sans-serif", // secondary — prose only
  code: "'JetBrains Mono', monospace",
} as const

export const TRACKING = {
  tight: '-0.01em', // large headings
  normal: '0', // body text
  wide: '0.04em', // small labels
  section: '0.08em', // uppercase section headers
  wider: '0.12em', // display-level uppercase
} as const

// ---------------------------------------------------------------------------
// Border radius — Chamfered geometry preferred
// ---------------------------------------------------------------------------

export const RADIUS = {
  none: '0',
  sm: '4px', // inputs, small interactive elements
  md: '6px', // buttons
  lg: '8px', // minimal fallback for cards
  xl: '12px', // cards/panels (non-chamfered variant)
  pill: '9999px', // status dots, avatar circles
} as const

// ---------------------------------------------------------------------------
// Spacing — 8px base grid, all multiples of 4px
// ---------------------------------------------------------------------------

export const SPACE = {
  1: '4px',
  2: '8px',
  3: '12px',
  4: '16px',
  5: '20px',
  6: '24px',
  8: '32px',
  12: '48px',
  16: '64px',
} as const

// ---------------------------------------------------------------------------
// Motion — "Energy pulsing through conduits"
// ---------------------------------------------------------------------------

export const MOTION = {
  durationInstant: '75ms',
  durationFast: '150ms',
  durationModerate: '250ms',
  durationSlow: '400ms',
  easeOut: 'cubic-bezier(0.16, 1, 0.3, 1)',
  easeInOut: 'cubic-bezier(0.45, 0, 0.55, 1)',
  easeSpring: 'cubic-bezier(0.34, 1.56, 0.64, 1)',
} as const

// ---------------------------------------------------------------------------
// Graph-specific: circuit-trace grid background
// ---------------------------------------------------------------------------

export const GRAPH_BG = {
  color: COLORS.void,
  gridImage: [
    'linear-gradient(0deg, rgba(0, 229, 255, 0.03) 1px, transparent 1px)',
    'linear-gradient(90deg, rgba(0, 229, 255, 0.03) 1px, transparent 1px)',
  ].join(', '),
  gridSize: '40px 40px',
} as const

// ---------------------------------------------------------------------------
// Lane status → SVG span styling (adapted from NODE_COLORS)
// ---------------------------------------------------------------------------

export interface SpanColorEntry {
  fill: string
  fillOpacity: string
  stroke: string
  strokeWidth: string
  strokeOpacity: string
}

export const SPAN_COLORS: Record<string, SpanColorEntry> = {
  launched: {
    fill: '#0D1117',
    fillOpacity: '1.0',
    stroke: '#1E3340',
    strokeWidth: '1',
    strokeOpacity: '0.7',
  },
  running: {
    fill: '#00E5FF',
    fillOpacity: '0.10',
    stroke: '#00E5FF',
    strokeWidth: '1.5',
    strokeOpacity: '1.0',
  },
  completed: {
    fill: '#00E5FF',
    fillOpacity: '0.04',
    stroke: '#00ACC1',
    strokeWidth: '1',
    strokeOpacity: '0.5',
  },
  failed: {
    fill: '#FF003C',
    fillOpacity: '0.08',
    stroke: '#FF003C',
    strokeWidth: '2',
    strokeOpacity: '0.9',
  },
  thinking: {
    fill: '#00E5FF',
    fillOpacity: '0.08',
    stroke: '#00E5FF',
    strokeWidth: '1.5',
    strokeOpacity: '1.0',
  },
  calling: {
    fill: '#FFB300',
    fillOpacity: '0.15',
    stroke: '#FFB300',
    strokeWidth: '1',
    strokeOpacity: '1.0',
  },
} as const
