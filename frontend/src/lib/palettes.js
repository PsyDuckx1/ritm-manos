export const PALETTES = [
  {
    id: 'neon',
    name: 'Ritm Neon',
    theme: 'dark',
    accent: '#22c55e',
    onAcc: '#06150b',
    swatches: ['#090c11', '#141920', '#22c55e'],
    vars: {
      '--bg': '#090c11',
      '--bg-el': '#0e1319',
      '--surface': '#141920',
      '--surface-2': '#1c232d',
      '--card': '#141920',
    },
  },
  {
    id: 'ocean',
    name: 'Oceano Ciano',
    theme: 'dark',
    accent: '#38bdf8',
    onAcc: '#041724',
    swatches: ['#07111c', '#101f30', '#38bdf8'],
    vars: {
      '--bg': '#07111c',
      '--bg-el': '#0b1826',
      '--surface': '#101f30',
      '--surface-2': '#182c42',
      '--card': '#101f30',
    },
  },
  {
    id: 'amber',
    name: 'Fogo & Âmbar',
    theme: 'dark',
    accent: '#f97316',
    onAcc: '#1c0b02',
    swatches: ['#110d0b', '#1e1714', '#f97316'],
    vars: {
      '--bg': '#110d0b',
      '--bg-el': '#18120f',
      '--surface': '#1e1714',
      '--surface-2': '#2b211c',
      '--card': '#1e1714',
    },
  },
  {
    id: 'cyber',
    name: 'Roxo Cyber',
    theme: 'dark',
    accent: '#a855f7',
    onAcc: '#160726',
    swatches: ['#0d0a16', '#191329', '#a855f7'],
    vars: {
      '--bg': '#0d0a16',
      '--bg-el': '#130e20',
      '--surface': '#191329',
      '--surface-2': '#251c3b',
      '--card': '#191329',
    },
  },
  {
    id: 'light',
    name: 'Minimal Claro',
    theme: 'light',
    accent: '#059669',
    onAcc: '#ffffff',
    swatches: ['#f4f6f8', '#ffffff', '#059669'],
    vars: {
      '--bg': '#f4f6f8',
      '--bg-el': '#ffffff',
      '--surface': '#ffffff',
      '--surface-2': '#e9eef2',
      '--card': '#ffffff',
    },
  },
]

const PALETTE_VAR_KEYS = ['--bg', '--bg-el', '--surface', '--surface-2', '--card']

export function paletteById(id) {
  return PALETTES.find(p => p.id === id) || null
}

export function applyPaletteVars(de, paletteId) {
  const pal = paletteById(paletteId)
  if (!pal || pal.id === 'neon') {
    for (const k of PALETTE_VAR_KEYS) de.style.removeProperty(k)
    return null
  }
  for (const [k, v] of Object.entries(pal.vars)) de.style.setProperty(k, v)
  de.style.setProperty('--acc', pal.accent)
  de.style.setProperty('--acc-2', pal.accent)
  de.style.setProperty('--on-acc', pal.onAcc)
  return pal
}
