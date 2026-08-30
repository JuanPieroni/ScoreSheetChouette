/** Ajustes: respaldo del historial en CSV y borrado total. */

import { useCallback, useState } from 'react';
import { Alert, ScrollView, StyleSheet, View } from 'react-native';

import AppText from '../../src/components/ui/AppText';
import ListRowButton from '../../src/components/ui/ListRowButton';
import Screen from '../../src/components/ui/Screen';
import SectionLabel from '../../src/components/ui/SectionLabel';
import strings from '../../src/constants/strings';
import { exportSessionsToCsv, pickSessionsFromCsv } from '../../src/services/backup';
import { useSessions } from '../../src/store/SessionsProvider';
import { borderWidths, colors, layout, radii, spacing } from '../../src/theme/theme';

export default function SettingsScreen() {
  const { sessions, importSessions, removeAllSessions } = useSessions();
  const [isBusy, setIsBusy] = useState(false);

  const handleExport = useCallback(async () => {
    if (!sessions.length) {
      Alert.alert(strings.settings.exportCsv, strings.settings.exportEmpty);
      return;
    }

    setIsBusy(true);
    try {
      const result = await exportSessionsToCsv(sessions);
      if (!result.shared) {
        Alert.alert(strings.settings.exportCsv, strings.settings.sharingUnavailable);
      }
    } catch (error) {
      Alert.alert(strings.common.error, error?.message || strings.settings.importError);
    } finally {
      setIsBusy(false);
    }
  }, [sessions]);

  const handleImport = useCallback(async () => {
    setIsBusy(true);
    try {
      const { canceled, sessions: parsed, invalidRows } = await pickSessionsFromCsv();
      if (canceled) return;

      if (!parsed.length) {
        Alert.alert(strings.settings.importCsv, strings.settings.importEmpty);
        return;
      }

      const { added, skipped } = await importSessions(parsed);
      const invalidNote = invalidRows > 0 ? ` ${invalidRows} filas inválidas ignoradas.` : '';
      Alert.alert(strings.settings.importCsv, strings.settings.importOk(added, skipped) + invalidNote);
    } catch (error) {
      Alert.alert(strings.common.error, error?.message || strings.settings.importError);
    } finally {
      setIsBusy(false);
    }
  }, [importSessions]);

  const handleClearAll = useCallback(() => {
    Alert.alert(strings.settings.clearAllTitle, strings.settings.clearAllMessage, [
      { text: strings.common.cancel, style: 'cancel' },
      {
        text: strings.common.delete,
        style: 'destructive',
        onPress: () => removeAllSessions(),
      },
    ]);
  }, [removeAllSessions]);

  return (
    <Screen
      title={strings.settings.title}
      subtitle={strings.dashboard.subtitleSessions(sessions.length)}
    >
      <ScrollView contentContainerStyle={styles.content}>
        <SectionLabel>{strings.settings.dataSection}</SectionLabel>
        <ListRowButton
          icon="share-outline"
          label={strings.settings.exportCsv}
          hint={strings.settings.exportCsvHelp}
          onPress={handleExport}
          disabled={isBusy}
        />
        <ListRowButton
          icon="download-outline"
          label={strings.settings.importCsv}
          hint={strings.settings.importCsvHelp}
          onPress={handleImport}
          disabled={isBusy}
        />

        <SectionLabel style={styles.sectionSpaced}>{strings.settings.aboutSection}</SectionLabel>
        <View style={styles.infoCard}>
          <AppText variant="bodySm">{strings.settings.csvFormatHelp}</AppText>
          <AppText variant="mono" style={styles.sample}>
            fecha,puntos,stakes,duracion_min,notas{'\n'}
            2026-03-14,-250,1/2,120,mala racha{'\n'}
            2026-03-16,480,1/2,95,
          </AppText>
        </View>

        <SectionLabel style={styles.sectionSpaced}>{strings.settings.dangerSection}</SectionLabel>
        <ListRowButton
          icon="trash-outline"
          label={strings.settings.clearAll}
          tone={colors.negative}
          onPress={handleClearAll}
          disabled={isBusy || sessions.length === 0}
          showChevron={false}
        />
      </ScrollView>
    </Screen>
  );
}

const styles = StyleSheet.create({
  content: {
    paddingBottom: spacing.xxl,
  },
  sectionSpaced: {
    marginTop: spacing.xxl,
  },
  infoCard: {
    marginHorizontal: layout.screenPadding,
    padding: spacing.lg,
    borderWidth: borderWidths.hairline,
    borderColor: colors.border,
    borderRadius: radii.sm,
    backgroundColor: colors.surfaceAlt,
    gap: spacing.md,
  },
  sample: {
    color: colors.textSecondary,
    fontSize: 11,
    lineHeight: 18,
  },
});
