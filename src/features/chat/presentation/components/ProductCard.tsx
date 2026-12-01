import React, { useEffect, useMemo, useRef } from 'react';
import { Animated, Image, Platform, StyleSheet, View } from 'react-native';
import { Button, Card, Text } from 'react-native-paper';
import MaterialCommunityIcons from '@expo/vector-icons/MaterialCommunityIcons';
import type { Product } from '@/features/chat/domain/entities/Product';
import * as tokens from '@/shared/theme/tokens';
import { usePressScale } from '@/shared/hooks/usePressScale';

type Props = {
  product: Product;
  onAsk: () => void;
  animationIndex: number;
  motionReady: boolean;
  reduceMotion: boolean;
};

function getImagePresentation(name: string) {
  const normalizedName = name.toLowerCase();

  if (normalizedName.includes('café') || normalizedName.includes('cafe')) {
    return { resizeMode: 'cover' as const, imageStyle: styles.image };
  }

  if (normalizedName.includes('auricular') || normalizedName.includes('headphone')) {
    return { resizeMode: 'contain' as const, imageStyle: styles.headphonesImage };
  }

  if (
    normalizedName.includes('tenis')
    || normalizedName.includes('zapatilla')
    || normalizedName.includes('zapato')
    || normalizedName.includes('sneaker')
  ) {
    return { resizeMode: 'contain' as const, imageStyle: styles.shoeImage };
  }

  if (normalizedName.includes('mochila') || normalizedName.includes('backpack')) {
    return { resizeMode: 'contain' as const, imageStyle: styles.backpackImage };
  }

  return { resizeMode: 'contain' as const, imageStyle: styles.image };
}

export const ProductCard = ({
  product,
  onAsk,
  animationIndex,
  motionReady,
  reduceMotion,
}: Props) => {
  const opacity = useMemo(() => new Animated.Value(0), []);
  const translateY = useMemo(() => new Animated.Value(10), []);
  const hasEntered = useRef(false);
  const pressScale = usePressScale(motionReady, reduceMotion);
  const imagePresentation = getImagePresentation(product.name);

  useEffect(() => {
    if (!motionReady || hasEntered.current) return;
    hasEntered.current = true;
    if (reduceMotion) return;

    const animation = Animated.parallel([
      Animated.timing(opacity, {
        toValue: 1,
        duration: 280,
        delay: Math.min(animationIndex, 5) * 55,
        useNativeDriver: Platform.OS !== 'web',
      }),
      Animated.timing(translateY, {
        toValue: 0,
        duration: 280,
        delay: Math.min(animationIndex, 5) * 55,
        useNativeDriver: Platform.OS !== 'web',
      }),
    ]);
    animation.start();

    return () => animation.stop();
  }, [animationIndex, motionReady, opacity, reduceMotion, translateY]);

  return (
    <Animated.View
      style={[
        styles.shadowContainer,
        motionReady && !reduceMotion && {
          opacity,
          transform: [{ translateY }],
        },
      ]}
    >
      <Card style={styles.card} mode="outlined">
        <View style={styles.imageFrame}>
          <Image
            source={{ uri: product.imageUrl }}
            style={imagePresentation.imageStyle}
            resizeMode={imagePresentation.resizeMode}
          />
        </View>
        <Card.Content style={styles.content}>
          <Text style={styles.name} numberOfLines={2} ellipsizeMode="tail">{product.name}</Text>
          <View style={styles.priceRow}>
            <MaterialCommunityIcons name="tag-outline" size={15} color={tokens.colors.primary} />
            <Text style={styles.price} numberOfLines={1} ellipsizeMode="tail">
              {product.price}
            </Text>
          </View>
        </Card.Content>
        <Card.Actions style={styles.actions}>
          <Animated.View style={[styles.buttonPressTarget, pressScale.animatedStyle]}>
            <Button
              mode="contained"
              onPress={onAsk}
              onPressIn={pressScale.onPressIn}
              onPressOut={pressScale.onPressOut}
              style={styles.button}
              contentStyle={styles.buttonContent}
              labelStyle={styles.buttonLabel}
              icon="chat-outline"
            >
              Preguntar
            </Button>
          </Animated.View>
        </Card.Actions>
      </Card>
    </Animated.View>
  );
};

const styles = StyleSheet.create({
  shadowContainer: {
    flex: 1,
    margin: tokens.spacing.xs,
    borderRadius: tokens.radius.lg,
    shadowColor: tokens.colors.primary,
    shadowOpacity: 0.09,
    shadowRadius: 12,
    shadowOffset: { width: 0, height: 5 },
    elevation: 3,
  },
  card: {
    flex: 1,
    borderRadius: tokens.radius.lg,
    backgroundColor: '#FFFFFF',
    borderColor: tokens.colors.border,
    overflow: 'hidden',
  },
  imageFrame: {
    position: 'relative',
    aspectRatio: 1,
    margin: 6,
    borderRadius: tokens.radius.md,
    backgroundColor: '#F4EFFA',
    overflow: 'hidden',
  },
  image: {
    position: 'absolute',
    width: '140%',
    height: '100%',
    left: 0,
    top: 0,
  },
  shoeImage: {
    position: 'absolute',
    width: '128%',
    height: '128%',
    left: '-14%',
    top: '-14%',
  },
  headphonesImage: {
    position: 'absolute',
    width: '150%',
    height: '100%',
    left: '-25%',
    top: 0,
  },
  backpackImage: {
    position: 'absolute',
    width: '100%',
    height: '150%',
    left: '1%',
    top: '-8%',
  },
  content: {
    flexGrow: 1,
    paddingTop: tokens.spacing.xs,
    paddingBottom: tokens.spacing.xs,
  },
  name: {
    ...tokens.typography.title,
    fontSize: 15,
    lineHeight: 19,
    color: tokens.colors.text,
    minHeight: 38,
    flexShrink: 1,
  },
  priceRow: {
    flexDirection: 'row',
    alignItems: 'center',
    minHeight: 24,
    marginTop: 4,
  },
  price: {
    ...tokens.typography.bodyBold,
    fontSize: 14,
    color: tokens.colors.primary,
    marginLeft: 6,
    flexShrink: 1,
  },
  actions: {
    paddingHorizontal: tokens.spacing.sm,
    paddingBottom: tokens.spacing.sm,
    paddingTop: 0,
  },
  button: {
    borderRadius: tokens.radius.pill,
    backgroundColor: tokens.colors.primary,
    ...tokens.shadows.bubble,
  },
  buttonPressTarget: {
    flex: 1,
  },
  buttonContent: {
    minHeight: 42,
  },
  buttonLabel: {
    ...tokens.typography.button,
    fontSize: 13,
  },
});