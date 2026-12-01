import React from 'react';
import { View, Text, TouchableOpacity, StyleSheet } from 'react-native';
import MaterialCommunityIcons from '@expo/vector-icons/MaterialCommunityIcons';
import * as tokens from '../theme/tokens';

export const ErrorState = ({ message, onRetry }: {
  message: string;
  onRetry: () => void;
}) => {
  return (
    <View style={styles.container}>
      <View style={styles.iconWell}>
        <MaterialCommunityIcons name="alert-circle-outline" size={34} color={tokens.colors.error} />
      </View>
      <Text style={styles.message}>{message}</Text>
      <TouchableOpacity
        style={styles.button}
        onPress={onRetry}
        accessibilityLabel="Reintentar"
        activeOpacity={0.82}
      >
        <Text style={styles.buttonText}>Reintentar</Text>
      </TouchableOpacity>
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    justifyContent: 'center',
    padding: tokens.spacing.xl,
    alignItems: 'center',
    backgroundColor: tokens.colors.background,
  },
  iconWell: {
    width: 72,
    height: 72,
    alignItems: 'center',
    justifyContent: 'center',
    borderRadius: 26,
    backgroundColor: '#FBEDEE',
    borderWidth: 1,
    borderColor: '#F2D8DC',
    marginBottom: tokens.spacing.md,
  },
  message: {
    color: tokens.colors.text,
    ...tokens.typography.medium,
    fontSize: 16,
    marginBottom: tokens.spacing.md,
    textAlign: 'center',
  },
  button: {
    backgroundColor: tokens.colors.primary,
    borderRadius: tokens.radius.pill,
    paddingHorizontal: tokens.spacing.md,
    paddingVertical: tokens.spacing.sm,
    ...tokens.shadows.bubble,
  },
  buttonText: {
    color: '#FFFFFF',
    ...tokens.typography.button,
    fontSize: 14,
  },
});