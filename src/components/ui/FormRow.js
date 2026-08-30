/**
 * Fila de formulario: label persistente a la izquierda, control a la derecha.
 * Se usa como wrapper tanto para inputs de texto como para el selector de fecha.
 */

import { Pressable, StyleSheet, TextInput, View } from 'react-native';

import { borderWidths, colors, fonts, layout, spacing } from '../../theme/theme';
import AppText from './AppText';

export function FormRow({ label, children, onPress, error, align = 'center' }) {
  const Container = onPress ? Pressable : View;

  return (
    <View>
      <Container
        onPress={onPress}
        accessibilityRole={onPress ? 'button' : undefined}
        accessibilityLabel={onPress ? label : undefined}
        style={({ pressed } = {}) => [
          styles.row,
          align === 'top' ? styles.rowTop : null,
          pressed ? styles.rowPressed : null,
        ]}
      >
        <AppText variant="label" style={styles.label}>
          {label}
        </AppText>
        <View style={styles.control}>{children}</View>
      </Container>
      {error ? (
        <AppText variant="bodySm" color={colors.negative} style={styles.error}>
          {error}
        </AppText>
      ) : null}
    </View>
  );
}

/** Input de texto con la tipografia y colores del tema. */
export function RowInput({ mono = false, align = 'right', style, ...props }) {
  return (
    <TextInput
      placeholderTextColor={colors.textMuted}
      selectionColor={colors.accent}
      style={[
        styles.input,
        { textAlign: align, fontFamily: mono ? fonts.monoRegular : fonts.sansRegular },
        style,
      ]}
      {...props}
    />
  );
}

const styles = StyleSheet.create({
  row: {
    flexDirection: 'row',
    alignItems: 'center',
    minHeight: layout.rowMinHeight,
    paddingHorizontal: layout.screenPadding,
    borderBottomWidth: borderWidths.hairline,
    borderBottomColor: colors.borderSubtle,
    gap: spacing.md,
  },
  rowTop: {
    alignItems: 'flex-start',
    paddingTop: spacing.md,
    paddingBottom: spacing.md,
  },
  rowPressed: {
    backgroundColor: colors.surfaceAlt,
  },
  label: {
    width: 88,
  },
  control: {
    flex: 1,
  },
  input: {
    color: colors.text,
    fontSize: 15,
    paddingVertical: spacing.sm,
    minHeight: 36,
  },
  error: {
    paddingHorizontal: layout.screenPadding,
    paddingTop: spacing.xs,
  },
});

export default FormRow;
