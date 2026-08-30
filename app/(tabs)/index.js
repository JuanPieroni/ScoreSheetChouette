/**
 * Resumen: metrica principal, curva de varianza y grid de metricas.
 * Toda la estadistica sale de utils/stats sobre las sesiones en memoria.
 */

import { useMemo, useState } from 'react';
import { RefreshControl, ScrollView, StyleSheet, View } from 'react-native';

import BreakdownTable from '../../src/components/BreakdownTable';
import VarianceChart from '../../src/components/VarianceChart';
import AppText, { tabularNumbers } from '../../src/components/ui/AppText';
import EmptyState from '../../src/components/ui/EmptyState';
import Screen from '../../src/components/ui/Screen';
import SectionLabel from '../../src/components/ui/SectionLabel';
import SegmentedControl from '../../src/components/ui/SegmentedControl';
import StatTile from '../../src/components/ui/StatTile';
import strings from '../../src/constants/strings';
import { useSessions } from '../../src/store/SessionsProvider';
import { borderWidths, colors, layout, radii, spacing, toneColor } from '../../src/theme/theme';
import {
  formatDuration,
  formatHours,
  formatNumber,
  formatPercent,
  formatSigned,
  formatStreak,
} from '../../src/utils/format';
import {
  computeStats,
  filterByDays,
  stakesBreakdown,
  weekdayBreakdown,
} from '../../src/utils/stats';

const RANGE_OPTIONS = [
  { value: 30, label: strings.common.days30 },
  { value: 90, label: strings.common.days90 },
  { value: 365, label: strings.common.days365 },
  { value: null, label: strings.common.all },
];

export default function DashboardScreen() {
  const { sessions, isLoading, refresh } = useSessions();
  const [rangeDays, setRangeDays] = useState(null);

  const scoped = useMemo(() => filterByDays(sessions, rangeDays), [sessions, rangeDays]);
  const stats = useMemo(() => computeStats(scoped), [scoped]);
  const byStakes = useMemo(() => stakesBreakdown(scoped), [scoped]);
  const byWeekday = useMemo(() => weekdayBreakdown(scoped), [scoped]);

  const totalTone = toneColor(stats.total);

  return (
    <Screen title={strings.dashboard.title}>
      <ScrollView
        contentContainerStyle={styles.content}
        refreshControl={
          <RefreshControl
            refreshing={isLoading}
            onRefresh={refresh}
            tintColor={colors.accent}
            colors={[colors.accent]}
          />
        }
      >
        <View style={styles.rangeRow}>
          <SegmentedControl
            options={RANGE_OPTIONS}
            value={rangeDays}
            onChange={setRangeDays}
            size="sm"
          />
        </View>

        {sessions.length === 0 && !isLoading ? (
          <EmptyState title={strings.dashboard.empty} hint={strings.dashboard.emptyHint} />
        ) : (
          <>
            {/* Metrica principal */}
            <View style={styles.hero}>
              <AppText variant="label">{strings.dashboard.totalLabel}</AppText>
              <AppText variant="metricHero" color={totalTone} style={tabularNumbers}>
                {formatSigned(stats.total)}
              </AppText>
              <AppText variant="metricSm">
                {strings.dashboard.subtitleSessions(stats.count)}
                {stats.minutesPlayed > 0 ? ` · ${formatHours(stats.minutesPlayed)}` : ''}
              </AppText>
            </View>

            {/* Curva de varianza */}
            <SectionLabel>{strings.dashboard.chartTitle}</SectionLabel>
            <VarianceChart
              cumulative={stats.cumulative}
              emptyMessage={strings.dashboard.chartEmpty}
            />

            {/* Grid de metricas */}
            <SectionLabel style={styles.sectionSpaced}>
              {strings.dashboard.statsTitle}
            </SectionLabel>
            <View style={styles.grid}>
              <StatTile
                label={strings.stats.pointsPerHour}
                value={stats.pointsPerHour === null ? '—' : formatSigned(stats.pointsPerHour, 1)}
                tone={stats.pointsPerHour === null ? colors.text : toneColor(stats.pointsPerHour)}
                hint={
                  stats.minutesPlayed > 0
                    ? `${formatPercent(stats.durationCoverage * 100)} con duración`
                    : 'cargá duración'
                }
              />
              <StatTile
                label={strings.stats.avg}
                value={formatSigned(stats.avg, 1)}
                tone={toneColor(stats.avg)}
                hint={`mediana ${formatSigned(stats.median)}`}
              />
              <StatTile
                label={strings.stats.stdDev}
                value={stats.stdDev === null ? '—' : formatNumber(stats.stdDev, 1)}
                hint="volatilidad por sesión"
              />
              <StatTile
                label={strings.stats.maxDrawdown}
                value={formatSigned(stats.maxDrawdown)}
                tone={stats.maxDrawdown < 0 ? colors.negative : colors.text}
                hint="peor caída desde un pico"
              />
              <StatTile
                label={strings.stats.winRate}
                value={formatPercent(stats.winRate, 0)}
                tone={stats.winRate >= 50 ? colors.positive : colors.negative}
                hint={`${stats.wins}W · ${stats.losses}L${
                  stats.pushes ? ` · ${stats.pushes}=` : ''
                }`}
              />
              <StatTile
                label={strings.stats.currentStreak}
                value={formatStreak(stats.currentStreak)}
                tone={toneColor(stats.currentStreak)}
                hint={`récord ${stats.longestWin}W / ${stats.longestLoss}L`}
              />
              <StatTile
                label={strings.stats.best}
                value={formatSigned(stats.best)}
                tone={colors.positive}
                hint={`prom. ganada ${formatSigned(stats.avgWin, 0)}`}
              />
              <StatTile
                label={strings.stats.worst}
                value={formatSigned(stats.worst)}
                tone={colors.negative}
                hint={`prom. perdida ${formatSigned(stats.avgLoss, 0)}`}
              />
              <StatTile
                label={strings.stats.hoursPlayed}
                value={formatHours(stats.minutesPlayed)}
                hint={
                  stats.count > 0 && stats.minutesPlayed > 0
                    ? `sesión típica ${formatDuration(stats.minutesPlayed / stats.count)}`
                    : undefined
                }
              />
              <StatTile
                label={strings.stats.sessions}
                value={formatNumber(stats.count)}
                hint={rangeDays ? `últimos ${rangeDays} días` : 'historial completo'}
              />
            </View>

            {/* Intervalo de confianza */}
            {stats.confidence ? (
              <View style={styles.confidence}>
                <AppText variant="label">{strings.dashboard.confidenceTitle}</AppText>
                <AppText variant="metricMd" style={[styles.confidenceValue, tabularNumbers]}>
                  {`${formatSigned(stats.confidence.low, 1)}  …  ${formatSigned(
                    stats.confidence.high,
                    1
                  )}`}
                </AppText>
                <AppText variant="bodySm">{strings.dashboard.confidenceHelp}</AppText>
              </View>
            ) : null}

            {/* Desgloses */}
            <SectionLabel style={styles.sectionSpaced}>
              {strings.dashboard.breakdownStakes}
            </SectionLabel>
            <BreakdownTable rows={byStakes} />

            <SectionLabel style={styles.sectionSpaced}>
              {strings.dashboard.breakdownWeekday}
            </SectionLabel>
            <BreakdownTable rows={byWeekday} />
          </>
        )}
      </ScrollView>
    </Screen>
  );
}

const styles = StyleSheet.create({
  content: {
    paddingBottom: spacing.xxl,
  },
  rangeRow: {
    paddingHorizontal: layout.screenPadding,
    paddingBottom: spacing.xl,
  },
  hero: {
    paddingHorizontal: layout.screenPadding,
    paddingBottom: spacing.xl,
    gap: 2,
  },
  sectionSpaced: {
    marginTop: spacing.xxl,
  },
  grid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: spacing.sm,
    paddingHorizontal: layout.screenPadding,
  },
  confidence: {
    marginTop: spacing.xxl,
    marginHorizontal: layout.screenPadding,
    padding: spacing.lg,
    borderWidth: borderWidths.hairline,
    borderColor: colors.border,
    borderRadius: radii.sm,
    backgroundColor: colors.surfaceAlt,
    gap: spacing.xs,
  },
  confidenceValue: {
    marginBottom: spacing.xs,
  },
});
