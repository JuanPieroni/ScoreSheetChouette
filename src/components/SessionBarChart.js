/**
 * Grafico de barras: una barra por sesion, verde/roja segun resultado.
 */

import { useMemo, useState } from 'react';
import { StyleSheet, View } from 'react-native';
import { BarChart } from 'react-native-gifted-charts';

import { colors, layout, radii, spacing } from '../theme/theme';
import { formatDateShort, formatNumber, formatSigned } from '../utils/format';
import { computeChartScale } from '../utils/stats';
import AppText, { tabularNumbers } from './ui/AppText';

const CHART_HEIGHT = 190;
const MAX_BARS = 60;

export default function SessionBarChart({ sessions, emptyMessage }) {
  const [width, setWidth] = useState(0);

  const data = useMemo(() => {
    const slice = sessions.length > MAX_BARS ? sessions.slice(-MAX_BARS) : sessions;
    return slice.map((s) => ({
      value: Math.abs(s.points),
      frontColor: s.points >= 0 ? colors.positive : colors.negative,
      date: s.date,
      points: s.points,
    }));
  }, [sessions]);

  const scale = useMemo(
    () => computeChartScale(data.map((d) => d.value)),
    [data]
  );

  if (!sessions.length) {
    return (
      <View style={styles.empty}>
        <AppText variant="bodySm" style={styles.emptyText}>{emptyMessage}</AppText>
      </View>
    );
  }

  const barWidth = width > 0 ? Math.max(3, Math.floor((width - 32) / data.length) - 2) : 6;

  return (
    <View>
      <View
        style={styles.chartWrapper}
        onLayout={(e) => setWidth(e.nativeEvent.layout.width)}
      >
        {width > 0 ? (
          <BarChart
            data={data}
            width={width - spacing.xs * 2}
            height={CHART_HEIGHT}
            barWidth={barWidth}
            barBorderRadius={1}
            noOfSections={scale.noOfSections}
            maxValue={scale.maxValue}
            stepValue={scale.stepValue}
            hideYAxisText
            yAxisColor="transparent"
            xAxisColor={colors.border}
            xAxisThickness={1}
            hideRules
            disableScroll
            initialSpacing={2}
            spacing={2}
            renderTooltip={(item) => (
              <View style={styles.tooltip}>
                <AppText variant="label">{formatDateShort(item.date)}</AppText>
                <AppText variant="metricSm" color={item.points >= 0 ? colors.positive : colors.negative} style={tabularNumbers}>
                  {formatSigned(item.points)}
                </AppText>
              </View>
            )}
          />
        ) : null}
      </View>
      <View style={styles.axisRow}>
        <AppText variant="metricSm">{formatDateShort(sessions[0].date)}</AppText>
        <AppText variant="metricSm">{`${formatNumber(sessions.length)} sesiones`}</AppText>
        <AppText variant="metricSm">{formatDateShort(sessions[sessions.length - 1].date)}</AppText>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  chartWrapper: {
    paddingHorizontal: spacing.xs,
    overflow: 'hidden',
  },
  axisRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    paddingHorizontal: layout.screenPadding,
    marginTop: spacing.sm,
  },
  empty: {
    marginHorizontal: layout.screenPadding,
    paddingVertical: spacing.xxl,
    borderWidth: StyleSheet.hairlineWidth,
    borderColor: colors.borderSubtle,
    borderRadius: radii.sm,
    alignItems: 'center',
  },
  emptyText: {
    textAlign: 'center',
    maxWidth: 240,
  },
  tooltip: {
    backgroundColor: colors.surface,
    borderWidth: StyleSheet.hairlineWidth,
    borderColor: colors.border,
    borderRadius: radii.sm,
    paddingVertical: spacing.sm,
    paddingHorizontal: spacing.md,
    gap: 2,
  },
});
