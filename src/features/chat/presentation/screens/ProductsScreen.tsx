import React, { useCallback, useEffect, useMemo, useRef } from 'react';
import {
  Animated,
  FlatList,
  Platform,
  RefreshControl,
  StyleSheet,
  View,
} from 'react-native';
import { Button, Text } from 'react-native-paper';
import { useIsFocused, useRouter } from 'expo-router';
import MaterialCommunityIcons from '@expo/vector-icons/MaterialCommunityIcons';
import { useAuth } from '@/features/auth/presentation/hooks/AuthProvider';
import { ProductCard } from '@/features/chat/presentation/components/ProductCard';
import { useProducts } from '@/features/chat/presentation/hooks/useProducts';
import { GradientHero } from '@/shared/ui/GradientHero';
import { EmptyState } from '@/shared/ui/EmptyState';
import { ErrorState } from '@/shared/ui/ErrorState';
import { LoadingState } from '@/shared/ui/LoadingState';
import { BrandMark } from '@/shared/ui/BrandMark';
import { ClayIcon } from '@/shared/ui/ClayIcon';
import type { Product } from '@/features/chat/domain/entities/Product';
import { container } from '@/shared/di/container';
import * as tokens from '@/shared/theme/tokens';
import { useMotionPreference } from '@/shared/hooks/useMotionPreference';
import { usePressScale } from '@/shared/hooks/usePressScale';

export const ProductsScreen = () => {
  const router = useRouter();
  const isFocused = useIsFocused();
  const { user } = useAuth();
  const { products, loading, error, reload } = useProducts();
  const motion = useMotionPreference();
  const catalogVisible = !(loading && products.length === 0)
    && !(error && products.length === 0);
  const heroOpacity = useMemo(() => new Animated.Value(0), []);
  const heroTranslateY = useMemo(() => new Animated.Value(12), []);
  const heroFloatY = useMemo(() => new Animated.Value(0), []);
  const heroSparkleScale = useMemo(() => new Animated.Value(0.86), []);
  const heroHasEntered = useRef(false);
  const chatButtonPress = usePressScale(motion.ready, motion.reduced);

  useEffect(() => {
    if (!motion.ready || !catalogVisible || heroHasEntered.current) return;
    heroHasEntered.current = true;
    if (motion.reduced) return;

    const entrance = Animated.parallel([
      Animated.timing(heroOpacity, {
        toValue: 1,
        duration: 420,
        useNativeDriver: Platform.OS !== 'web',
      }),
      Animated.timing(heroTranslateY, {
        toValue: 0,
        duration: 420,
        useNativeDriver: Platform.OS !== 'web',
      }),
      Animated.sequence([
        Animated.delay(140),
        Animated.timing(heroSparkleScale, {
          toValue: 1,
          duration: 240,
          useNativeDriver: Platform.OS !== 'web',
        }),
      ]),
    ]);
    entrance.start();
    return () => entrance.stop();
  }, [catalogVisible, heroOpacity, heroSparkleScale, heroTranslateY, motion.ready, motion.reduced]);

  useEffect(() => {
    if (!motion.ready || motion.reduced || !isFocused || !catalogVisible) {
      heroFloatY.stopAnimation();
      heroFloatY.setValue(0);
      return;
    }

    const float = Animated.loop(
      Animated.sequence([
        Animated.timing(heroFloatY, {
          toValue: -5,
          duration: 1500,
          useNativeDriver: Platform.OS !== 'web',
        }),
        Animated.timing(heroFloatY, {
          toValue: 0,
          duration: 1500,
          useNativeDriver: Platform.OS !== 'web',
        }),
      ]),
    );
    float.start();
    return () => float.stop();
  }, [catalogVisible, heroFloatY, isFocused, motion.ready, motion.reduced]);

  const handleAsk = useCallback(
    async (productId: string) => {
      if (!user) return;
      const conversation = await container.startConversation.execute(productId, user.id);
      router.push({ pathname: '/chat/[id]', params: { id: conversation.id } });
    },
    [router, user],
  );

  if (loading && products.length === 0) {
    return <LoadingState text="Cargando productos" />;
  }

  if (error && products.length === 0) {
    return <ErrorState message={error} onRetry={reload} />;
  }

  return (
    <View style={styles.container}>
      <View style={styles.brandHeader}>
        <BrandMark size={44} />
        <View style={styles.brandCopy}>
          <Text style={styles.brandName} numberOfLines={1}>MarketHome</Text>
          <Text style={styles.brandTagline} numberOfLines={1}>
            Descubre · Conecta · Compra
          </Text>
        </View>
      </View>

      <Animated.View
        style={[
          styles.heroWrap,
          motion.ready && !motion.reduced && {
            opacity: heroOpacity,
            transform: [{ translateY: heroTranslateY }],
          },
        ]}
      >
        <GradientHero>
          <View style={styles.heroContent}>
            <View style={styles.heroCopy}>
              <Text style={styles.heroEyebrow}>UN MUNDO CERCA DE TI</Text>
              <Text style={styles.heroTitle}>Encuentra lo que necesitas</Text>
              <Text style={styles.heroSubtitle}>Descubre productos de nuestra comunidad</Text>
              <Animated.View style={[styles.chatButtonPressTarget, chatButtonPress.animatedStyle]}>
                <Button
                  mode="contained"
                  onPress={() => router.push('/conversations')}
                  onPressIn={chatButtonPress.onPressIn}
                  onPressOut={chatButtonPress.onPressOut}
                  style={styles.chatButton}
                  contentStyle={styles.chatButtonContent}
                  labelStyle={styles.chatButtonLabel}
                  icon="chat-outline"
                >
                  Mis chats
                </Button>
              </Animated.View>
            </View>
            <View pointerEvents="none" style={styles.heroArt}>
              <View style={styles.heroArtBack} />
              <View style={styles.heroPlatform} />
              <Animated.View style={{ transform: [{ translateY: heroFloatY }] }}>
                <ClayIcon name="shopping" size={72} />
              </Animated.View>
              <Animated.View
                style={[
                  styles.heroSparkle,
                  motion.ready && !motion.reduced && {
                    transform: [{ scale: heroSparkleScale }],
                  },
                ]}
              >
                <MaterialCommunityIcons name="star-four-points" size={17} color={tokens.colors.primary} />
              </Animated.View>
            </View>
          </View>
        </GradientHero>
      </Animated.View>

      <View style={styles.sectionHeading}>
        <View style={styles.sectionCopy}>
          <Text style={styles.sectionEyebrow}>HECHO PARA DESCUBRIR</Text>
          <Text style={styles.sectionTitle}>Productos destacados</Text>
        </View>
        <View style={styles.sectionIcon}>
          <MaterialCommunityIcons name="star-four-points" size={20} color={tokens.colors.primary} />
        </View>
      </View>

      <FlatList
        data={products}
        keyExtractor={(item) => item.id}
        numColumns={2}
        renderItem={({ item, index }: { item: Product; index: number }) => (
          <ProductCard
            product={item}
            onAsk={() => void handleAsk(item.id)}
            animationIndex={index}
            motionReady={motion.ready}
            reduceMotion={motion.reduced}
          />
        )}
        refreshControl={
          <RefreshControl
            refreshing={loading}
            onRefresh={reload}
            tintColor={tokens.colors.primary}
            colors={[tokens.colors.primary]}
            progressBackgroundColor={tokens.colors.warmSurface}
          />
        }
        ListEmptyComponent={
          <EmptyState
            icon="package-variant"
            title="Aún no hay productos disponibles"
            subtitle="Vuelve más tarde para ver novedades"
          />
        }
        contentContainerStyle={styles.list}
        columnWrapperStyle={styles.columnWrapper}
      />
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: tokens.colors.background,
  },
  brandHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: tokens.spacing.md,
    paddingTop: tokens.spacing.xs,
    paddingBottom: tokens.spacing.sm,
  },
  brandCopy: {
    flex: 1,
    minWidth: 0,
    marginLeft: tokens.spacing.sm,
  },
  brandName: {
    ...tokens.typography.heading,
    fontSize: 19,
    color: tokens.colors.text,
    letterSpacing: -0.3,
    flexShrink: 1,
  },
  brandTagline: {
    ...tokens.typography.medium,
    fontSize: 10,
    color: tokens.colors.textMuted,
    marginTop: 2,
    letterSpacing: 0.3,
  },
  heroWrap: {
    marginHorizontal: tokens.spacing.sm,
    marginBottom: tokens.spacing.sm,
  },
  heroContent: {
    width: '100%',
    flexDirection: 'row',
    alignItems: 'center',
    paddingVertical: tokens.spacing.md,
    paddingLeft: tokens.spacing.sm,
    paddingRight: tokens.spacing.xs,
  },
  heroCopy: {
    flex: 1,
    minWidth: 0,
  },
  heroEyebrow: {
    color: 'rgba(255,255,255,0.78)',
    ...tokens.typography.medium,
    fontSize: 9,
    letterSpacing: 1,
    marginBottom: tokens.spacing.xs,
  },
  heroTitle: {
    color: '#FFFFFF',
    ...tokens.typography.heading,
    fontSize: 24,
    lineHeight: 29,
    textAlign: 'left',
  },
  heroSubtitle: {
    color: 'rgba(255,255,255,0.85)',
    ...tokens.typography.body,
    fontSize: 13,
    lineHeight: 19,
    textAlign: 'left',
    marginTop: tokens.spacing.xs,
  },
  heroArt: {
    width: 96,
    height: 110,
    alignItems: 'center',
    justifyContent: 'center',
    marginLeft: 2,
  },
  heroArtBack: {
    position: 'absolute',
    width: 82,
    height: 92,
    borderRadius: 30,
    backgroundColor: 'rgba(255,255,255,0.14)',
    transform: [{ rotate: '9deg' }],
  },
  heroPlatform: {
    position: 'absolute',
    bottom: 7,
    width: 76,
    height: 15,
    borderRadius: 8,
    backgroundColor: 'rgba(49,31,86,0.22)',
    transform: [{ scaleX: 1.08 }],
  },
  heroSparkle: {
    position: 'absolute',
    top: 9,
    right: 3,
    width: 30,
    height: 30,
    borderRadius: 15,
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: tokens.colors.warmSurface,
    borderWidth: 2,
    borderColor: 'rgba(255,255,255,0.65)',
  },
  chatButton: {
    marginTop: tokens.spacing.sm,
    alignSelf: 'flex-start',
    backgroundColor: tokens.colors.surface,
    borderRadius: tokens.radius.pill,
    ...tokens.shadows.card,
  },
  chatButtonPressTarget: {
    alignSelf: 'flex-start',
  },
  chatButtonContent: {
    minHeight: 38,
    paddingHorizontal: tokens.spacing.xs,
  },
  chatButtonLabel: {
    color: tokens.colors.primary,
    ...tokens.typography.button,
    fontSize: 12,
  },
  sectionHeading: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginHorizontal: tokens.spacing.md,
    marginBottom: tokens.spacing.sm,
  },
  sectionCopy: {
    flex: 1,
    minWidth: 0,
  },
  sectionEyebrow: {
    ...tokens.typography.medium,
    fontSize: 9,
    letterSpacing: 1,
    color: tokens.colors.primary,
    marginBottom: 3,
  },
  sectionTitle: {
    ...tokens.typography.heading,
    fontSize: 20,
    lineHeight: 25,
    color: tokens.colors.text,
    letterSpacing: -0.4,
    flexShrink: 1,
  },
  sectionIcon: {
    width: 40,
    height: 40,
    borderRadius: 20,
    alignItems: 'center',
    justifyContent: 'center',
    marginLeft: tokens.spacing.xs,
    backgroundColor: tokens.colors.warmSurface,
    borderWidth: 1,
    borderColor: tokens.colors.border,
  },
  list: {
    paddingHorizontal: tokens.spacing.sm,
    paddingBottom: tokens.spacing.lg,
  },
  columnWrapper: {
    justifyContent: 'space-between',
  },
});