// constants/theme.ts
import { Platform } from 'react-native';

// Только тёмная космическая тема
export const Colors = {
  dark: {
    text: '#FFFFFF',
    background: '#0A0E17',
    tint: '#48C9FF',
    icon: '#A0A0C0',
    tabIconDefault: '#A0A0C0',
    tabIconSelected: '#48C9FF',
    accentPurple: '#9D4EDD',
    accentYellow: '#FFC857',
    accentCyan: '#4CC9F0',
    cardBg: 'rgba(26, 31, 60, 0.6)',
    cardBorder: 'rgba(72, 201, 255, 0.1)',
  },
};

// Для удобства - экспортируем только тёмную тему
export const AppColors = Colors.dark;

export const Fonts = Platform.select({
  ios: {
    sans: 'system-ui',
    serif: 'ui-serif',
    rounded: 'ui-rounded',
    mono: 'ui-monospace',
  },
  default: {
    sans: 'normal',
    serif: 'serif',
    rounded: 'normal',
    mono: 'monospace',
  },
  web: {
    sans: "system-ui, -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, Helvetica, Arial, sans-serif",
    serif: "Georgia, 'Times New Roman', serif",
    rounded: "'SF Pro Rounded', 'Hiragino Maru Gothic ProN', Meiryo, 'MS PGothic', sans-serif",
    mono: "SFMono-Regular, Menlo, Monaco, Consolas, 'Liberation Mono', 'Courier New', monospace",
  },
});

// Типизация для использования в приложении
export type ThemeColors = typeof Colors.dark;
export type ThemeFonts = typeof Fonts;