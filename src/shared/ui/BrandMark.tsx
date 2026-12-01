import React from 'react';
import { View } from 'react-native';
import MaterialCommunityIcons from '@expo/vector-icons/MaterialCommunityIcons';
import { LinearGradient } from 'expo-linear-gradient';
import * as tokens from '../theme/tokens';

export const BrandMark = ({ size }: { size: number }) => {
  return (
    <LinearGradient
      colors={[tokens.colors.primary, '#9B83DA']}
      start={{ x: 0, y: 0 }}
      end={{ x: 1, y: 1 }}
      style={styles.container(size)}
    >
      <View pointerEvents="none" style={styles.highlight(size)} />
      <MaterialCommunityIcons
        name="shopping"
        size={Math.round(size * 0.62)}
        color="#FFFFFF"
        style={styles.glyph}
      />
    </LinearGradient>
  );
};

const styles = {
  container: (size: number) => ({
    width: size,
    height: size,
    borderRadius: tokens.radius.lg,
    justifyContent: 'center' as const,
    alignItems: 'center' as const,
    borderWidth: 2,
    borderColor: 'rgba(255,255,255,0.72)',
    shadowColor: tokens.colors.primary,
    shadowOpacity: 0.24,
    shadowRadius: 10,
    shadowOffset: { width: 0, height: 5 },
    elevation: 5,
  }),
  highlight: (size: number) => ({
    position: 'absolute' as const,
    top: size * 0.1,
    left: size * 0.12,
    width: size * 0.4,
    height: Math.max(4, size * 0.08),
    borderRadius: size * 0.08,
    backgroundColor: 'rgba(255,255,255,0.3)',
    transform: [{ rotate: '-28deg' }],
  }),
  glyph: {
    textShadowColor: 'rgba(50,34,91,0.28)',
    textShadowOffset: { width: 0, height: 2 },
    textShadowRadius: 2,
  },
};