import React from 'react';
import { StyleSheet } from 'react-native';
import { SafeAreaView, type Edges } from 'react-native-safe-area-context';
import * as tokens from '../theme/tokens';

// Equivale al SafeAreaView obsoleto de react-native: aplica todos los bordes seguros.
// Si la pantalla lleva encabezado propio, pasar `edges` sin 'top' para no duplicar el espacio superior.
const DEFAULT_EDGES: Edges = ['top', 'right', 'bottom', 'left'];

export const Screen = ({
  children,
  edges = DEFAULT_EDGES,
}: {
  children: React.ReactNode;
  edges?: Edges;
}) => {
  return (
    <SafeAreaView style={styles.container} edges={edges}>{children}</SafeAreaView>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: tokens.colors.background,
  },
});
