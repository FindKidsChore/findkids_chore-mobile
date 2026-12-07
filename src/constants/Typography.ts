import { TextStyle, Platform } from 'react-native';

const systemFont = Platform.select({ ios: undefined, android: 'Roboto' });

export const FontFamily = {
  regular: systemFont,
  medium: systemFont,
  semiBold: systemFont,
  bold: systemFont,
};

export const Typography: Record<string, TextStyle> = {
  h1: {
    fontFamily: systemFont,
    fontWeight: 'bold',
    fontSize: 32,
    lineHeight: 40,
  },
  h2: {
    fontFamily: systemFont,
    fontWeight: 'bold',
    fontSize: 24,
    lineHeight: 32,
  },
  h3: {
    fontFamily: systemFont,
    fontWeight: '600',
    fontSize: 20,
    lineHeight: 28,
  },
  bodyLarge: {
    fontFamily: systemFont,
    fontWeight: 'normal',
    fontSize: 18,
    lineHeight: 26,
  },
  bodyMedium: {
    fontFamily: systemFont,
    fontWeight: 'normal',
    fontSize: 16,
    lineHeight: 24,
  },
  bodySmall: {
    fontFamily: systemFont,
    fontWeight: '500',
    fontSize: 14,
    lineHeight: 20,
  },
  button: {
    fontFamily: systemFont,
    fontWeight: '600',
    fontSize: 18,
    lineHeight: 24,
  },
};
