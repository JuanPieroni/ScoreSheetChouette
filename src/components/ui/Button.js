/** Boton rectangular (sin pill), en variantes primary / secondary / danger. */

import { ActivityIndicator, Pressable, StyleSheet, View } from 'react-native';

import { borderWidths, colors, radii, spacing, textStyles } from '../../theme/theme';
import AppText from './AppText';

const VARIANTS = {
  primary: {
    background: colors.accent,
    pressed: '#02A833',
    text: colors.accentContrast,
    border: 'transparent',
  },
  secondary: {
    background: 'transparent',
    pressed: colors.surface,
    text: colors.text,
    border: colors.border,
  },
  danger: {
    background: 'transparent',
    pressed: 'rgba(255, 56, 0, 0.12)',
    text: colors.negative,
    border: colors.negative,
  },
};

export default function Button({
  label,
  onPress,
  variant = 'primary',
  disabled = false,
  loading = false,
  fullWidth = true,
  icon = null,
  style,
}) {
  const tokens = VARIANTS[variant] || VARIANTS.primary;
  const isInactive = disabled || loading;

  return (
    <Pressable
      accessibilityRole="button"
      accessibilityState={{ disabled: isInactive, busy: loading }}
      accessibilityLabel={label}
      disabled={isInactive}
      onPress={onPress}
      style={({ pressed }) => [
        styles.base,
        {
          backgroundColor: pressed && !isInactive ? tokens.pressed : tokens.background,
          borderColor: tokens.border,
        },
        fullWidth ? styles.fullWidth : null,
        isInactive ? styles.inactive : null,
        style,
      ]}
    >
      {loading ? (
        <ActivityIndicator color={tokens.text} size="small" />
      ) : (
        <View style={styles.content}>
          {icon}
          <AppText style={[textStyles.button, { color: tokens.text }]}>{label}</AppText>
        </View>
      )}
    </Pressable>
  );
}

const styles = StyleSheet.create({
  base: {
    minHeight: 50,
    alignItems: 'center',
    justifyContent: 'center',
    borderRadius: radii.sm,
    borderWidth: borderWidths.hairline,
    paddingHorizontal: spacing.lg,
  },
  fullWidth: {
    alignSelf: 'stretch',
  },
  content: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.sm,
  },
  inactive: {
    opacity: 0.45,
  },
});
