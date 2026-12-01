import React from 'react';
import { ActivityIndicator, Text, View, StyleSheet } from 'react-native';
import * as tokens from '../theme/tokens';

export const LoadingState = ({ text }: { text?: string }) => {
  return (
    <View style={styles.container}>
      <View style={styles.indicatorWell}>
        <ActivityIndicator size="large" color={tokens.colors.primary} />
      </View>
      {text && <Text style={styles.text}>{text}</Text>}
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    backgroundColor: tokens.colors.background,
  },
  text: {
    color: tokens.colors.textMuted,
    marginTop: tokens.spacing.sm,
    ...tokens.typography.medium,
    fontSize: 14,
    textAlign: 'center',
  },
  indicatorWell: {
    width: 76,
    height: 76,
    alignItems: 'center',
    justifyContent: 'center',
    borderRadius: 28,
    backgroundColor: tokens.colors.warmSurface,
    borderWidth: 1,
    borderColor: tokens.colors.border,
    ...tokens.shadows.bubble,
  },
});