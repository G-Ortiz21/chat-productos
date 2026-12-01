import React, { useState } from 'react';
import { Animated, KeyboardAvoidingView, Platform, ScrollView, StyleSheet, View } from 'react-native';
import { router } from 'expo-router';
import { Button, HelperText, Snackbar, Text, TextInput } from 'react-native-paper';
import MaterialCommunityIcons from '@expo/vector-icons/MaterialCommunityIcons';
import { LinearGradient } from 'expo-linear-gradient';

import { useAuth } from '@/features/auth/presentation/hooks/AuthProvider';
import { AppError } from '@/shared/errors/AppError';
import { BrandMark } from '@/shared/ui/BrandMark';
import { GradientHero } from '@/shared/ui/GradientHero';
import { Screen } from '@/shared/ui/Screen';
import { APP_NAME, TAGLINE } from '@/shared/theme/brand';
import { useMotionPreference } from '@/shared/hooks/useMotionPreference';
import { usePressScale } from '@/shared/hooks/usePressScale';

import * as tokens from '@/shared/theme/tokens';

const ShoppingBagIllustration = () => (
  <View pointerEvents="none" style={styles.bagIllustration}>
    <View style={styles.bagHalo} />
    <View style={styles.bagPlatform} />
    <View style={styles.bagHandle} />
    <LinearGradient
      colors={['#FFFFFF', '#E9DDF9']}
      start={{ x: 0, y: 0 }}
      end={{ x: 1, y: 1 }}
      style={styles.bagBody}
    >
      <View style={styles.bagHighlight} />
      <MaterialCommunityIcons
        name="shopping"
        size={42}
        color={tokens.colors.primary}
        style={styles.bagGlyph}
      />
    </LinearGradient>
    <MaterialCommunityIcons
      name="star-four-points"
      size={18}
      color="#FFF1C9"
      style={styles.bagSparkle}
    />
    <View style={styles.bagSparkleDot} />
  </View>
);

export default function LoginScreen() {
  const { signIn } = useAuth();
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [emailError, setEmailError] = useState('');
  const [passwordError, setPasswordError] = useState('');
  const [loading, setLoading] = useState(false);
  const [snackVisible, setSnackVisible] = useState(false);
  const [snackMessage, setSnackMessage] = useState('');
  const motion = useMotionPreference();
  const submitPress = usePressScale(motion.ready, motion.reduced, loading);
  const registerPress = usePressScale(motion.ready, motion.reduced, loading);

  const handleSubmit = async () => {
    let valid = true;
    setEmailError('');
    setPasswordError('');
    if (!email.trim().includes('@')) {
      setEmailError('Introduce un email válido.');
      valid = false;
    }
    if (password.length === 0) {
      setPasswordError('Introduce la contraseña.');
      valid = false;
    }
    if (!valid) return;

    setLoading(true);
    try {
      await signIn(email.trim(), password);
    } catch (error) {
      setSnackMessage(error instanceof AppError ? error.message : 'Ocurrió un error inesperado.');
      setSnackVisible(true);
    } finally {
      setLoading(false);
    }
  };

  return (
    <Screen>
      <KeyboardAvoidingView
        style={styles.flex}
        behavior={Platform.OS === 'ios' ? 'padding' : 'height'}
      >
        <ScrollView contentContainerStyle={styles.scrollContent} keyboardShouldPersistTaps="handled">
          <View style={styles.content}>
            <GradientHero>
              <View style={styles.heroContainer}>
                <View style={styles.brandRow}>
                  <BrandMark size={54} />
                  <View style={styles.brandCopy}>
                    <Text style={styles.heroTitle}>{APP_NAME}</Text>
                    <Text style={styles.heroSubtitle}>{TAGLINE}</Text>
                  </View>
                </View>
                <View style={styles.heroArt}>
                  <ShoppingBagIllustration />
                </View>
              </View>
            </GradientHero>

            <View style={styles.card}>
              <View style={styles.cardHeading}>
                <Text style={styles.cardTitle}>Hola de nuevo</Text>
                <Text style={styles.cardSubtitle}>Inicia sesión para seguir descubriendo.</Text>
              </View>
              <TextInput
                label="Email"
                mode="outlined"
                left={<TextInput.Icon icon="email-outline" color={tokens.colors.primary} style={styles.inputIcon} />}
                value={email}
                onChangeText={setEmail}
                keyboardType="email-address"
                autoCapitalize="none"
                autoComplete="email"
                error={!!emailError}
                disabled={loading}
                style={styles.input}
                outlineStyle={styles.inputOutline}
                contentStyle={styles.inputContent}
                selectionColor={tokens.colors.primary}
                activeOutlineColor={tokens.colors.primary}
              />
              <HelperText type="error" visible={!!emailError}>
                {emailError}
              </HelperText>

              <TextInput
                label="Contraseña"
                mode="outlined"
                left={<TextInput.Icon icon="lock-outline" color={tokens.colors.primary} style={styles.inputIcon} />}
                value={password}
                onChangeText={setPassword}
                secureTextEntry
                autoComplete="password"
                error={!!passwordError}
                disabled={loading}
                style={styles.input}
                outlineStyle={styles.inputOutline}
                contentStyle={styles.inputContent}
                selectionColor={tokens.colors.primary}
                activeOutlineColor={tokens.colors.primary}
              />
              <HelperText type="error" visible={!!passwordError}>
                {passwordError}
              </HelperText>

              <Animated.View style={submitPress.animatedStyle}>
                <Button
                  mode="contained"
                  onPress={handleSubmit}
                  onPressIn={submitPress.onPressIn}
                  onPressOut={submitPress.onPressOut}
                  loading={loading}
                  disabled={loading}
                  style={styles.button}
                  contentStyle={styles.buttonContent}
                  labelStyle={styles.buttonLabel}
                >
                  Iniciar sesión
                </Button>
              </Animated.View>

              <Animated.View style={registerPress.animatedStyle}>
                <Button
                  mode="text"
                  onPress={() => router.push('/(auth)/register')}
                  onPressIn={registerPress.onPressIn}
                  onPressOut={registerPress.onPressOut}
                  disabled={loading}
                  style={styles.registerButton}
                  contentStyle={styles.registerContent}
                  labelStyle={styles.registerLabel}
                >
                  ¿No tienes cuenta? Regístrate
                </Button>
              </Animated.View>
            </View>
          </View>
        </ScrollView>
      </KeyboardAvoidingView>

      <Snackbar visible={snackVisible} onDismiss={() => setSnackVisible(false)} duration={4000}>
        {snackMessage}
      </Snackbar>
    </Screen>
  );
}

const styles = StyleSheet.create({
  flex: {
    flex: 1,
  },
  scrollContent: {
    flexGrow: 1,
    justifyContent: 'center',
    alignItems: 'center',
    paddingHorizontal: tokens.spacing.sm,
    paddingVertical: tokens.spacing.md,
  },
  content: {
    width: '100%',
    maxWidth: 460,
    gap: tokens.spacing.md,
  },
  heroContainer: {
    alignItems: 'center',
    paddingVertical: tokens.spacing.sm,
    paddingHorizontal: tokens.spacing.md,
    minHeight: 230,
    justifyContent: 'center',
  },
  brandRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
  },
  brandCopy: {
    marginLeft: tokens.spacing.sm,
  },
  heroTitle: {
    color: '#FFFFFF',
    ...tokens.typography.heading,
    fontSize: 31,
    lineHeight: 37,
    letterSpacing: -0.4,
  },
  heroSubtitle: {
    color: 'rgba(255,255,255,0.8)',
    ...tokens.typography.body,
    fontSize: 13,
    marginTop: 2,
  },
  heroArt: {
    width: 160,
    height: 112,
    marginTop: 6,
    alignItems: 'center',
    justifyContent: 'center',
  },
  bagIllustration: {
    width: 150,
    height: 112,
    alignItems: 'center',
    justifyContent: 'center',
  },
  bagHalo: {
    position: 'absolute',
    bottom: 1,
    width: 106,
    height: 106,
    borderRadius: 53,
    backgroundColor: 'rgba(255,255,255,0.18)',
  },
  bagPlatform: {
    position: 'absolute',
    bottom: 2,
    width: 104,
    height: 18,
    borderRadius: 9,
    backgroundColor: 'rgba(72,48,119,0.2)',
    transform: [{ scaleX: 1.12 }],
  },
  bagHandle: {
    position: 'absolute',
    top: 6,
    width: 40,
    height: 34,
    borderWidth: 6,
    borderBottomWidth: 0,
    borderColor: '#E8DDF8',
    borderTopLeftRadius: 24,
    borderTopRightRadius: 24,
  },
  bagBody: {
    position: 'absolute',
    bottom: 8,
    width: 82,
    height: 74,
    alignItems: 'center',
    justifyContent: 'center',
    borderRadius: 19,
    borderWidth: 2,
    borderColor: 'rgba(255,255,255,0.95)',
    shadowColor: '#3F2B69',
    shadowOpacity: 0.28,
    shadowRadius: 9,
    shadowOffset: { width: 0, height: 6 },
    elevation: 7,
    overflow: 'hidden',
  },
  bagHighlight: {
    position: 'absolute',
    top: 8,
    left: 10,
    width: 28,
    height: 5,
    borderRadius: 4,
    backgroundColor: 'rgba(255,255,255,0.88)',
    transform: [{ rotate: '-28deg' }],
  },
  bagGlyph: {
    marginTop: 5,
    textShadowColor: 'rgba(55,37,96,0.2)',
    textShadowOffset: { width: 0, height: 2 },
    textShadowRadius: 2,
  },
  bagSparkle: {
    position: 'absolute',
    top: 11,
    right: 21,
    textShadowColor: 'rgba(70,49,115,0.18)',
    textShadowOffset: { width: 0, height: 2 },
    textShadowRadius: 3,
  },
  bagSparkleDot: {
    position: 'absolute',
    left: 20,
    top: 37,
    width: 8,
    height: 8,
    borderRadius: 4,
    backgroundColor: '#F6D991',
    borderWidth: 2,
    borderColor: 'rgba(255,255,255,0.75)',
  },
  card: {
    backgroundColor: tokens.colors.warmSurface,
    borderRadius: tokens.radius.xl,
    padding: tokens.spacing.md,
    borderWidth: 1,
    borderColor: 'rgba(255,255,255,0.96)',
    shadowColor: '#594481',
    shadowOpacity: 0.14,
    shadowRadius: 20,
    shadowOffset: { width: 0, height: 9 },
    elevation: 6,
  },
  cardHeading: {
    marginBottom: tokens.spacing.xs,
  },
  cardTitle: {
    ...tokens.typography.title,
    fontSize: 22,
    lineHeight: 28,
    color: tokens.colors.text,
  },
  cardSubtitle: {
    ...tokens.typography.body,
    fontSize: 13,
    lineHeight: 19,
    color: tokens.colors.textMuted,
    marginTop: 2,
  },
  input: {
    backgroundColor: '#FFFCF8',
    marginBottom: tokens.spacing.xs,
    borderRadius: tokens.radius.md,
  },
  inputOutline: {
    borderRadius: tokens.radius.md,
    borderColor: tokens.colors.border,
    borderWidth: 1.4,
  },
  inputContent: {
    ...tokens.typography.body,
    fontSize: 15,
    color: tokens.colors.text,
  },
  button: {
    marginTop: tokens.spacing.md,
    borderRadius: tokens.radius.pill,
    backgroundColor: tokens.colors.primary,
    borderWidth: 1.5,
    borderColor: 'rgba(255,255,255,0.42)',
    borderBottomWidth: 3,
    borderBottomColor: '#6240AC',
    shadowColor: '#5D3BA7',
    shadowOpacity: 0.24,
    shadowRadius: 10,
    shadowOffset: { width: 0, height: 5 },
    elevation: 5,
  },
  inputIcon: {
    borderRadius: 14,
    backgroundColor: 'rgba(216,200,245,0.45)',
  },
  buttonContent: {
    minHeight: 54,
  },
  buttonLabel: {
    ...tokens.typography.button,
    fontSize: 15,
    letterSpacing: 0.2,
  },
  registerButton: {
    marginTop: tokens.spacing.xs,
  },
  registerContent: {
    minHeight: 44,
  },
  registerLabel: {
    ...tokens.typography.medium,
    color: tokens.colors.primary,
    fontSize: 13,
    letterSpacing: 0,
  },
});