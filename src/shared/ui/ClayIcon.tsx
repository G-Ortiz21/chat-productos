import React from 'react';
import { StyleSheet, View } from 'react-native';
import MaterialCommunityIcons from '@expo/vector-icons/MaterialCommunityIcons';
import { LinearGradient } from 'expo-linear-gradient';
import * as tokens from '../theme/tokens';

export type ClayIconName = React.ComponentProps<typeof MaterialCommunityIcons>['name'];

export const ClayIcon = ({
  name,
  size = 72,
}: {
  name: ClayIconName;
  size?: number;
}) => (
  <View style={[styles.shadow, { width: size, height: size, borderRadius: size * 0.34 }]}>
    <LinearGradient
      colors={['#FFFFFF', '#E8DDF7']}
      start={{ x: 0, y: 0 }}
      end={{ x: 1, y: 1 }}
      style={[
        styles.surface,
        { width: size, height: size, borderRadius: size * 0.34 },
      ]}
    >
      <View
        pointerEvents="none"
        style={[
          styles.highlight,
          {
            top: size * 0.12,
            left: size * 0.14,
            width: size * 0.36,
            height: Math.max(4, size * 0.08),
            borderRadius: size * 0.08,
          },
        ]}
      />
      <MaterialCommunityIcons
        name={name}
        size={Math.round(size * 0.54)}
        color={tokens.colors.primary}
        style={styles.glyph}
      />
    </LinearGradient>
  </View>
);

const styles = StyleSheet.create({
  shadow: {
    shadowColor: '#4C3475',
    shadowOpacity: 0.2,
    shadowRadius: 10,
    shadowOffset: { width: 0, height: 6 },
    elevation: 5,
  },
  surface: {
    alignItems: 'center',
    justifyContent: 'center',
    borderWidth: 2,
    borderColor: 'rgba(255,255,255,0.96)',
    overflow: 'hidden',
  },
  highlight: {
    position: 'absolute',
    backgroundColor: 'rgba(255,255,255,0.78)',
    transform: [{ rotate: '-28deg' }],
  },
  glyph: {
    textShadowColor: 'rgba(55,37,96,0.22)',
    textShadowOffset: { width: 0, height: 2 },
    textShadowRadius: 2,
  },
});
