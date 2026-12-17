import { createGlobalTheme, globalStyle } from '@vanilla-extract/css';

export const vars = createGlobalTheme(':root', {
  color: {
    bg: '#f3f0e8',
    bgDeep: '#e7e1d4',
    ink: '#1c1914',
    inkMuted: '#5c564c',
    inkSoft: '#8a8276',
    line: '#d4cdc0',
    surface: '#fffcf6',
    accent: '#0f6b5c',
    accentSoft: '#d8efe9',
    badge: '#c45c26',
    badgeSoft: '#f8e4d8',
    danger: '#9b2c2c',
    dangerSoft: '#f8e4e4',
  },
  font: {
    sans: '"Pretendard Variable", Pretendard, "Noto Sans KR", sans-serif',
    display:
      'var(--font-fraunces), "Iowan Old Style", "Palatino Linotype", serif',
  },
  space: {
    xs: '0.25rem',
    sm: '0.5rem',
    md: '1rem',
    lg: '1.5rem',
    xl: '2rem',
    xxl: '3rem',
  },
  radius: {
    sm: '0.5rem',
    md: '0.875rem',
    lg: '1.25rem',
  },
  shadow: {
    soft: '0 10px 30px rgba(28, 25, 20, 0.08)',
  },
  max: {
    content: '72rem',
  },
});

globalStyle('*, *::before, *::after', {
  boxSizing: 'border-box',
});

globalStyle('html, body', {
  margin: 0,
  padding: 0,
  minHeight: '100%',
  background: vars.color.bg,
  color: vars.color.ink,
  fontFamily: vars.font.sans,
  WebkitFontSmoothing: 'antialiased',
});

globalStyle('a', {
  color: 'inherit',
  textDecoration: 'none',
});

globalStyle('button, input, select, textarea', {
  font: 'inherit',
});

globalStyle('img', {
  display: 'block',
  maxWidth: '100%',
});
