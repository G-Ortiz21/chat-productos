import { StyleSheet } from 'react-native';
import { Chip } from 'react-native-paper';

import type { UserRole } from '@/features/auth/domain/entities/UserRole';
import * as tokens from '@/shared/theme/tokens';

type RoleBadgeProps = {
  role: UserRole;
};

// Chip pequeño con el rol, con colores distintos por tipo.
export function RoleBadge({ role }: RoleBadgeProps) {
  const isSeller = role === 'seller';

  return (
    <Chip
      compact
      mode="flat"
      style={[
        styles.chip,
        { backgroundColor: isSeller ? tokens.colors.primary : tokens.colors.softSurface },
      ]}
      textStyle={{
        ...tokens.typography.medium,
        color: isSeller ? '#FFFFFF' : tokens.colors.text,
      }}
    >
      {isSeller ? 'Vendedor' : 'Cliente'}
    </Chip>
  );
}

const styles = StyleSheet.create({
  chip: {
    alignSelf: 'flex-start',
  },
});
