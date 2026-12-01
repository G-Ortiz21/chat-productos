export const colors = {
  primary: '#7954C8',
  heroDark: '#B69AE8',
  background: '#F6F0FC',
  softSurface: '#D8C8F5',
  surface: '#FFFFFF',
  warmSurface: '#FFF5EA',
  text: '#38304C',
  textMuted: '#8D829C',
  border: '#E8DFF2',
  error: '#DC2626',
  bubbleMine: '#7954C8',
  bubbleOther: '#FFF5EA',
};

export const typography = {
  heading: { fontFamily: 'Nunito', fontWeight: '800' as const },
  title: { fontFamily: 'Nunito', fontWeight: '700' as const },
  button: { fontFamily: 'Nunito', fontWeight: '700' as const },
  body: { fontFamily: 'Nunito Sans', fontWeight: '400' as const },
  medium: { fontFamily: 'Nunito Sans', fontWeight: '600' as const },
  bodyBold: { fontFamily: 'Nunito Sans', fontWeight: '700' as const },
};

export const spacing = {
  xs: 8,
  sm: 16,
  md: 24,
  lg: 32,
  xl: 48,
};

export const radius = {
  md: 16,
  lg: 24,
  xl: 32,
  pill: 999,
};

export const shadows = {
  card: {
    shadowColor: '#7954C8',
    shadowOpacity: 0.1,
    shadowRadius: 18,
    shadowOffset: { width: 0, height: 6 },
    elevation: 4,
  },
  bubble: {
    shadowColor: '#7954C8',
    shadowOpacity: 0.07,
    shadowRadius: 12,
    shadowOffset: { width: 0, height: 3 },
    elevation: 2,
  },
};