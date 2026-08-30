/** Estado vacio: solo texto, sin ilustraciones. */

import { StyleSheet, View } from 'react-native';

import { layout, spacing } from '../../theme/theme';
import AppText from './AppText';

export default function EmptyState({ title, hint, children }) {
  return (
    <View style={styles.root}>
      <AppText variant="sectionTitle" style={styles.title}>
        {title}
      </AppText>
      {hint ? (
        <AppText variant="bodySm" style={styles.hint}>
          {hint}
        </AppText>
      ) : null}
      {children}
    </View>
  );
}

const styles = StyleSheet.create({
  root: {
    paddingHorizontal: layout.screenPadding,
    paddingVertical: spacing.xxl,
    alignItems: 'center',
    gap: spacing.sm,
  },
  title: {
    textAlign: 'center',
  },
  hint: {
    textAlign: 'center',
    maxWidth: 280,
  },
});
