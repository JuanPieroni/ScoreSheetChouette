/**
 * Fila de la lista de sesiones. Lee como un extracto bancario:
 * fecha y meta a la izquierda, puntos en columna monoespaciada a la derecha.
 */

import { memo } from 'react';
import { Pressable, StyleSheet, View } from 'react-native';

import { borderWidths, colors, layout, spacing, toneColor } from '../theme/theme';
import { formatDateShort, formatDuration, formatSigned } from '../utils/format';
import AppText, { tabularNumbers } from './ui/AppText';

function SessionRow({ session, onPress }) {
  const tone = toneColor(session.points);
  const meta = [formatDateShort(session.date)];
  if (session.durationMin) meta.push(formatDuration(session.durationMin));

  return (
    <Pressable
      accessibilityRole="button"
      accessibilityLabel={`Sesión del ${formatDateShort(session.date)}, ${formatSigned(
        session.points
      )} puntos`}
      onPress={() => onPress(session)}
      style={({ pressed }) => [styles.row, pressed ? styles.rowPressed : null]}
    >
      <View style={styles.left}>
        <AppText variant="body" style={tabularNumbers}>
          {meta.join('  •  ')}
        </AppText>
        {session.notes ? (
          <AppText variant="bodySm" numberOfLines={1} style={styles.notes}>
            {session.notes}
          </AppText>
        ) : null}
      </View>

      <View style={styles.right}>
        <AppText variant="metricLg" color={tone} style={tabularNumbers}>
          {formatSigned(session.points)}
        </AppText>
        {session.stakes ? (
          <AppText variant="label" style={styles.stakes}>
            {session.stakes}
          </AppText>
        ) : null}
      </View>
    </Pressable>
  );
}

const styles = StyleSheet.create({
  row: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    minHeight: layout.rowMinHeight,
    paddingHorizontal: layout.screenPadding,
    paddingVertical: spacing.md,
    borderBottomWidth: borderWidths.hairline,
    borderBottomColor: colors.borderSubtle,
    gap: spacing.md,
  },
  rowPressed: {
    backgroundColor: colors.surfaceAlt,
  },
  left: {
    flex: 1,
    gap: 2,
  },
  notes: {
    color: colors.textMuted,
  },
  right: {
    alignItems: 'flex-end',
    gap: 2,
  },
  stakes: {
    color: colors.textMuted,
  },
});

export default memo(SessionRow);
