import { MD3LightTheme } from 'react-native-paper';
import type { MD3Theme } from 'react-native-paper';
import * as tokens from './tokens';

export const theme: MD3Theme = {
  ...MD3LightTheme,
  colors: {
    ...MD3LightTheme.colors,
    primary: tokens.colors.primary,
    onPrimary: '#FFFFFF',
    primaryContainer: tokens.colors.softSurface,
    onPrimaryContainer: tokens.colors.text,
    secondary: '#B69AE8',
    onSecondary: tokens.colors.text,
    secondaryContainer: tokens.colors.softSurface,
    onSecondaryContainer: tokens.colors.text,
    background: tokens.colors.background,
    surface: tokens.colors.surface,
    onSurface: tokens.colors.text,
    onSurfaceVariant: tokens.colors.textMuted,
    surfaceVariant: tokens.colors.warmSurface,
    outline: tokens.colors.border,
    error: tokens.colors.error,
  },
  roundness: 5,
  fonts: {
    ...MD3LightTheme.fonts,
    headlineSmall: {
      ...tokens.typography.heading,
      fontSize: 32,
      lineHeight: 40,
      letterSpacing: 0,
    },
    titleMedium: {
      ...tokens.typography.title,
      fontSize: 24,
      lineHeight: 32,
      letterSpacing: 0,
    },
    bodyMedium: {
      ...tokens.typography.body,
      fontSize: 16,
      lineHeight: 24,
      letterSpacing: 0,
    },
    labelSmall: {
      ...tokens.typography.medium,
      fontSize: 12,
      lineHeight: 16,
      letterSpacing: 0,
    },
  },
};

// Colores de burbujas del chat, separados del tema de Paper.
export const bubbleMine = tokens.colors.bubbleMine;
export const bubbleOther = tokens.colors.bubbleOther;

