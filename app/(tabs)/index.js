/**
 * Resumen: metrica principal, curva de varianza y grid de metricas.
 * Toda la estadistica sale de utils/stats sobre las sesiones en memoria.
 */

import { useMemo, useState } from 'react';
import { RefreshControl, ScrollView, StyleSheet, View } from 'react-native';

import BreakdownTable from '../../src/components/BreakdownTable';
import DistributionChart from '../../src/components/DistributionChart';
import SessionBarChart from '../../src/components/SessionBarChart';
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
  formatNumber,
  formatPercent,
  formatSigned,
  formatStreak,
} from '../../src/utils/format';
import {
  computeStats,
  filterByCount,
  sortSessions,
  stakesBreakdown,
} from '../../src/utils/stats';

const RANGE_OPTIONS = [
  { value: 10, label: strings.common.last10 },
  { value: 25, label: strings.common.last25 },
  { value: 50, label: strings.common.last50 },
  { value: null, label: strings.common.all },
];

const CHART_OPTIONS = [
  { value: 'variance', label: 'Varianza' },
  { value: 'bars', label: 'Barras' },
  { value: 'dist', label: 'Distrib.' },
];

export default function DashboardScreen() {
  const { sessions, isLoading, refresh } = useSessions();
  const [rangeDays, setRangeDays] = useState(null);
  const [chartType, setChartType] = useState('variance');

  const scoped = useMemo(() => filterByCount(sessions, rangeDays), [sessions, rangeDays]);
  const stats = useMemo(() => computeStats(scoped), [scoped]);
  const byStakes = useMemo(() => stakesBreakdown(scoped), [scoped]);
  const sortedScoped = useMemo(() => sortSessions(scoped), [scoped]);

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
            <View style={styles.hero}>
              <AppText variant="label">{strings.dashboard.totalLabel}</AppText>
              <AppText variant="metricHero" color={totalTone} style={tabularNumbers}>
                {formatSigned(stats.total)}
              </AppText>
              <AppText variant="metricSm">
                {strings.dashboard.subtitleSessions(stats.count)}
              </AppText>
            </View>

            <SectionLabel style={styles.sectionSpaced}>
              {strings.dashboard.chartTitle}
            </SectionLabel>
            <View style={styles.chartSelectorRow}>
              <SegmentedControl
                options={CHART_OPTIONS}
                value={chartType}
                onChange={setChartType}
                size="sm"
              />
            </View>
            {chartType === 'variance' && (
              <VarianceChart cumulative={stats.cumulative} emptyMessage={strings.dashboard.chartEmpty} />
            )}
            {chartType === 'bars' && (
              <SessionBarChart sessions={sortedScoped} emptyMessage={strings.dashboard.chartEmpty} />
            )}
            {chartType === 'dist' && (
              <DistributionChart sessions={sortedScoped} emptyMessage={strings.dashboard.chartEmpty} />
            )}

            <SectionLabel style={styles.sectionSpaced}>
              {strings.dashboard.statsTitle}
            </SectionLabel>
            <View style={styles.grid}>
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
                hint={`${stats.wins}W · ${stats.losses}L${stats.pushes ? ` · ${stats.pushes}=` : ''}`}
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
                label={strings.stats.sessions}
                value={formatNumber(stats.count)}
                hint={rangeDays ? `últimas ${rangeDays} sesiones` : 'historial completo'}
              />
            </View>

            {stats.confidence ? (
              <View style={styles.confidence}>
                <AppText variant="label">{strings.dashboard.confidenceTitle}</AppText>
                <AppText variant="metricMd" color={colors.accent} style={[styles.confidenceValue, tabularNumbers]}>
                  {`${formatSigned(stats.confidence.low, 1)}  …  ${formatSigned(stats.confidence.high, 1)}`}
                </AppText>
                <AppText variant="bodySm">{strings.dashboard.confidenceHelp}</AppText>
              </View>
            ) : null}

            <SectionLabel style={styles.sectionSpaced}>
              {strings.dashboard.breakdownStakes}
            </SectionLabel>
            <BreakdownTable rows={byStakes} />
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
  chartSelectorRow: {
    paddingHorizontal: layout.screenPadding,
    marginBottom: spacing.md,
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
