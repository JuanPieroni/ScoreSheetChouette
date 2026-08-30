/** Edicion y borrado de una sesion existente. */

import { useLocalSearchParams, useRouter } from 'expo-router';
import { useCallback, useMemo } from 'react';
import { ActivityIndicator, StyleSheet, View } from 'react-native';

import SessionForm from '../../src/components/SessionForm';
import EmptyState from '../../src/components/ui/EmptyState';
import strings from '../../src/constants/strings';
import { useSessions } from '../../src/store/SessionsProvider';
import { colors } from '../../src/theme/theme';

export default function EditSessionScreen() {
  const { id } = useLocalSearchParams();
  const { sessions, isLoading, editSession, removeSession } = useSessions();
  const router = useRouter();

  const session = useMemo(
    () => sessions.find((item) => String(item.id) === String(id)) || null,
    [sessions, id]
  );

  const handleSubmit = useCallback(
    async (values) => {
      await editSession(id, values);
      router.back();
    },
    [editSession, id, router]
  );

  const handleDelete = useCallback(async () => {
    await removeSession(id);
    router.back();
  }, [removeSession, id, router]);

  if (isLoading) {
    return (
      <View style={styles.loading}>
        <ActivityIndicator color={colors.accent} />
      </View>
    );
  }

  if (!session) {
    return (
      <View style={styles.loading}>
        <EmptyState title="Sesión no encontrada" hint="Puede que la hayas borrado." />
      </View>
    );
  }

  return (
    <SessionForm
      session={session}
      onSubmit={handleSubmit}
      onDelete={handleDelete}
      submitLabel={strings.form.saveEdit}
    />
  );
}

const styles = StyleSheet.create({
  loading: {
    flex: 1,
    backgroundColor: colors.bg,
    alignItems: 'center',
    justifyContent: 'center',
  },
});
