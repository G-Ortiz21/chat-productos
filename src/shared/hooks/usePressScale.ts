import { useEffect, useMemo } from 'react';
import { Animated, Platform } from 'react-native';

export function usePressScale(
  motionReady: boolean,
  reduceMotion: boolean,
  disabled = false,
) {
  const scale = useMemo(() => new Animated.Value(1), []);

  useEffect(() => {
    if (disabled || !motionReady || reduceMotion) {
      scale.stopAnimation();
      scale.setValue(1);
    }
  }, [disabled, motionReady, reduceMotion, scale]);

  const animateTo = (toValue: number) => {
    if (disabled || !motionReady || reduceMotion) return;

    Animated.spring(scale, {
      toValue,
      damping: 20,
      stiffness: 320,
      mass: 0.5,
      useNativeDriver: Platform.OS !== 'web',
    }).start();
  };

  return {
    animatedStyle: useMemo(
      () => ({ transform: [{ scale }] }),
      [scale],
    ),
    onPressIn: () => animateTo(0.97),
    onPressOut: () => animateTo(1),
  };
}
