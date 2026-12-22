import { createTheme } from '@mui/material/styles';
import { colors, fonts, motion, radius } from './tokens';

const headline = { fontFamily: fonts.headline };

export const theme = createTheme({
  palette: {
    mode: 'light',
    primary: { main: colors.primary, dark: colors.primary, light: colors.primaryContainer, contrastText: colors.onPrimary },
    secondary: { main: colors.secondary, light: colors.secondaryContainer, contrastText: colors.onSecondary },
    error: { main: colors.error, light: colors.errorContainer },
    success: { main: colors.success, light: colors.successContainer },
    background: { default: colors.background, paper: colors.surfaceContainerLowest },
    text: { primary: colors.onSurface, secondary: colors.onSurfaceVariant },
    divider: colors.outlineVariant,
  },
  shape: { borderRadius: radius.md },
  spacing: 4, // 4px temel ızgara
  typography: {
    fontFamily: fonts.body,
    // display-lg
    h1: { ...headline, fontSize: 36, fontWeight: 800, lineHeight: '44px', letterSpacing: -0.5 },
    // headline-lg
    h2: { ...headline, fontSize: 32, fontWeight: 700, lineHeight: '40px', letterSpacing: -0.25 },
    // headline-md
    h3: { ...headline, fontSize: 24, fontWeight: 700, lineHeight: '30px', letterSpacing: -0.2 },
    // headline-sm
    h4: { ...headline, fontSize: 20, fontWeight: 700, lineHeight: '26px', letterSpacing: -0.1 },
    // title-lg
    h5: { ...headline, fontSize: 18, fontWeight: 600, lineHeight: '24px' },
    // title-md
    h6: { ...headline, fontSize: 16, fontWeight: 600, lineHeight: '22px' },
    // title-sm
    subtitle1: { ...headline, fontSize: 14, fontWeight: 600, lineHeight: '20px' },
    // label-md
    subtitle2: { ...headline, fontSize: 13, fontWeight: 600, lineHeight: '18px', letterSpacing: 0.2 },
    // body-lg / body-md / body-sm
    body1: { fontSize: 16, lineHeight: '24px' },
    body2: { fontSize: 14, lineHeight: '20px' },
    caption: { fontSize: 12, lineHeight: '16px', letterSpacing: 0.1 },
    // label-sm
    overline: { ...headline, fontSize: 11, fontWeight: 600, lineHeight: '14px', letterSpacing: 0.3, textTransform: 'none' },
    // label-lg
    button: { ...headline, fontSize: 15, fontWeight: 600, lineHeight: '20px', letterSpacing: 0.1, textTransform: 'none' },
  },
  components: {
    MuiCssBaseline: {
      styleOverrides: { body: { backgroundColor: colors.background } },
    },
    MuiButton: {
      defaultProps: { disableElevation: true },
      styleOverrides: {
        root: { borderRadius: radius.full, paddingInline: 20, minHeight: 40, transition: `all ${motion.stateChange}` },
        sizeLarge: { minHeight: 48, paddingInline: 24 },
        outlined: { borderColor: colors.outlineVariant, backgroundColor: colors.surfaceContainerLowest },
      },
    },
    MuiIconButton: {
      styleOverrides: { root: { transition: `all ${motion.stateChange}` } },
    },
    MuiPaper: {
      defaultProps: { elevation: 0 },
      styleOverrides: {
        rounded: { borderRadius: radius.lg },
        outlined: { borderColor: colors.outlineVariant },
      },
    },
    MuiCard: {
      defaultProps: { variant: 'outlined' },
      styleOverrides: { root: { borderRadius: radius.lg } },
    },
    MuiOutlinedInput: {
      styleOverrides: {
        root: {
          borderRadius: radius.md,
          backgroundColor: colors.surfaceContainerLowest,
          '& .MuiOutlinedInput-notchedOutline': { borderColor: colors.outlineVariant },
        },
      },
    },
    MuiTextField: {
      defaultProps: { fullWidth: true, size: 'medium' },
    },
    MuiInputLabel: {
      styleOverrides: { root: { fontFamily: fonts.headline, fontWeight: 600, fontSize: 14 } },
    },
    MuiChip: {
      styleOverrides: {
        root: { borderRadius: radius.full, fontFamily: fonts.headline, fontWeight: 600 },
      },
    },
    MuiDivider: {
      styleOverrides: { root: { borderColor: colors.outlineVariant } },
    },
    MuiTableCell: {
      styleOverrides: {
        head: { fontFamily: fonts.headline, fontWeight: 600, fontSize: 13, color: colors.onSurfaceVariant, backgroundColor: colors.surfaceContainerLow },
        root: { borderColor: colors.outlineVariant },
      },
    },
  },
});
