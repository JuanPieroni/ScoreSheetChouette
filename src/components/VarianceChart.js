/**
 * Curva de varianza: puntos acumulados a lo largo del tiempo.
 * Es el grafico central de la app — muestra subidas, bajadas y drawdowns.
 */

import { useMemo, useState } from 'react';
import { StyleSheet, View } from 'react-native';
import { LineChart } from 'react-native-gifted-charts';

import { colors, fonts, layout, radii, spacing, toneColor } from '../theme/theme';
import { formatDateShort, formatNumber, formatSigned } from '../utils/format';
import { computeChartScale } from '../utils/stats';
import AppText, { tabularNumbers } from './ui/AppText';

const CHART_HEIGHT = 190;
const MAX_POINTS = 180;

/**
 * Reduce la cantidad de puntos dibujados manteniendo el primero, el ultimo
 * y los extremos, para que el grafico siga siendo fluido con historiales largos.
 */
function downsample(series, maxPoints = MAX_POINTS) {
  if (series.length <= maxPoints) return series;

  const stride = Math.ceil(series.length / maxPoints);
  const kept = series.filter((_, index) => index % stride === 0);

  const last = series[series.length - 1];
  if (kept[kept.length - 1] !== last) kept.push(last);

  return kept;
}

export default function VarianceChart({ cumulative, emptyMessage }) {
  const [width, setWidth] = useState(0);

  const series = useMemo(() => downsample(cumulative), [cumulative]);

  const chartData = useMemo(
    () =>
      series.map((point) => ({
        value: point.value,
        date: point.date,
        points: point.points,
      })),
    [series]
  );

  const scale = useMemo(
    () => computeChartScale(series.map((point) => point.value)),
    [series]
  );

  const extremes = useMemo(() => {
    if (!cumulative.length) return { max: 0, min: 0 };
    const values = cumulative.map((point) => point.value);
    return { max: Math.max(...values), min: Math.min(...values) };
  }, [cumulative]);

  if (cumulative.length < 2) {
    return (
      <View style={styles.empty}>
        <AppText variant="bodySm" style={styles.emptyText}>
          {emptyMessage}
        </AppText>
      </View>
    );
  }

  const lineColor = toneColor(cumulative[cumulative.length - 1].value);

  return (
    <View>
      <View style={styles.scaleRow}>
        <AppText variant="metricSm" style={tabularNumbers}>
          {`máx ${formatSigned(extremes.max)}`}
        </AppText>
        <AppText variant="metricSm" style={tabularNumbers}>
          {`mín ${formatSigned(extremes.min)}`}
        </AppText>
      </View>

      <View
        style={styles.chartWrapper}
        onLayout={(event) => setWidth(event.nativeEvent.layout.width)}
      >
        {width > 0 ? (
          <LineChart
            data={chartData}
            width={width}
            height={CHART_HEIGHT}
            adjustToWidth
            initialSpacing={0}
            endSpacing={0}
            disableScroll
            // Linea filosa, sin suavizado: refleja la varianza real sesion a sesion.
            color={lineColor}
            thickness={2}
            hideDataPoints
            areaChart
            startFillColor={lineColor}
            endFillColor={colors.bg}
            startOpacity={0.28}
            endOpacity={0.02}
            // Sin ejes visibles: el eje X hace de linea del cero.
            hideYAxisText
            yAxisColor="transparent"
            xAxisColor={colors.border}
            xAxisThickness={1}
            hideRules
            hideAxesAndRules={false}
            stepValue={scale.stepValue}
            maxValue={scale.maxValue}
            noOfSections={scale.noOfSections}
            noOfSectionsBelowXAxis={scale.noOfSectionsBelowXAxis}
            pointerConfig={{
              pointerColor: lineColor,
              pointerStripColor: colors.border,
              pointerStripWidth: 1,
              pointerStripHeight: CHART_HEIGHT,
              radius: 4,
              pointerLabelWidth: 130,
              pointerLabelHeight: 62,
              activatePointersOnLongPress: true,
              persistPointer: true,
              autoAdjustPointerLabelPosition: true,
              pointerLabelComponent: (items) => {
                const item = items?.[0];
                if (!item) return null;
                return (
                  <View style={styles.tooltip}>
                    <AppText variant="label">{formatDateShort(item.date)}</AppText>
                    <AppText
                      variant="metricMd"
                      color={toneColor(item.value)}
                      style={tabularNumbers}
                    >
                      {formatSigned(item.value)}
                    </AppText>
                    <AppText variant="metricSm" style={tabularNumbers}>
                      {`sesión ${formatSigned(item.points)}`}
                    </AppText>
                  </View>
                );
              },
            }}
          />
        ) : null}
      </View>

      <View style={styles.axisRow}>
        <AppText variant="metricSm">{formatDateShort(cumulative[0].date)}</AppText>
        <AppText variant="metricSm">
          {`${formatNumber(cumulative.length)} sesiones`}
        </AppText>
        <AppText variant="metricSm">
          {formatDateShort(cumulative[cumulative.length - 1].date)}
        </AppText>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  scaleRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    paddingHorizontal: layout.screenPadding,
    marginBottom: spacing.sm,
  },
  // El grafico sangra hasta los bordes: solo un padding minimo para el pointer.
  chartWrapper: {
    paddingLeft: spacing.xs,
    paddingRight: spacing.xs,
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
    fontFamily: fonts.monoRegular,
  },
});
