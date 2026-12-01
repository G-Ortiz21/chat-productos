import React, { useState } from 'react';
import { Animated, KeyboardAvoidingView, Platform, ScrollView, StyleSheet, View } from 'react-native';
import { router } from 'expo-router';
import { Button, HelperText, Snackbar, Text, TextInput } from 'react-native-paper';

import { useAuth } from '@/features/auth/presentation/hooks/AuthProvider';
import { RoleSelector } from '@/features/auth/presentation/components/RoleSelector';
import { AppError } from '@/shared/errors/AppError';
import { BrandMark } from '@/shared/ui/BrandMark';
import { GradientHero } from '@/shared/ui/GradientHero';
import { Screen } from '@/shared/ui/Screen';
import { APP_NAME, TAGLINE } from '@/shared/theme/brand';

import * as tokens from '@/shared/theme/tokens';
import { useMotionPreference } from '@/shared/hooks/useMotionPreference';
import { usePressScale } from '@/shared/hooks/usePressScale';

// Pantalla de registro con nombre, rol y diseño actualizado.
export default function RegisterScreen() {
  const { signUp } = useAuth();
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [role, setRole] = useState<'customer' | 'seller'>('customer');
  const [nameError, setNameError] = useState('');
  const [emailError, setEmailError] = useState('');
  const [passwordError, setPasswordError] = useState('');
  const [loading, setLoading] = useState(false);
  const [snackVisible, setSnackVisible] = useState(false);
  const [snackMessage, setSnackMessage] = useState('');
  const motion = useMotionPreference();
  const submitPress = usePressScale(motion.ready, motion.reduced, loading);
  const loginPress = usePressScale(motion.ready, motion.reduced, loading);

  const handleSubmit = async () => {
    let valid = true;
    setNameError('');
    setEmailError('');
    setPasswordError('');
    if (name.trim().length === 0) {
      setNameError('Introduce tu nombre.');
      valid = false;
    }
    if (!email.trim().includes('@')) {
      setEmailError('Introduce un email válido.');
      valid = false;
    }
    if (password.length < 6) {
      setPasswordError('La contraseña debe tener al menos 6 caracteres.');
      valid = false;
    }
    if (!valid) return;

    setLoading(true);
    try {
      await signUp(email.trim(), password, name.trim(), role);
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
          <GradientHero>
            <View style={styles.heroContainer}>
              <BrandMark size={56} />
              <Text style={styles.heroTitle}>{APP_NAME}</Text>
              <Text style={styles.heroSubtitle}>{TAGLINE}</Text>
            </View>
          </GradientHero>

          <View style={styles.card}>
            <TextInput
              label="Nombre"
              mode="outlined"
              left={<TextInput.Icon icon="account-outline" color={tokens.colors.primary} style={styles.inputIcon} />}
              value={name}
              onChangeText={setName}
              autoCapitalize="words"
              error={!!nameError}
              disabled={loading}
              style={styles.input}
              outlineStyle={styles.inputOutline}
              contentStyle={styles.inputContent}
              selectionColor={tokens.colors.primary}
            />
            <HelperText type="error" visible={!!nameError}>
              {nameError}
            </HelperText>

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
            />
            <HelperText type="error" visible={!!passwordError}>
              {passwordError}
            </HelperText>

            <View style={styles.roleSection}>
              <Text style={styles.roleEyebrow}>PERSONALIZA TU EXPERIENCIA</Text>
              <Text style={styles.roleLabel}>¿Cómo quieres usar la app?</Text>
              <RoleSelector value={role} onChange={setRole} />
            </View>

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
                Crear cuenta
              </Button>
            </Animated.View>

            <Animated.View style={loginPress.animatedStyle}>
              <Button
                mode="text"
                onPress={() => router.push('/(auth)/login')}
                onPressIn={loginPress.onPressIn}
                onPressOut={loginPress.onPressOut}
                disabled={loading}
              >
                ¿Ya tienes cuenta? Inicia sesión
              </Button>
            </Animated.View>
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
    paddingBottom: tokens.spacing.lg,
  },
  heroContainer: {
    alignItems: 'center',
    paddingVertical: tokens.spacing.xl,
    paddingHorizontal: tokens.spacing.md,
  },
  heroTitle: {
    color: '#FFFFFF',
    ...tokens.typography.heading,
    fontSize: 34,
    marginTop: tokens.spacing.sm,
    textAlign: 'center',
  },
  heroSubtitle: {
    color: 'rgba(255,255,255,0.8)',
    ...tokens.typography.body,
    fontSize: 16,
    textAlign: 'center',
    marginTop: tokens.spacing.xs,
  },
  card: {
    backgroundColor: tokens.colors.warmSurface,
    borderRadius: tokens.radius.xl,
    padding: tokens.spacing.md,
    marginTop: -tokens.spacing.lg,
    ...tokens.shadows.card,
    marginHorizontal: tokens.spacing.sm,
    borderWidth: 1,
    borderColor: 'rgba(255,255,255,0.9)',
  },
  input: {
    backgroundColor: tokens.colors.surface,
    marginBottom: tokens.spacing.xs,
  },
  inputOutline: {
    borderRadius: tokens.radius.md,
    borderColor: tokens.colors.border,
    borderWidth: 1.25,
  },
  inputContent: {
    ...tokens.typography.body,
    fontSize: 15,
    color: tokens.colors.text,
  },
  inputIcon: {
    borderRadius: 14,
    backgroundColor: 'rgba(216,200,245,0.45)',
  },
  roleSection: {
    marginTop: tokens.spacing.md,
    padding: tokens.spacing.sm,
    borderRadius: tokens.radius.lg,
    backgroundColor: '#F9F5FE',
    borderWidth: 1,
    borderColor: tokens.colors.border,
  },
  roleEyebrow: {
    ...tokens.typography.medium,
    fontSize: 10,
    letterSpacing: 1,
    color: tokens.colors.primary,
    marginBottom: tokens.spacing.xs,
  },
  roleLabel: {
    marginBottom: tokens.spacing.xs,
    ...tokens.typography.title,
    fontSize: 15,
    color: tokens.colors.text,
  },
  button: {
    marginTop: tokens.spacing.md,
    borderRadius: tokens.radius.pill,
    backgroundColor: tokens.colors.primary,
    borderWidth: 1,
    borderColor: 'rgba(255,255,255,0.28)',
    ...tokens.shadows.card,
  },
  buttonContent: {
    minHeight: 54,
  },
  buttonLabel: {
    ...tokens.typography.button,
    fontSize: 15,
    letterSpacing: 0.2,
  },
});