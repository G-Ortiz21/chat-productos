import React from 'react';
import { StyleSheet, View } from 'react-native';
import { LinearGradient } from 'expo-linear-gradient';
import * as tokens from '../theme/tokens';

export const GradientHero = ({ children }: { children: React.ReactNode }) => {
  return (
    <View style={styles.shadowContainer}>
      <LinearGradient
        colors={[tokens.colors.heroDark, tokens.colors.primary]}
        start={{ x: 0, y: 1 }}
        end={{ x: 1, y: 0 }}
        style={styles.container}
      >
        <View pointerEvents="none" style={styles.largeOrb} />
        <View pointerEvents="none" style={styles.smallOrb} />
        {children}
      </LinearGradient>
    </View>
  );
};

const styles = StyleSheet.create({
  shadowContainer: {
    borderRadius: tokens.radius.xl,
    ...tokens.shadows.card,
  },
  container: {
    borderRadius: tokens.radius.xl,
    padding: tokens.spacing.md,
    justifyContent: 'center' as const,
    alignItems: 'center' as const,
    overflow: 'hidden' as const,
  },
  largeOrb: {
    position: 'absolute',
    top: -50,
    right: -24,
    width: 150,
    height: 150,
    borderRadius: 75,
    backgroundColor: 'rgba(255,255,255,0.12)',
  },
  smallOrb: {
    position: 'absolute',
    bottom: 18,
    left: 18,
    width: 22,
    height: 22,
    borderRadius: 11,
    borderWidth: 5,
    borderColor: 'rgba(255,255,255,0.24)',
  },
});