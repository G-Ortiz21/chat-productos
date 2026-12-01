import { StyleSheet, View } from 'react-native';
import { ActivityIndicator } from 'react-native-paper';

// Raíz de la app: espera a que se resuelva la sesión (el guard redirige).
export default function Index() {
  return (
    <View style={styles.container}>
      <ActivityIndicator size="large" />
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
  },
});
