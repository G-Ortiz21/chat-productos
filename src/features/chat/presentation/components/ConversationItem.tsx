import React, { useEffect, useMemo, useRef } from 'react';
import { Animated, Platform, StyleSheet, View, Text, Image, Pressable } from 'react-native';
import MaterialCommunityIcons from '@expo/vector-icons/MaterialCommunityIcons';
import { LinearGradient } from 'expo-linear-gradient';
import { useAuth } from '@/features/auth/presentation/hooks/AuthProvider';
import type { Conversation } from '@/features/chat/domain/entities/Conversation';
import * as tokens from '@/shared/theme/tokens';
import { usePressScale } from '@/shared/hooks/usePressScale';

const formatTime = (date: Date) =>
  date.toLocaleTimeString('es-ES', { hour: '2-digit', minute: '2-digit' });

function ConversationItemFunction({
  conversation,
  onPress,
  index,
  motionReady,
  reduceMotion,
}: {
  conversation: Conversation;
  onPress: () => void;
  index: number;
  motionReady: boolean;
  reduceMotion: boolean;
}) {
  const { user } = useAuth();
  const otherName =
    user?.role === 'seller' ? conversation.customerName : conversation.sellerName;

  const initials = otherName
    .split(' ')
    .map((n: string) => n[0])
    .join('')
    .toUpperCase()
    .substring(0, 2);
  const opacity = useMemo(() => new Animated.Value(0), []);
  const translateY = useMemo(() => new Animated.Value(8), []);
  const hasEntered = useRef(false);
  const pressScale = usePressScale(motionReady, reduceMotion);

  useEffect(() => {
    if (!motionReady || hasEntered.current) return;
    hasEntered.current = true;
    if (reduceMotion) return;

    const entrance = Animated.parallel([
      Animated.timing(opacity, {
        toValue: 1,
        duration: 220,
        delay: Math.min(index, 6) * 40,
        useNativeDriver: Platform.OS !== 'web',
      }),
      Animated.timing(translateY, {
        toValue: 0,
        duration: 220,
        delay: Math.min(index, 6) * 40,
        useNativeDriver: Platform.OS !== 'web',
      }),
    ]);
    entrance.start();
    return () => entrance.stop();
  }, [index, motionReady, opacity, reduceMotion, translateY]);

  return (
    <Animated.View
      style={[
        motionReady && !reduceMotion && {
          opacity,
          transform: [{ translateY }],
        },
      ]}
    >
      <Animated.View style={pressScale.animatedStyle}>
        <Pressable
          onPress={onPress}
          onPressIn={pressScale.onPressIn}
          onPressOut={pressScale.onPressOut}
          style={styles.wrapper}
        >
          {conversation.productImageUrl ? (
            <Image
              source={{ uri: conversation.productImageUrl }}
              style={styles.productThumb}
              resizeMode="cover"
            />
          ) : (
            <View style={[styles.productThumb, styles.thumbPlaceholder]}>
              <MaterialCommunityIcons name="shopping-outline" size={26} color={tokens.colors.primary} />
            </View>
          )}
          <View style={styles.rightContainer}>
            <View style={styles.titleRow}>
              <Text style={styles.productName} numberOfLines={1} ellipsizeMode="tail">
                {conversation.productName}
              </Text>
              <Text style={styles.time} numberOfLines={1}>
                {formatTime(conversation.createdAt)}
              </Text>
            </View>
            <View style={styles.personRow}>
              <View style={styles.avatarContainer}>
                <LinearGradient
                  colors={[tokens.colors.softSurface, '#F5EEFC']}
                  start={{ x: 0, y: 0 }}
                  end={{ x: 1, y: 1 }}
                  style={styles.avatarSurface}
                >
                  <Text style={styles.avatarText}>{initials}</Text>
                </LinearGradient>
              </View>
              <Text style={styles.personName} numberOfLines={1} ellipsizeMode="tail">{otherName}</Text>
            </View>
            {conversation.lastMessage ? (
              <View style={styles.messagePreview}>
                <MaterialCommunityIcons name="message-text-outline" size={14} color={tokens.colors.primary} />
                <Text style={styles.lastMessage} numberOfLines={1} ellipsizeMode="tail">
                  {conversation.lastMessage}
                </Text>
              </View>
            ) : null}
          </View>
        </Pressable>
      </Animated.View>
    </Animated.View>
  );
}

function ConversationItemExport(props: {
  conversation: Conversation;
  onPress: () => void;
  index: number;
  motionReady: boolean;
  reduceMotion: boolean;
}) {
  return ConversationItemFunction(props);
}

export const ConversationItem = ConversationItemExport;

const styles = StyleSheet.create({
  wrapper: {
    flexDirection: 'row',
    alignItems: 'center',
    padding: tokens.spacing.md,
    borderRadius: tokens.radius.lg,
    backgroundColor: tokens.colors.surface,
    marginVertical: tokens.spacing.xs,
    ...tokens.shadows.card,
    borderWidth: 1,
    borderColor: 'rgba(255,255,255,0.9)',
  },
  productThumb: {
    width: 72,
    height: 76,
    borderRadius: 20,
    backgroundColor: tokens.colors.softSurface,
    borderWidth: 1,
    borderColor: tokens.colors.border,
  },
  thumbPlaceholder: {
    alignItems: 'center',
    justifyContent: 'center',
  },
  rightContainer: {
    flex: 1,
    minWidth: 0,
    marginLeft: tokens.spacing.sm,
  },
  titleRow: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: tokens.spacing.xs,
  },
  productName: {
    flex: 1,
    minWidth: 0,
    flexShrink: 1,
    ...tokens.typography.title,
    fontSize: 15,
    lineHeight: 19,
    color: tokens.colors.text,
  },
  time: {
    ...tokens.typography.medium,
    fontSize: 11,
    color: tokens.colors.textMuted,
    marginLeft: tokens.spacing.xs,
    overflow: 'hidden',
    paddingHorizontal: 8,
    paddingVertical: 4,
    borderRadius: tokens.radius.pill,
    backgroundColor: tokens.colors.background,
  },
  personRow: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: tokens.spacing.xs,
  },
  avatarContainer: {
    width: 30,
    height: 30,
    borderRadius: 15,
    justifyContent: 'center',
    alignItems: 'center',
    marginRight: tokens.spacing.xs,
    borderWidth: 1.5,
    borderColor: '#FFFFFF',
    ...tokens.shadows.bubble,
  },
  avatarSurface: {
    width: '100%',
    height: '100%',
    borderRadius: 15,
    alignItems: 'center',
    justifyContent: 'center',
    borderWidth: 1,
    borderColor: 'rgba(255,255,255,0.78)',
  },
  avatarText: {
    ...tokens.typography.title,
    fontSize: 12,
    color: tokens.colors.text,
  },
  personName: {
    flex: 1,
    minWidth: 0,
    flexShrink: 1,
    ...tokens.typography.medium,
    fontSize: 14,
    color: tokens.colors.textMuted,
  },
  lastMessage: {
    flex: 1,
    ...tokens.typography.body,
    fontSize: 12,
    color: tokens.colors.textMuted,
    marginLeft: 6,
  },
  messagePreview: {
    flexDirection: 'row',
    alignItems: 'center',
    marginTop: 2,
    paddingHorizontal: 8,
    paddingVertical: 6,
    borderRadius: 12,
    backgroundColor: '#F9F6FC',
  },
});