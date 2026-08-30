/** Tabla compacta de desglose (por stakes o por dia de la semana). */

import { StyleSheet, View } from 'react-native';

import { borderWidths, colors, layout, spacing } from '../theme/theme';
import { formatNumber, formatSigned } from '../utils/format';
import AppText, { tabularNumbers } from './ui/AppText';

export default function BreakdownTable({ rows, emptyLabel = 'Sin datos' }) {
  if (!rows.length) {
    return (
      <View style={styles.empty}>
        <AppText variant="bodySm">{emptyLabel}</AppText>
      </View>
    );
  }

  return (
    <View>
      <View style={[styles.row, styles.headerRow]}>
        <AppText variant="label" style={styles.keyCell}>
          Grupo
        </AppText>
        <AppText variant="label" style={styles.numCell}>
          N
        </AppText>
        <AppText variant="label" style={styles.numCell}>
          Prom.
        </AppText>
        <AppText variant="label" style={styles.numCellWide}>
          Total
        </AppText>
      </View>

      {rows.map((row) => (
        <View key={row.key} style={styles.row}>
          <AppText variant="body" numberOfLines={1} style={styles.keyCell}>
            {row.key}
          </AppText>
          <AppText variant="mono" style={[styles.numCell, tabularNumbers]}>
            {formatNumber(row.count)}
          </AppText>
          <AppText variant="mono" style={[styles.numCell, tabularNumbers]}>
            {formatSigned(row.avg, 0)}
          </AppText>
          <AppText
            variant="mono"
            color={row.total > 0 ? colors.positive : row.total < 0 ? colors.negative : colors.text}
            style={[styles.numCellWide, tabularNumbers]}
          >
            {formatSigned(row.total)}
          </AppText>
        </View>
      ))}
    </View>
  );
}

const styles = StyleSheet.create({
  row: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: layout.screenPadding,
    paddingVertical: spacing.sm,
    borderBottomWidth: borderWidths.hairline,
    borderBottomColor: colors.borderSubtle,
  },
  headerRow: {
    borderBottomColor: colors.border,
  },
  keyCell: {
    flex: 1,
  },
  numCell: {
    width: 56,
    textAlign: 'right',
  },
  numCellWide: {
    width: 78,
    textAlign: 'right',
  },
  empty: {
    paddingHorizontal: layout.screenPadding,
    paddingVertical: spacing.lg,
  },
});
