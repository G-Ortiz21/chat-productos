import { useEffect, useState } from 'react';
import { AccessibilityInfo } from 'react-native';

type MotionPreference = {
  ready: boolean;
  reduced: boolean;
};

export function useMotionPreference(): MotionPreference {
  const [preference, setPreference] = useState<MotionPreference>({
    ready: false,
    reduced: true,
  });

  useEffect(() => {
    let active = true;
    const updatePreference = (reduced: boolean) => {
      if (active) {
        setPreference({ ready: true, reduced });
      }
    };
    const subscription = AccessibilityInfo.addEventListener(
      'reduceMotionChanged',
      updatePreference,
    );

    void AccessibilityInfo.isReduceMotionEnabled().then(updatePreference);

    return () => {
      active = false;
      subscription.remove();
    };
  }, []);

  return preference;
}
