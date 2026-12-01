import { useEffect } from 'react';
import { Stack, usePathname, useSegments, useRouter } from 'expo-router';
import { PaperProvider } from 'react-native-paper';
import { useFonts } from 'expo-font';

import { AuthProvider, useAuth } from '@/features/auth/presentation/hooks/AuthProvider';
import { theme } from '@/shared/theme/theme';

// Redirección según la sesión: sin sesión -> login, cliente -> productos, vendedor -> conversaciones.
function useAuthRedirect() {
  const { user, loading } = useAuth();
  const segments = useSegments();
  const pathname = usePathname();
  const router = useRouter();

  const inAuthGroup = segments[0] === '(auth)';
  const atRoot = pathname === '/';
  const homeHref = user?.role === 'seller' ? '/(app)/conversations' : '/(app)/products';

  useEffect(() => {
    if (loading) return;
    if (!user && !inAuthGroup) {
      router.replace('/(auth)/login');
    } else if (user && (inAuthGroup || atRoot)) {
      router.replace(homeHref);
    }
  }, [loading, user, inAuthGroup, atRoot, homeHref, router]);
}

function RootNavigator() {
  useAuthRedirect();
  return <Stack screenOptions={{ headerShown: false }} />;
}

export default function RootLayout() {
  const [, fontError] = useFonts({
    Nunito: require('../../assets/fonts/Nunito-Variable.ttf'),
    'Nunito Sans': require('../../assets/fonts/NunitoSans-Variable.ttf'),
  });

  if (fontError) throw fontError;

  return (
    <PaperProvider theme={theme}>
      <AuthProvider>
        <RootNavigator />
      </AuthProvider>
    </PaperProvider>
  );
}
