/** Lista densa de sesiones, agrupada por mes con encabezado sticky. */

import { useRouter } from 'expo-router';
import { useCallback, useMemo } from 'react';
import { SectionList, StyleSheet, View } from 'react-native';

import SessionRow from '../../src/components/SessionRow';
import AppText, { tabularNumbers } from '../../src/components/ui/AppText';
import EmptyState from '../../src/components/ui/EmptyState';
import Screen from '../../src/components/ui/Screen';
import strings from '../../src/constants/strings';
import { useSessions } from '../../src/store/SessionsProvider';
import { borderWidths, colors, layout, spacing, toneColor } from '../../src/theme/theme';
import { formatMonthKey, formatSigned } from '../../src/utils/format';
import { groupByMonth } from '../../src/utils/stats';

export default function SessionsScreen() {
  const { sessions, isLoading, refresh } = useSessions();
  const router = useRouter();

  const sections = useMemo(
    () =>
      groupByMonth(sessions).map((group) => ({
        key: group.monthKey,
        title: formatMonthKey(group.monthKey),
        total: group.total,
        data: group.data,
      })),
    [sessions]
  );

  const handlePress = useCallback(
    (session) => router.push(`/session/${session.id}`),
    [router]
  );

  const renderSectionHeader = useCallback(
    ({ section }) => (
      <View style={styles.sectionHeader}>
        <AppText variant="label">{section.title}</AppText>
        <AppText
          variant="metricMd"
          color={toneColor(section.total)}
          style={tabularNumbers}
        >
          {formatSigned(section.total)}
        </AppText>
      </View>
    ),
    []
  );

  return (
    <Screen
      title={strings.sessions.title}
      subtitle={sessions.length ? strings.dashboard.subtitleSessions(sessions.length) : undefined}
    >
      <SectionList
        sections={sections}
        keyExtractor={(item) => String(item.id)}
        renderItem={({ item }) => <SessionRow session={item} onPress={handlePress} />}
        renderSectionHeader={renderSectionHeader}
        stickySectionHeadersEnabled
        onRefresh={refresh}
        refreshing={isLoading}
        contentContainerStyle={styles.content}
        ListEmptyComponent={
          isLoading ? null : (
            <EmptyState title={strings.sessions.empty} hint={strings.sessions.emptyHint} />
          )
        }
      />
    </Screen>
  );
}

const styles = StyleSheet.create({
  content: {
    paddingBottom: spacing.xxl,
  },
  sectionHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: layout.screenPadding,
    paddingVertical: spacing.sm,
    backgroundColor: colors.surface,
    borderTopWidth: borderWidths.hairline,
    borderBottomWidth: borderWidths.hairline,
    borderTopColor: colors.border,
    borderBottomColor: colors.border,
  },
});
