/**
 * Grafico de linea con puntos: resultado por sesion en orden cronologico.
 */

import { useMemo, useState } from 'react';
import { StyleSheet, View } from 'react-native';
import { LineChart } from 'react-native-gifted-charts';

import { colors, layout, radii, spacing } from '../theme/theme';
import { formatDateShort, formatNumber, formatSigned } from '../utils/format';
import { computeChartScale } from '../utils/stats';
import AppText, { tabularNumbers } from './ui/AppText';

const CHART_HEIGHT = 190;

export default function DistributionChart({ sessions, emptyMessage }) {
  const [width, setWidth] = useState(0);

  const data = useMemo(() =>
    sessions.map((s) => ({
      value: s.points,
      date: s.date,
      dataPointColor: s.points >= 0 ? colors.positive : colors.negative,
    })),
    [sessions]
  );

  const scale = useMemo(
    () => computeChartScale(sessions.map((s) => s.points)),
    [sessions]
  );

  if (sessions.length < 2) {
    return (
      <View style={styles.empty}>
        <AppText variant="bodySm" style={styles.emptyText}>{emptyMessage}</AppText>
      </View>
    );
  }

  return (
    <View>
      <View
        style={styles.chartWrapper}
        onLayout={(e) => setWidth(e.nativeEvent.layout.width)}
      >
        {width > 0 ? (
          <LineChart
            data={data}
            width={width}
            height={CHART_HEIGHT}
            adjustToWidth
            initialSpacing={0}
            endSpacing={0}
            disableScroll
            color={colors.accent}
            thickness={2}
            showDataPoints
            dataPointsRadius={3}
            dataPointsColor={colors.accent}
            customDataPoint={(item) => (
              <View style={[styles.dot, { backgroundColor: item.dataPointColor }]} />
            )}
            hideYAxisText
            yAxisColor="transparent"
            xAxisColor={colors.border}
            xAxisThickness={1}
            hideRules
            stepValue={scale.stepValue}
            maxValue={scale.maxValue}
            noOfSections={scale.noOfSections}
            noOfSectionsBelowXAxis={scale.noOfSectionsBelowXAxis}
            pointerConfig={{
              pointerColor: colors.accent,
              pointerStripColor: colors.border,
              pointerStripWidth: 1,
              pointerStripHeight: CHART_HEIGHT,
              radius: 4,
              pointerLabelWidth: 120,
              pointerLabelHeight: 52,
              activatePointersOnLongPress: true,
              persistPointer: true,
              autoAdjustPointerLabelPosition: true,
              pointerLabelComponent: (items) => {
                const item = items?.[0];
                if (!item) return null;
                return (
                  <View style={styles.tooltip}>
                    <AppText variant="label">{formatDateShort(item.date)}</AppText>
                    <AppText variant="metricSm" color={item.value >= 0 ? colors.positive : colors.negative} style={tabularNumbers}>
                      {formatSigned(item.value)}
                    </AppText>
                  </View>
                );
              },
            }}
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
  dot: {
    width: 6,
    height: 6,
    borderRadius: 3,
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
