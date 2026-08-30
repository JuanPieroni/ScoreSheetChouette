/** Contenedor de pantalla: fondo, safe area y titulo opcional. */

import { StyleSheet, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { colors, layout, spacing } from '../../theme/theme';
import AppText from './AppText';

export default function Screen({ title, subtitle, headerRight, children, edgeToEdge = false }) {
  const insets = useSafeAreaInsets();

  return (
    <View style={[styles.root, { paddingTop: insets.top }]}>
      {title ? (
        <View style={[styles.header, edgeToEdge ? styles.headerPadded : null]}>
          <View style={styles.headerText}>
            <AppText variant="screenTitle">{title}</AppText>
            {subtitle ? (
              <AppText variant="bodySm" style={styles.subtitle}>
                {subtitle}
              </AppText>
            ) : null}
          </View>
          {headerRight}
        </View>
      ) : null}
      <View style={styles.body}>{children}</View>
    </View>
  );
}

const styles = StyleSheet.create({
  root: {
    flex: 1,
    backgroundColor: colors.bg,
  },
  header: {
    flexDirection: 'row',
    alignItems: 'flex-end',
    justifyContent: 'space-between',
    paddingHorizontal: layout.screenPadding,
    paddingTop: spacing.md,
    paddingBottom: spacing.md,
  },
  headerPadded: {
    borderBottomWidth: StyleSheet.hairlineWidth,
    borderBottomColor: colors.borderSubtle,
  },
  headerText: {
    flex: 1,
  },
  subtitle: {
    marginTop: 2,
  },
  body: {
    flex: 1,
  },
});
