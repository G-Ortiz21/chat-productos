import React, { useCallback, useEffect, useRef } from 'react';
import {
  FlatList,
  Image,
  KeyboardAvoidingView,
  Platform,
  StyleSheet,
  View,
} from 'react-native';
import { Text } from 'react-native-paper';
import MaterialCommunityIcons from '@expo/vector-icons/MaterialCommunityIcons';
import { LinearGradient } from 'expo-linear-gradient';
import { useLocalSearchParams } from 'expo-router';
import { useAuth } from '@/features/auth/presentation/hooks/AuthProvider';
import { MessageBubble } from '@/features/chat/presentation/components/MessageBubble';
import { MessageInput } from '@/features/chat/presentation/components/MessageInput';
import { useConversations } from '@/features/chat/presentation/hooks/useConversations';
import { useMessages } from '@/features/chat/presentation/hooks/useMessages';
import { useProducts } from '@/features/chat/presentation/hooks/useProducts';
import type { Message } from '@/features/chat/domain/entities/Message';
import { EmptyState } from '@/shared/ui/EmptyState';
import { LoadingState } from '@/shared/ui/LoadingState';
import * as tokens from '@/shared/theme/tokens';
import { useMotionPreference } from '@/shared/hooks/useMotionPreference';

export const ChatScreen = () => {
  const { id } = useLocalSearchParams<{ id: string }>();
  const conversationId = typeof id === 'string' ? id : '';
  const { user } = useAuth();
  const { messages, loading, error, send } = useMessages(conversationId);
  const { conversations } = useConversations();
  const { products } = useProducts();
  const motion = useMotionPreference();
  const listRef = useRef<FlatList<Message>>(null);

  const conversation = conversations.find((c) => c.id === conversationId);
  const product = products.find((p) => p.id === conversation?.productId);
  const firstAnimatedMessageIndex = Math.max(0, messages.length - 6);

  useEffect(() => {
    if (messages.length > 0) {
      listRef.current?.scrollToEnd({ animated: true });
    }
  }, [messages.length]);

  const renderItem = useCallback(
    ({ item, index }: { item: Message; index: number }) => (
      <MessageBubble
        message={item}
        isMine={item.senderId === user?.id}
        motionReady={motion.ready}
        reduceMotion={motion.reduced}
        shouldAnimate={index >= firstAnimatedMessageIndex}
        animationIndex={index - firstAnimatedMessageIndex}
      />
    ),
    [firstAnimatedMessageIndex, motion.ready, motion.reduced, user?.id],
  );

  if (!user || (loading && messages.length === 0)) {
    return <LoadingState text="Cargando mensajes" />;
  }

  if (error && messages.length === 0) {
    return (
      <View style={styles.centered}>
        <Text style={styles.errorText}>{error}</Text>
      </View>
    );
  }

  const productName = conversation?.productName || product?.name || 'Producto';
  const productImageUrl = conversation?.productImageUrl || product?.imageUrl;
  const productPrice = product?.price;
  const otherName =
    conversation && user.role === 'seller'
      ? conversation.customerName
      : conversation?.sellerName;
  const otherInitials = otherName
    ?.trim()
    .split(/\s+/)
    .map((part) => part[0])
    .join('')
    .toUpperCase()
    .slice(0, 2);

  return (
    <View style={styles.root}>
      <View pointerEvents="none" style={styles.chatDecorations}>
        <View style={styles.chatOrbTop} />
        <View style={styles.chatOrbBottom} />
      </View>
      <KeyboardAvoidingView
        style={styles.container}
        behavior={Platform.OS === 'ios' ? 'padding' : 'height'}
        keyboardVerticalOffset={Platform.OS === 'ios' ? 90 : 0}
      >
        <View style={styles.productCard}>
          {otherName ? (
            <View style={styles.conversationHeader}>
              <View style={styles.participantAvatar}>
                <LinearGradient
                  colors={[tokens.colors.softSurface, '#F5EEFC']}
                  start={{ x: 0, y: 0 }}
                  end={{ x: 1, y: 1 }}
                  style={styles.participantAvatarSurface}
                >
                  <Text style={styles.participantInitials}>{otherInitials}</Text>
                </LinearGradient>
              </View>
              <View style={styles.participantInfo}>
                <Text style={styles.participantName} numberOfLines={1}>{otherName}</Text>
              </View>
              <View style={styles.headerMessageIcon}>
                <MaterialCommunityIcons name="message-text-outline" size={18} color={tokens.colors.primary} />
              </View>
            </View>
          ) : null}
          <View style={styles.productContext}>
            {productImageUrl ? (
              <Image source={{ uri: productImageUrl }} style={styles.productImage} />
            ) : (
              <View style={[styles.productImage, styles.productPlaceholder]}>
                <MaterialCommunityIcons name="shopping-outline" size={24} color={tokens.colors.primary} />
              </View>
            )}
            <View style={styles.productInfo}>
              <Text style={styles.productEyebrow}>SOBRE ESTE PRODUCTO</Text>
              <Text style={styles.productName} numberOfLines={2} ellipsizeMode="tail">{productName}</Text>
              {productPrice ? (
                <Text style={styles.productPrice} numberOfLines={1} ellipsizeMode="tail">
                  {productPrice}
                </Text>
              ) : null}
            </View>
          </View>
        </View>

        <FlatList
          ref={listRef}
          data={messages}
          keyExtractor={(item) => item.id}
          renderItem={renderItem}
          contentContainerStyle={styles.messages}
          keyboardShouldPersistTaps="handled"
          ListEmptyComponent={
            <EmptyState
              icon="chat-outline"
              title="Escribe el primer mensaje"
              subtitle="Pregunta por disponibilidad, tallas o envío"
            />
          }
        />
      </KeyboardAvoidingView>

      <MessageInput
        onSend={send}
        motionReady={motion.ready}
        reduceMotion={motion.reduced}
      />
    </View>
  );
};

const styles = StyleSheet.create({
  centered: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    backgroundColor: tokens.colors.background,
    padding: tokens.spacing.md,
  },
  errorText: {
    color: tokens.colors.error,
    textAlign: 'center',
  },
  root: {
    flex: 1,
    backgroundColor: tokens.colors.background,
  },
  chatDecorations: {
    position: 'absolute',
    top: 0,
    right: 0,
    bottom: 0,
    left: 0,
    overflow: 'hidden',
  },
  chatOrbTop: {
    position: 'absolute',
    top: 170,
    right: -72,
    width: 170,
    height: 170,
    borderRadius: 85,
    backgroundColor: 'rgba(216,200,245,0.2)',
  },
  chatOrbBottom: {
    position: 'absolute',
    bottom: 120,
    left: -44,
    width: 110,
    height: 110,
    borderRadius: 55,
    backgroundColor: 'rgba(182,154,232,0.1)',
  },
  container: {
    flex: 1,
  },
  productCard: {
    backgroundColor: tokens.colors.warmSurface,
    marginHorizontal: tokens.spacing.md,
    marginTop: tokens.spacing.sm,
    marginBottom: tokens.spacing.sm,
    paddingHorizontal: tokens.spacing.sm,
    paddingVertical: tokens.spacing.sm,
    borderRadius: tokens.radius.xl,
    borderWidth: 1,
    borderColor: 'rgba(255,255,255,0.95)',
    ...tokens.shadows.card,
  },
  conversationHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingBottom: tokens.spacing.sm,
    marginBottom: tokens.spacing.sm,
    borderBottomWidth: StyleSheet.hairlineWidth,
    borderBottomColor: tokens.colors.border,
  },
  participantAvatar: {
    width: 42,
    height: 42,
    borderRadius: 21,
    alignItems: 'center',
    justifyContent: 'center',
    borderWidth: 2,
    borderColor: '#FFFFFF',
    ...tokens.shadows.bubble,
  },
  participantAvatarSurface: {
    width: '100%',
    height: '100%',
    borderRadius: 19,
    alignItems: 'center',
    justifyContent: 'center',
    borderWidth: 1,
    borderColor: 'rgba(255,255,255,0.8)',
  },
  participantInitials: {
    ...tokens.typography.title,
    fontSize: 13,
    color: tokens.colors.primary,
  },
  participantInfo: {
    flex: 1,
    marginLeft: tokens.spacing.sm,
  },
  participantName: {
    ...tokens.typography.title,
    fontSize: 15,
    color: tokens.colors.text,
    flexShrink: 1,
  },
  headerMessageIcon: {
    width: 36,
    height: 36,
    borderRadius: 18,
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: tokens.colors.surface,
    borderWidth: 1,
    borderColor: tokens.colors.border,
  },
  productContext: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  productImage: {
    width: 60,
    height: 60,
    borderRadius: 18,
    marginRight: tokens.spacing.sm,
    backgroundColor: tokens.colors.softSurface,
    borderWidth: 1,
    borderColor: tokens.colors.border,
  },
  productPlaceholder: {
    alignItems: 'center',
    justifyContent: 'center',
  },
  productInfo: {
    flex: 1,
  },
  productName: {
    ...tokens.typography.title,
    fontSize: 15,
    color: tokens.colors.text,
  },
  productEyebrow: {
    ...tokens.typography.medium,
    fontSize: 9,
    letterSpacing: 0.7,
    color: tokens.colors.textMuted,
    marginBottom: 3,
  },
  productPrice: {
    ...tokens.typography.bodyBold,
    fontSize: 15,
    color: tokens.colors.primary,
    marginTop: 4,
  },
  messages: {
    paddingHorizontal: tokens.spacing.md,
    paddingBottom: tokens.spacing.lg,
    flexGrow: 1,
  },
});