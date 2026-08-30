/**
 * Formulario de sesion (alta y edicion).
 * El input de puntos es el foco: display grande tipo calculadora y un
 * segmentado Gane/Perdi que define el signo, para no tener que tipear el "-".
 */

import DateTimePicker from '@react-native-community/datetimepicker';
import * as Haptics from 'expo-haptics';
import { useCallback, useMemo, useState } from 'react';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import {
  Alert,
  KeyboardAvoidingView,
  Platform,
  Pressable,
  ScrollView,
  StyleSheet,
  View,
} from 'react-native';

import strings from '../constants/strings';
import { borderWidths, colors, layout, radii, spacing } from '../theme/theme';
import { dateToISO, formatDateLong, isoToDate, todayISO } from '../utils/format';
import AppText, { tabularNumbers } from './ui/AppText';
import Button from './ui/Button';
import { FormRow, RowInput } from './ui/FormRow';
import SegmentedControl from './ui/SegmentedControl';

const RESULT_OPTIONS = [
  { value: 'win', label: strings.form.resultWin, tone: colors.positive },
  { value: 'loss', label: strings.form.resultLoss, tone: colors.negative },
];

/** Solo digitos y un separador decimal, siempre sin signo (lo define el segmentado). */
function sanitizePoints(text) {
  return text.replace(/[^0-9.,]/g, '').replace(',', '.').replace(/(\..*)\./g, '$1');
}

function buildInitialState(session) {
  if (!session) {
    return { result: 'win', points: '', date: todayISO(), stakes: '', duration: '', notes: '' };
  }
  return {
    result: session.points < 0 ? 'loss' : 'win',
    points: String(Math.abs(session.points)),
    date: session.date,
    stakes: session.stakes || '',
    duration: session.durationMin ? String(session.durationMin) : '',
    notes: session.notes || '',
  };
}

export default function SessionForm({ session = null, onSubmit, onDelete, submitLabel }) {
  const insets = useSafeAreaInsets();
  const [form, setForm] = useState(() => buildInitialState(session));
  const [errors, setErrors] = useState({});
  const [isSaving, setIsSaving] = useState(false);
  const [isPickerOpen, setIsPickerOpen] = useState(false);

  const tone = form.result === 'win' ? colors.positive : colors.negative;
  const setField = useCallback((field, value) => {
    setForm((prev) => ({ ...prev, [field]: value }));
    setErrors((prev) => (prev[field] ? { ...prev, [field]: null } : prev));
  }, []);

  const parsedPoints = useMemo(() => {
    const value = Number(form.points);
    return Number.isFinite(value) ? value : null;
  }, [form.points]);

  const isValid = parsedPoints !== null && parsedPoints > 0;

  const handleDateChange = (event, selectedDate) => {
    // En Android el dialogo se cierra solo; en iOS queda abierto hasta confirmar.
    if (Platform.OS === 'android') setIsPickerOpen(false);
    if (event.type === 'dismissed' || !selectedDate) return;
    setField('date', dateToISO(selectedDate));
  };

  const handleSubmit = async () => {
    if (!isValid) {
      setErrors({ points: strings.form.errorPoints });
      return;
    }

    setIsSaving(true);
    try {
      const signedPoints = form.result === 'loss' ? -Math.abs(parsedPoints) : Math.abs(parsedPoints);
      await onSubmit({
        date: form.date,
        points: signedPoints,
        stakes: form.stakes,
        durationMin: form.duration ? Number(form.duration) : null,
        notes: form.notes,
      });
      Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success).catch(() => {});
      if (!session) setForm(buildInitialState(null));
    } catch (error) {
      Alert.alert(strings.common.error, error?.message || 'No se pudo guardar la sesión.');
    } finally {
      setIsSaving(false);
    }
  };

  const handleDelete = () => {
    Alert.alert(strings.sessions.deleteTitle, strings.sessions.deleteMessage, [
      { text: strings.common.cancel, style: 'cancel' },
      { text: strings.common.delete, style: 'destructive', onPress: onDelete },
    ]);
  };

  return (
    <KeyboardAvoidingView
      style={styles.root}
      behavior={Platform.OS === 'ios' ? 'padding' : undefined}
    >
      <ScrollView
        style={styles.scroll}
        contentContainerStyle={styles.scrollContent}
        keyboardShouldPersistTaps="handled"
      >
        {/* Display de puntos */}
        <View style={styles.hero}>
          <AppText variant="label">{strings.form.pointsLabel}</AppText>
          <View style={styles.heroInputRow}>
            <AppText variant="metricHero" color={tone} style={styles.heroSign}>
              {form.result === 'loss' ? '−' : '+'}
            </AppText>
            <RowInput
              mono
              align="left"
              value={form.points}
              onChangeText={(text) => setField('points', sanitizePoints(text))}
              keyboardType="numeric"
              placeholder="0"
              autoFocus={!session}
              accessibilityLabel={strings.form.pointsLabel}
              style={[styles.heroInput, tabularNumbers, { color: tone }]}
            />
          </View>
          {errors.points ? (
            <AppText variant="bodySm" color={colors.negative}>
              {errors.points}
            </AppText>
          ) : null}
        </View>

        <View style={styles.resultSelector}>
          <SegmentedControl
            options={RESULT_OPTIONS}
            value={form.result}
            onChange={(value) => setField('result', value)}
          />
        </View>

        {/* Campos secundarios */}
        <View style={styles.fields}>
          <FormRow label={strings.form.dateLabel} onPress={() => setIsPickerOpen(true)}>
            <View style={styles.dateValue}>
              <AppText variant="mono">{formatDateLong(form.date)}</AppText>
            </View>
          </FormRow>

          <FormRow label={strings.form.stakesLabel}>
            <RowInput
              value={form.stakes}
              onChangeText={(text) => setField('stakes', text)}
              placeholder={strings.form.stakesPlaceholder}
              autoCapitalize="none"
              accessibilityLabel={strings.form.stakesLabel}
            />
          </FormRow>

          <FormRow label={strings.form.durationLabel}>
            <RowInput
              mono
              value={form.duration}
              onChangeText={(text) => setField('duration', text.replace(/[^0-9]/g, ''))}
              placeholder={strings.form.durationPlaceholder}
              keyboardType="number-pad"
              accessibilityLabel={strings.form.durationLabel}
            />
          </FormRow>

          <FormRow label={strings.form.notesLabel} align="top">
            <RowInput
              align="left"
              value={form.notes}
              onChangeText={(text) => setField('notes', text)}
              placeholder={strings.form.notesPlaceholder}
              multiline
              numberOfLines={3}
              style={styles.notesInput}
              accessibilityLabel={strings.form.notesLabel}
            />
          </FormRow>
        </View>

        {onDelete ? (
          <View style={styles.dangerZone}>
            <Button label={strings.form.delete} variant="danger" onPress={handleDelete} />
          </View>
        ) : null}
      </ScrollView>

      {/* Accion fija al pie */}
      <View style={[styles.footer, { paddingBottom: Math.max(layout.screenPadding, insets.bottom) }]}>
        <Button
          label={submitLabel || strings.form.save}
          onPress={handleSubmit}
          disabled={!isValid}
          loading={isSaving}
        />
      </View>

      {isPickerOpen ? (
        <>
          <DateTimePicker
            value={isoToDate(form.date)}
            mode="date"
            display={Platform.OS === 'ios' ? 'inline' : 'default'}
            maximumDate={new Date()}
            onChange={handleDateChange}
            themeVariant="dark"
          />
          {Platform.OS === 'ios' ? (
            <Pressable style={styles.pickerDone} onPress={() => setIsPickerOpen(false)}>
              <AppText variant="button" color={colors.accent}>
                {strings.common.ok}
              </AppText>
            </Pressable>
          ) : null}
        </>
      ) : null}
    </KeyboardAvoidingView>
  );
}

const styles = StyleSheet.create({
  root: {
    flex: 1,
    backgroundColor: colors.bg,
  },
  scroll: {
    flex: 1,
  },
  scrollContent: {
    paddingBottom: spacing.xl,
  },
  hero: {
    alignItems: 'center',
    paddingTop: spacing.xl,
    paddingBottom: spacing.lg,
    gap: spacing.xs,
  },
  heroInputRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
  },
  heroSign: {
    marginRight: spacing.xs,
  },
  heroInput: {
    fontSize: 44,
    lineHeight: 52,
    minWidth: 120,
    maxWidth: 220,
    paddingVertical: 0,
    fontWeight: '700',
  },
  resultSelector: {
    paddingHorizontal: layout.screenPadding,
    paddingBottom: spacing.xl,
  },
  fields: {
    borderTopWidth: borderWidths.hairline,
    borderTopColor: colors.border,
  },
  dateValue: {
    alignItems: 'flex-end',
  },
  notesInput: {
    minHeight: 72,
    textAlignVertical: 'top',
  },
  dangerZone: {
    paddingHorizontal: layout.screenPadding,
    paddingTop: spacing.xxl,
  },
  footer: {
    paddingTop: layout.screenPadding,
    paddingHorizontal: layout.screenPadding,
    paddingBottom: layout.screenPadding,
    borderTopWidth: borderWidths.hairline,
    borderTopColor: colors.border,
    backgroundColor: colors.bg,
  },
  pickerDone: {
    alignSelf: 'center',
    paddingVertical: spacing.md,
    paddingHorizontal: spacing.xl,
    borderWidth: borderWidths.hairline,
    borderColor: colors.border,
    borderRadius: radii.sm,
    marginBottom: spacing.md,
  },
});
