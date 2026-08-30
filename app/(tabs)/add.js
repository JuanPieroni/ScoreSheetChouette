/**
 * Alta de sesion. La fecha arranca en hoy pero se puede mover hacia atras,
 * para cargar el historial viejo que esta en papel.
 */

import { useFocusEffect, useRouter } from 'expo-router';
import { useCallback, useState } from 'react';

import SessionForm from '../../src/components/SessionForm';
import Screen from '../../src/components/ui/Screen';
import strings from '../../src/constants/strings';
import { useSessions } from '../../src/store/SessionsProvider';

export default function AddSessionScreen() {
  const { addSession } = useSessions();
  const router = useRouter();
  // Cambiar la key remonta el formulario limpio cada vez que se entra al tab.
  const [formKey, setFormKey] = useState(0);

  useFocusEffect(
    useCallback(() => {
      setFormKey((key) => key + 1);
    }, [])
  );

  const handleSubmit = useCallback(
    async (values) => {
      await addSession(values);
      router.navigate('/sessions');
    },
    [addSession, router]
  );

  return (
    <Screen title={strings.form.newTitle}>
      <SessionForm key={formKey} onSubmit={handleSubmit} submitLabel={strings.form.save} />
    </Screen>
  );
}
