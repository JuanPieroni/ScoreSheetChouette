/** Fila tocable de la pantalla de ajustes: icono, texto, chevron. */

import { Ionicons } from '@expo/vector-icons';
import { Pressable, StyleSheet, View } from 'react-native';

import { borderWidths, colors, layout, spacing } from '../../theme/theme';
import AppText from './AppText';

export default function ListRowButton({
  icon,
  label,
  hint,
  onPress,
  tone = colors.text,
  disabled = false,
  showChevron = true,
}) {
  return (
    <Pressable
      accessibilityRole="button"
      accessibilityLabel={label}
      accessibilityHint={hint}
      accessibilityState={{ disabled }}
      disabled={disabled}
      onPress={onPress}
      style={({ pressed }) => [
        styles.row,
        pressed ? styles.rowPressed : null,
        disabled ? styles.rowDisabled : null,
      ]}
    >
      {icon ? <Ionicons name={icon} size={18} color={tone} style={styles.icon} /> : null}
      <View style={styles.text}>
        <AppText variant="body" color={tone}>
          {label}
        </AppText>
        {hint ? (
          <AppText variant="bodySm" style={styles.hint}>
            {hint}
          </AppText>
        ) : null}
      </View>
      {showChevron ? <Ionicons name="chevron-forward" size={16} color={colors.textMuted} /> : null}
    </Pressable>
  );
}

const styles = StyleSheet.create({
  row: {
    flexDirection: 'row',
    alignItems: 'center',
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
  rowDisabled: {
    opacity: 0.45,
  },
  icon: {
    width: 20,
    textAlign: 'center',
  },
  text: {
    flex: 1,
    gap: 2,
  },
  hint: {
    color: colors.textMuted,
  },
});
