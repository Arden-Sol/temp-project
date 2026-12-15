import { style } from '@vanilla-extract/css';
import { vars } from '../../styles/theme.css';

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
