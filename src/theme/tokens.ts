/**
 * AldinAldin tasarım sistemi token'ları
 * Kaynak: AldinAldinTasarimlar/aldinaldin_tasar_m_sistemi.md
 */
export const colors = {
  primary: '#001337',
  onPrimary: '#FFFFFF',
  primaryContainer: '#142850',
  onPrimaryContainer: '#7E90BE',
  secondary: '#904D00',
  onSecondary: '#FFFFFF',
  secondaryContainer: '#FE932C',
  onSecondaryContainer: '#663500',
  error: '#BA1A1A',
  errorContainer: '#FFDAD6',
  onErrorContainer: '#93000A',
  success: '#1E6B3A',
  successContainer: '#D6F0DD',
  background: '#FBF8FD',
  surface: '#FBF8FD',
  surfaceContainerLowest: '#FFFFFF',
  surfaceContainerLow: '#F5F3F7',
  surfaceContainer: '#EFEDF1',
  surfaceContainerHigh: '#E9E7EB',
  surfaceContainerHighest: '#E4E2E6',
  onSurface: '#1B1B1E',
  onSurfaceVariant: '#44464E',
  outline: '#75777F',
  outlineVariant: '#C5C6D0',
} as const;

export const fonts = {
  headline: '"Manrope", system-ui, sans-serif',
  body: '"Source Sans 3", system-ui, sans-serif',
} as const;

export const radius = {
  sm: 8,
  md: 12,
  lg: 16,
  xl: 24,
  full: 9999,
} as const;

export const motion = {
  stateChange: '100ms ease-out',
  surfaceEnter: '250ms cubic-bezier(0.2, 0, 0, 1)',
} as const;
