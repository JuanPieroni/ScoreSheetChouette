/**
 * Design tokens de la app.
 *
 * Estetica: "terminal financiero" — negro tinta, hairlines de 1px,
 * numeros en monoespaciada para que las columnas queden perfectamente alineadas.
 * Todo valor de color / espaciado / tipografia usado en la UI sale de aca.
 */

export const colors = {
  // Fondos
  bg: '#010B13',
  surface: '#1B1B1B',
  surfaceAlt: '#111417',

  // Lineas
  border: '#343434',
  borderSubtle: '#1F1F1F',

  // Texto
  text: '#E9EEF3',
  textSecondary: '#8B959F',
  textMuted: '#5A646E',

  // Semanticos
  positive: '#caeb0e',
  negative: '#FF3800',
  neutral: '#f6f6f7',

  // Acento (= positivo, un solo acento con rol claro)
  accent: '#03C03C',
  accentContrast: '#010B13',

  // Overlays
  overlay: 'rgba(1, 11, 19, 0.85)',
};

export const spacing = {
  xs: 4,
  sm: 8,
  md: 12,
  lg: 16,
  xl: 24,
  xxl: 32,
};

export const radii = {
  none: 0,
  sm: 2,
  md: 4,
};

export const borderWidths = {
  hairline: 1,
};

export const fonts = {
  sansRegular: 'IBMPlexSans_400Regular',
  sansMedium: 'IBMPlexSans_500Medium',
  sansSemiBold: 'IBMPlexSans_600SemiBold',
  sansBold: 'IBMPlexSans_700Bold',
  monoRegular: 'IBMPlexMono_400Regular',
  monoMedium: 'IBMPlexMono_500Medium',
  monoSemiBold: 'IBMPlexMono_600SemiBold',
  monoBold: 'IBMPlexMono_700Bold',
};

/**
 * Estilos de texto reutilizables. Se consumen via <AppText variant="..." />
 * para no repetir fontFamily/fontSize suelto en cada pantalla.
 */
export const textStyles = {
  // Titulos / UI (sans)
  screenTitle: {
    fontFamily: fonts.sansSemiBold,
    fontSize: 20,
    lineHeight: 26,
    color: colors.text,
  },
  sectionTitle: {
    fontFamily: fonts.sansSemiBold,
    fontSize: 15,
    lineHeight: 20,
    color: colors.text,
  },
  body: {
    fontFamily: fonts.sansRegular,
    fontSize: 14,
    lineHeight: 20,
    color: colors.text,
  },
  bodySm: {
    fontFamily: fonts.sansRegular,
    fontSize: 12,
    lineHeight: 17,
    color: colors.textSecondary,
  },
  // Etiquetas en versalitas
  label: {
    fontFamily: fonts.sansMedium,
    fontSize: 10,
    lineHeight: 14,
    letterSpacing: 1.1,
    textTransform: 'uppercase',
    color: colors.textMuted,
  },
  button: {
    fontFamily: fonts.sansSemiBold,
    fontSize: 15,
    lineHeight: 20,
    letterSpacing: 0.3,
  },

  // Numeros (mono, tabular)
  metricHero: {
    fontFamily: fonts.monoBold,
    fontSize: 44,
    lineHeight: 52,
    letterSpacing: -1,
  },
  metricLg: {
    fontFamily: fonts.monoSemiBold,
    fontSize: 22,
    lineHeight: 28,
  },
  metricMd: {
    fontFamily: fonts.monoMedium,
    fontSize: 17,
    lineHeight: 22,
  },
  metricSm: {
    fontFamily: fonts.monoRegular,
    fontSize: 12,
    lineHeight: 17,
    color: colors.textSecondary,
  },
  mono: {
    fontFamily: fonts.monoRegular,
    fontSize: 14,
    lineHeight: 20,
    color: colors.text,
  },
};

export const layout = {
  screenPadding: spacing.lg,
  tabBarHeight: 58,
  rowMinHeight: 52,
  hitSlop: { top: 8, bottom: 8, left: 8, right: 8 },
};

/** Devuelve el color semantico de un valor numerico. */
export function toneColor(value) {
  if (value > 0) return colors.positive;
  if (value < 0) return colors.negative;
  return colors.neutral;
}

export const theme = {
  colors,
  spacing,
  radii,
  borderWidths,
  fonts,
  textStyles,
  layout,
};

export default theme;
