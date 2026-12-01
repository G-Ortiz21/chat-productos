import { Animated, Platform, StyleSheet } from 'react-native';
import { useEffect, useMemo } from 'react';
import { SegmentedButtons } from 'react-native-paper';

import type { UserRole } from '@/features/auth/domain/entities/UserRole';
import * as tokens from '@/shared/theme/tokens';
import { useMotionPreference } from '@/shared/hooks/useMotionPreference';

type RoleSelectorProps = {
  value: UserRole;
  onChange: (role: UserRole) => void;
};

// Selector del rol de usuario: Cliente / Vendedor.
export function RoleSelector({ value, onChange }: RoleSelectorProps) {
  const motion = useMotionPreference();
  const selectedScale = useMemo(() => new Animated.Value(1), []);

  useEffect(() => {
    if (!motion.ready || motion.reduced) return;

    selectedScale.setValue(0.985);
    const transition = Animated.spring(selectedScale, {
      toValue: 1,
      damping: 16,
      stiffness: 260,
      mass: 0.6,
      useNativeDriver: Platform.OS !== 'web',
    });
    transition.start();
    return () => transition.stop();
  }, [motion.ready, motion.reduced, selectedScale, value]);

  return (
    <Animated.View style={[styles.motion, { transform: [{ scale: selectedScale }] }]}>
      <SegmentedButtons
        value={value}
        onValueChange={(next) => onChange(next as UserRole)}
        style={styles.container}
        buttons={[
          {
            value: 'customer',
            label: 'Cliente',
            icon: 'account-outline',
            checkedColor: tokens.colors.primary,
            style: value === 'customer' ? styles.selectedSegment : styles.segment,
          },
          {
            value: 'seller',
            label: 'Vendedor',
            icon: 'store-outline',
            checkedColor: tokens.colors.primary,
            style: value === 'seller' ? styles.selectedSegment : styles.segment,
          },
        ]}
      />
    </Animated.View>
  );
}

const styles = StyleSheet.create({
  motion: {
    borderRadius: tokens.radius.md,
  },
  container: {
    borderRadius: tokens.radius.md,
  },
  segment: {
    backgroundColor: tokens.colors.surface,
  },
  selectedSegment: {
    backgroundColor: tokens.colors.softSurface,
    borderColor: 'rgba(255,255,255,0.92)',
    borderWidth: 1,
  },
});
