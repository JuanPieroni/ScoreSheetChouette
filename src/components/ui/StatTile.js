/** Celda de metrica del grid del resumen: hairline, label en versalitas, valor mono. */

import { StyleSheet, View } from 'react-native';

import { borderWidths, colors, radii, spacing } from '../../theme/theme';
import AppText, { tabularNumbers } from './AppText';

export default function StatTile({ label, value, hint, tone = colors.text }) {
  return (
    <View style={styles.root} accessibilityRole="summary" accessibilityLabel={`${label}: ${value}`}>
      <AppText variant="label">{label}</AppText>
      <AppText variant="metricLg" color={tone} style={[styles.value, tabularNumbers]}>
        {value}
      </AppText>
      {hint ? (
        <AppText variant="metricSm" numberOfLines={1}>
          {hint}
        </AppText>
      ) : null}
    </View>
  );
}

const styles = StyleSheet.create({
  root: {
    flexBasis: '48%',
    flexGrow: 1,
    borderWidth: borderWidths.hairline,
    borderColor: colors.border,
    borderRadius: radii.sm,
    backgroundColor: colors.surfaceAlt,
    paddingVertical: spacing.md,
    paddingHorizontal: spacing.md,
    gap: 2,
  },
  value: {
    marginTop: 2,
  },
});
