/** Etiqueta de seccion en versalitas, con linea opcional al costado. */

import { StyleSheet, View } from 'react-native';

import { colors, layout, spacing } from '../../theme/theme';
import AppText from './AppText';

export default function SectionLabel({ children, right = null, style }) {
  return (
    <View style={[styles.root, style]}>
      <AppText variant="label">{children}</AppText>
      <View style={styles.line} />
      {right}
    </View>
  );
}

const styles = StyleSheet.create({
  root: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.sm,
    paddingHorizontal: layout.screenPadding,
    marginBottom: spacing.md,
  },
  line: {
    flex: 1,
    height: StyleSheet.hairlineWidth,
    backgroundColor: colors.borderSubtle,
  },
});
