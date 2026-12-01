import React from 'react';
import { View, Text, TouchableOpacity, StyleSheet } from 'react-native';
import MaterialCommunityIcons from '@expo/vector-icons/MaterialCommunityIcons';
import * as tokens from '../theme/tokens';
import { ClayIcon, type ClayIconName } from './ClayIcon';

// EmptyState component
// icon: string corresponding to a MaterialCommunityIcons name
export const EmptyState = ({
  icon,
  title,
  subtitle,
  actionLabel,
  onAction,
}: {
  icon: string;
  title: string;
  subtitle: string;
  actionLabel?: string;
  onAction?: () => void;
}) => {
  return (
    <View style={styles.container}>
      <ClayIcon name={icon as ClayIconName} size={82} />
      <Text style={styles.title}>{title}</Text>
      <Text style={styles.subtitle}>{subtitle}</Text>
      {actionLabel && onAction && (
        <TouchableOpacity
          style={styles.actionButton}
          onPress={onAction}
          accessibilityLabel="Ver detalles"
          activeOpacity={0.82}
        >
          <MaterialCommunityIcons name="arrow-right" size={20} color={tokens.colors.primary} />
          <Text style={styles.actionButtonText}>{actionLabel}</Text>
        </TouchableOpacity>
      )}
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    padding: tokens.spacing.lg,
    alignItems: 'center',
  },
  title: {
    color: tokens.colors.text,
    ...tokens.typography.heading,
    fontSize: 18,
    marginVertical: tokens.spacing.sm,
    textAlign: 'center',
  },
  subtitle: {
    color: tokens.colors.textMuted,
    fontSize: 14,
    textAlign: 'center',
  },
  actionButton: {
    marginTop: tokens.spacing.md,
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: tokens.colors.softSurface,
    borderRadius: tokens.radius.pill,
    paddingHorizontal: tokens.spacing.md,
    paddingVertical: tokens.spacing.sm,
    ...tokens.shadows.bubble,
  },
  actionButtonText: {
    color: tokens.colors.primary,
    marginLeft: tokens.spacing.xs,
    ...tokens.typography.button,
    fontSize: 14,
  },
});