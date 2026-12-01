import React, { useCallback } from 'react';
import {
  FlatList,
  RefreshControl,
  StyleSheet,
  View,
} from 'react-native';
import MaterialCommunityIcons from '@expo/vector-icons/MaterialCommunityIcons';
import { Text } from 'react-native-paper';
import { useRouter } from 'expo-router';
import { useAuth } from '@/features/auth/presentation/hooks/AuthProvider';
import { ConversationItem } from '@/features/chat/presentation/components/ConversationItem';
import { useConversations } from '@/features/chat/presentation/hooks/useConversations';
import type { Conversation } from '@/features/chat/domain/entities/Conversation';
import { EmptyState } from '@/shared/ui/EmptyState';
import { ErrorState } from '@/shared/ui/ErrorState';
import { LoadingState } from '@/shared/ui/LoadingState';
import * as tokens from '@/shared/theme/tokens';
import { useMotionPreference } from '@/shared/hooks/useMotionPreference';

export const ConversationsScreen = () => {
  const router = useRouter();
  const { user } = useAuth();
  const motion = useMotionPreference();
  const { conversations, loading, error, reload } = useConversations();

  const renderItem = useCallback(
    ({ item, index }: { item: Conversation; index: number }) => (
      <ConversationItem
        conversation={item}
        index={index}
        motionReady={motion.ready}
        reduceMotion={motion.reduced}
        onPress={() =>
          router.push({ pathname: '/chat/[id]', params: { id: item.id } })
        }
      />
    ),
    [motion.ready, motion.reduced, router],
  );

  if (loading && conversations.length === 0) {
    return <LoadingState text="Cargando conversaciones" />;
  }

  if (error) {
    return <ErrorState message={error} onRetry={reload} />;
  }

  if (conversations.length === 0) {
    if (user?.role === 'seller') {
      return (
        <EmptyState
          icon="message-text-outline"
          title="Todavía no hay preguntas"
          subtitle="Cuando un cliente te escriba, aparecerá aquí"
        />
      );
    }
    return (
      <EmptyState
        icon="message-text-outline"
        title="Aún no tienes conversaciones"
        subtitle="Pregunta por un producto para empezar"
        actionLabel="Ver productos"
        onAction={() => router.push('/products')}
      />
    );
  }

  return (
    <FlatList
      style={styles.container}
      data={conversations}
      keyExtractor={(item) => item.id}
      renderItem={renderItem}
      ListHeaderComponent={
        <View style={styles.listHeader}>
          <View style={styles.headerIcon}>
            <MaterialCommunityIcons name="message-text-outline" size={23} color={tokens.colors.primary} />
          </View>
          <View style={styles.headerCopy}>
            <Text style={styles.headerEyebrow}>TU ESPACIO DE CONFIANZA</Text>
            <Text style={styles.headerTitle}>Sigue la conversación</Text>
          </View>
        </View>
      }
      contentContainerStyle={styles.list}
      refreshControl={
        <RefreshControl
          refreshing={loading}
          onRefresh={reload}
          tintColor={tokens.colors.primary}
          colors={[tokens.colors.primary]}
          progressBackgroundColor={tokens.colors.warmSurface}
        />
      }
    />
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: tokens.colors.background,
  },
  list: {
    padding: tokens.spacing.md,
    flexGrow: 1,
  },
  listHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: tokens.spacing.sm,
    paddingHorizontal: 2,
  },
  headerIcon: {
    width: 48,
    height: 48,
    alignItems: 'center',
    justifyContent: 'center',
    borderRadius: 18,
    backgroundColor: tokens.colors.softSurface,
    borderWidth: 2,
    borderColor: '#FFFFFF',
    ...tokens.shadows.bubble,
  },
  headerCopy: {
    flex: 1,
    marginLeft: tokens.spacing.sm,
  },
  headerEyebrow: {
    ...tokens.typography.medium,
    fontSize: 9,
    letterSpacing: 0.9,
    color: tokens.colors.primary,
    marginBottom: 3,
  },
  headerTitle: {
    ...tokens.typography.heading,
    fontSize: 19,
    color: tokens.colors.text,
    letterSpacing: -0.3,
  },
});