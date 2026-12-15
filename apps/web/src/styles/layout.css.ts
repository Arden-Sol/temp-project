import { keyframes, style } from '@vanilla-extract/css';
import { vars } from './theme.css';

const rise = keyframes({
  from: { opacity: 0, transform: 'translateY(10px)' },
  to: { opacity: 1, transform: 'translateY(0)' },
});

export const shell = style({
  minHeight: '100dvh',
  display: 'flex',
  flexDirection: 'column',
  background: `radial-gradient(1200px 600px at 10% -10%, ${vars.color.accentSoft} 0%, transparent 55%),
    radial-gradient(900px 500px at 100% 0%, ${vars.color.badgeSoft} 0%, transparent 50%),
    ${vars.color.bg}`,
});

export const header = style({
  position: 'sticky',
  top: 0,
  zIndex: 20,
  backdropFilter: 'blur(12px)',
  background: 'rgba(243, 240, 232, 0.86)',
  borderBottom: `1px solid ${vars.color.line}`,
});

export const headerInner = style({
  maxWidth: vars.max.content,
  margin: '0 auto',
  padding: `${vars.space.md} ${vars.space.lg}`,
  display: 'flex',
  alignItems: 'center',
  justifyContent: 'space-between',
  gap: vars.space.md,
});

export const brand = style({
  fontFamily: vars.font.display,
  fontSize: '1.65rem',
  fontWeight: 650,
  letterSpacing: '-0.03em',
  color: vars.color.ink,
});

export const nav = style({
  display: 'flex',
  alignItems: 'center',
  gap: vars.space.sm,
});

export const tab = style({
  padding: '0.45rem 0.85rem',
  borderRadius: '999px',
  color: vars.color.inkMuted,
  transition: 'background 160ms ease, color 160ms ease',
  selectors: {
    '&:hover': {
      background: vars.color.bgDeep,
      color: vars.color.ink,
    },
  },
});

export const tabActive = style({
  background: vars.color.ink,
  color: vars.color.surface,
  selectors: {
    '&:hover': {
      background: vars.color.ink,
      color: vars.color.surface,
    },
  },
});

export const loginButton = style({
  border: `1px solid ${vars.color.line}`,
  background: vars.color.surface,
  color: vars.color.ink,
  borderRadius: '999px',
  padding: '0.45rem 0.95rem',
  cursor: 'pointer',
});

export const main = style({
  flex: 1,
  width: '100%',
  maxWidth: vars.max.content,
  margin: '0 auto',
  padding: `${vars.space.xl} ${vars.space.lg} ${vars.space.xxl}`,
  animation: `${rise} 420ms ease both`,
});

export const footer = style({
  borderTop: `1px solid ${vars.color.line}`,
  background: vars.color.bgDeep,
});

export const footerInner = style({
  maxWidth: vars.max.content,
  margin: '0 auto',
  padding: `${vars.space.lg}`,
  display: 'flex',
  flexWrap: 'wrap',
  gap: vars.space.md,
  justifyContent: 'space-between',
  color: vars.color.inkMuted,
  fontSize: '0.92rem',
});

export const footerLink = style({
  textDecoration: 'underline',
  textUnderlineOffset: '0.18em',
});
