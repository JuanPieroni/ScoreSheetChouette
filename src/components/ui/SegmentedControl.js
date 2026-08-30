/** Selector de opciones rectangular, con hairline y sin bordes redondeados. */

import { Pressable, StyleSheet, View } from 'react-native';

import { borderWidths, colors, radii, spacing, textStyles } from '../../theme/theme';
import AppText from './AppText';

/**
 * @param {{ value: any, label: string, tone?: string }[]} options
 */
export default function SegmentedControl({ options, value, onChange, size = 'md', style }) {
  return (
    <View style={[styles.root, style]} accessibilityRole="tablist">
      {options.map((option, index) => {
        const isActive = option.value === value;
        const tone = option.tone || colors.accent;

        return (
          <Pressable
            key={String(option.value)}
            accessibilityRole="tab"
            accessibilityState={{ selected: isActive }}
            accessibilityLabel={option.label}
            onPress={() => onChange(option.value)}
            style={({ pressed }) => [
              styles.segment,
              size === 'sm' ? styles.segmentSm : null,
              index > 0 ? styles.segmentDivider : null,
              isActive ? { backgroundColor: tone } : null,
              pressed && !isActive ? styles.segmentPressed : null,
            ]}
          >
            <AppText
              style={[
                size === 'sm' ? styles.labelSm : textStyles.button,
                { color: isActive ? colors.accentContrast : colors.textSecondary },
              ]}
            >
              {option.label}
            </AppText>
          </Pressable>
        );
      })}
    </View>
  );
}

const styles = StyleSheet.create({
  root: {
    flexDirection: 'row',
    borderWidth: borderWidths.hairline,
    borderColor: colors.border,
    borderRadius: radii.sm,
    overflow: 'hidden',
  },
  segment: {
    flex: 1,
    minHeight: 44,
    alignItems: 'center',
    justifyContent: 'center',
    paddingHorizontal: spacing.sm,
  },
  segmentSm: {
    minHeight: 32,
  },
  segmentDivider: {
    borderLeftWidth: borderWidths.hairline,
    borderLeftColor: colors.border,
  },
  segmentPressed: {
    backgroundColor: colors.surfaceAlt,
  },
  labelSm: {
    ...textStyles.label,
    color: colors.textSecondary,
  },
});
