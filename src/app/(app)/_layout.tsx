import { View, StyleSheet, TouchableOpacity } from 'react-native';
import { MaterialCommunityIcons } from '@expo/vector-icons';
import { Stack } from 'expo-router';
import { AppHeader } from '@/shared/ui/AppHeader';
import { RoleBadge } from '@/features/auth/presentation/components/RoleBadge';
import { useAuth } from '@/features/auth/presentation/hooks/AuthProvider';
import * as tokens from '@/shared/theme/tokens';

export default function AppLayout() {
  const { user, signOut } = useAuth();

  const handleSignOut = () => {
    signOut().catch(() => {
      // Si falla la llamada al servidor se mantiene la sesión local.
    });
  };

  return (
    <Stack
      screenOptions={{
        header: ({ options, back, navigation }) => (
          <AppHeader
            title={options.title ?? ''}
            showBack={!!back}
            onBack={navigation.goBack}
            right={
              <View style={styles.headerRightContainer}>
                <RoleBadge role={user?.role ?? 'customer'} />
                <TouchableOpacity
                  style={styles.signOutButton}
                  onPress={handleSignOut}
                  accessibilityLabel="Cerrar sesión"
                >
                  <MaterialCommunityIcons name="logout" size={21} color={tokens.colors.primary} />
                </TouchableOpacity>
              </View>
            }
          />
        ),
      }}
    >
      <Stack.Screen name="products" options={{ title: 'Productos' }} />
      <Stack.Screen name="conversations" options={{ title: 'Conversaciones' }} />
      <Stack.Screen name="chat/[id]" options={{ title: 'Chat' }} />
    </Stack>
  );
}

const styles = StyleSheet.create({
  headerRightContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: tokens.spacing.xs,
  },
  signOutButton: {
    width: 40,
    height: 40,
    borderRadius: 20,
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: tokens.colors.warmSurface,
    borderWidth: 1,
    borderColor: tokens.colors.border,
    ...tokens.shadows.bubble,
  },
});