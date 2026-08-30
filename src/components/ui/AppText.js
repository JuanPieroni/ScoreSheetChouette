/** Texto tipado por variante para no repetir fontFamily/fontSize en cada pantalla. */

import { StyleSheet, Text } from 'react-native';

import { textStyles } from '../../theme/theme';

export default function AppText({ variant = 'body', color, style, children, ...rest }) {
  const base = textStyles[variant] || textStyles.body;
  return (
    <Text style={[base, color ? { color } : null, style]} {...rest}>
      {children}
    </Text>
  );
}

/** Numeros tabulares: ancho de digito fijo para que las columnas no bailen. */
export const tabularNumbers = StyleSheet.create({
  tabular: { fontVariant: ['tabular-nums'] },
}).tabular;
