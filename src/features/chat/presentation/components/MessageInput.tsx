import React, { useState } from 'react';
import { Animated, StyleSheet, View } from 'react-native';
import { IconButton, TextInput } from 'react-native-paper';
import * as tokens from '@/shared/theme/tokens';
import { usePressScale } from '@/shared/hooks/usePressScale';

type Props = {
  onSend: (content: string) => void;
  motionReady: boolean;
  reduceMotion: boolean;
};

export const MessageInput = ({ onSend, motionReady, reduceMotion }: Props) => {
  const [text, setText] = useState('');
  const canSend = text.trim().length > 0;
  const sendPress = usePressScale(motionReady, reduceMotion, !canSend);

  const handleSend = () => {
    if (!canSend) return;
    onSend(text.trim());
    setText('');
  };

  return (
    <View style={styles.container}>
      <TextInput
        value={text}
        onChangeText={setText}
        placeholder="Escribe un mensaje..."
        mode="outlined"
        left={<TextInput.Icon icon="message-outline" color={tokens.colors.textMuted} />}
        multiline
        numberOfLines={4}
        maxLength={1000}
        style={styles.input}
        outlineStyle={styles.inputOutline}
        contentStyle={styles.inputContent}
      />
      <Animated.View style={sendPress.animatedStyle}>
        <IconButton
          icon="send"
          disabled={!canSend}
          onPress={handleSend}
          onPressIn={sendPress.onPressIn}
          onPressOut={sendPress.onPressOut}
          style={[styles.sendButton, !canSend && styles.sendButtonDisabled]}
          iconColor="#FFFFFF"
          accessibilityLabel="Enviar mensaje"
        />
      </Animated.View>
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    flexDirection: 'row',
    alignItems: 'flex-end',
    paddingHorizontal: tokens.spacing.md,
    paddingVertical: tokens.spacing.sm,
    paddingBottom: tokens.spacing.md,
    backgroundColor: tokens.colors.warmSurface,
    borderTopLeftRadius: tokens.radius.xl,
    borderTopRightRadius: tokens.radius.xl,
    borderTopWidth: StyleSheet.hairlineWidth,
    borderColor: tokens.colors.border,
    paddingTop: tokens.spacing.md,
    ...tokens.shadows.card,
  },
  input: {
    flex: 1,
    backgroundColor: tokens.colors.surface,
    maxHeight: 120,
  },
  inputOutline: {
    borderRadius: tokens.radius.pill,
    borderColor: tokens.colors.border,
    borderWidth: 1,
  },
  inputContent: {
    ...tokens.typography.body,
    fontSize: 14,
    color: tokens.colors.text,
  },
  sendButton: {
    marginLeft: tokens.spacing.xs,
    marginBottom: 4,
    width: 48,
    height: 48,
    borderRadius: 24,
    backgroundColor: tokens.colors.primary,
    ...tokens.shadows.card,
  },
  sendButtonDisabled: {
    opacity: 0.5,
  },
});