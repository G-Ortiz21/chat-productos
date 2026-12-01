import React, { useEffect, useMemo, useRef } from 'react';
import { Animated, Platform, StyleSheet } from 'react-native';
import { LinearGradient } from 'expo-linear-gradient';
import { Text } from 'react-native-paper';
import { bubbleMine, bubbleOther } from '@/shared/theme/theme';
import * as tokens from '@/shared/theme/tokens';

type Message = {
  content: string;
  senderId: string;
  createdAt: Date;
};

type Props = {
  message: Message;
  isMine: boolean;
  motionReady: boolean;
  reduceMotion: boolean;
  shouldAnimate: boolean;
  animationIndex: number;
};

const formatTime = (date: Date) =>
  date.toLocaleTimeString('es-ES', { hour: '2-digit', minute: '2-digit' });

export const MessageBubble = ({
  message,
  isMine,
  motionReady,
  reduceMotion,
  shouldAnimate,
  animationIndex,
}: Props) => {
  const opacity = useMemo(() => new Animated.Value(0), []);
  const translateY = useMemo(() => new Animated.Value(6), []);
  const hasEntered = useRef(false);

  useEffect(() => {
    if (!motionReady || !shouldAnimate || hasEntered.current) return;
    hasEntered.current = true;
    if (reduceMotion) return;

    const entrance = Animated.parallel([
      Animated.timing(opacity, {
        toValue: 1,
        duration: 180,
        delay: Math.min(animationIndex, 5) * 28,
        useNativeDriver: Platform.OS !== 'web',
      }),
      Animated.timing(translateY, {
        toValue: 0,
        duration: 180,
        delay: Math.min(animationIndex, 5) * 28,
        useNativeDriver: Platform.OS !== 'web',
      }),
    ]);
    entrance.start();
    return () => entrance.stop();
  }, [animationIndex, motionReady, opacity, reduceMotion, shouldAnimate, translateY]);

  return (
    <Animated.View
      style={[
        styles.row,
        isMine ? styles.rowMine : styles.rowOther,
        motionReady && !reduceMotion && shouldAnimate && {
          opacity,
          transform: [{ translateY }],
        },
      ]}
    >
      <LinearGradient
        colors={isMine ? ['#9A83D8', bubbleMine] : ['#FFFFFF', bubbleOther]}
        start={{ x: 0, y: 0 }}
        end={{ x: 1, y: 1 }}
        style={[
          styles.bubble,
          isMine ? styles.bubbleMine : styles.bubbleOther,
        ]}
      >
        <Text style={[styles.text, { color: isMine ? '#FFFFFF' : tokens.colors.text }]}>
          {message.content}
        </Text>
      </LinearGradient>
      <Text style={[styles.time, isMine ? styles.timeMine : styles.timeOther]}>
        {formatTime(message.createdAt)}
      </Text>
    </Animated.View>
  );
};

const styles = StyleSheet.create({
  row: {
    marginVertical: 6,
    maxWidth: '80%',
  },
  rowMine: {
    alignSelf: 'flex-end',
    alignItems: 'flex-end',
  },
  rowOther: {
    alignSelf: 'flex-start',
    alignItems: 'flex-start',
  },
  bubble: {
    paddingHorizontal: 16,
    paddingVertical: 12,
    borderRadius: 23,
    maxWidth: '100%',
    borderWidth: 1,
    ...tokens.shadows.bubble,
  },
  bubbleMine: {
    borderBottomRightRadius: 7,
    borderColor: 'rgba(255,255,255,0.28)',
  },
  bubbleOther: {
    borderBottomLeftRadius: 7,
    borderColor: tokens.colors.border,
  },
  text: {
    ...tokens.typography.body,
    fontSize: 15,
    lineHeight: 22,
  },
  time: {
    marginTop: 4,
    ...tokens.typography.medium,
    fontSize: 11,
    color: tokens.colors.textMuted,
  },
  timeMine: {
    textAlign: 'right',
  },
  timeOther: {
    textAlign: 'left',
  },
});