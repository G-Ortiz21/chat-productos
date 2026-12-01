import React from 'react';
import { Text, TouchableOpacity, StyleSheet } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import MaterialCommunityIcons from '@expo/vector-icons/MaterialCommunityIcons';
import * as tokens from '../theme/tokens';

// Encabezado propio: absorbe solo el borde superior; el contenido de la pantalla no lo repite.
const HEADER_EDGES = ['top'] as const;

export const AppHeader = ({
  title,
  onBack,
  right,
  showBack = true,
}: {
  title: string;
  onBack?: () => void;
  right?: React.ReactNode;
  showBack?: boolean;
}) => {
  return (
    <SafeAreaView style={styles.container} edges={HEADER_EDGES}>
      {showBack && (
        <TouchableOpacity style={styles.backButton} onPress={onBack} accessibilityLabel="Volver">
          <MaterialCommunityIcons name="arrow-left" size={24} color={tokens.colors.text} />
        </TouchableOpacity>
      )}
      <Text style={styles.title} numberOfLines={1}>{title}</Text>
      {right}
    </SafeAreaView>
  );
};

const styles = StyleSheet.create({
  container: {
    backgroundColor: tokens.colors.warmSurface,
    minHeight: 56,
    paddingHorizontal: tokens.spacing.md,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    borderBottomWidth: StyleSheet.hairlineWidth,
    borderBottomColor: tokens.colors.border,
  },
  backButton: {
    width: 40,
    height: 40,
    borderRadius: 20,
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: tokens.colors.surface,
    borderWidth: 1,
    borderColor: tokens.colors.border,
    ...tokens.shadows.bubble,
  },
  title: {
    flex: 1,
    ...tokens.typography.heading,
    fontSize: 20,
    color: tokens.colors.text,
    textAlign: 'center',
    marginHorizontal: tokens.spacing.sm,
  },
});