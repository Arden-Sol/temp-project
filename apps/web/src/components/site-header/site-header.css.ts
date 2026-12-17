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

export const loginWrap = style({
  display: 'flex',
  flexDirection: 'column',
  alignItems: 'flex-end',
  gap: vars.space.xs,
  maxWidth: '16rem',
});

export const loginNotice = style({
  margin: 0,
  color: vars.color.inkMuted,
  fontSize: '0.75rem',
  lineHeight: 1.35,
  textAlign: 'right',
});

export const profileWrap = style({
  position: 'relative',
});

export const avatarButton = style({
  border: `1px solid ${vars.color.line}`,
  background: vars.color.surface,
  borderRadius: '999px',
  padding: 0,
  width: '2.25rem',
  height: '2.25rem',
  overflow: 'hidden',
  cursor: 'pointer',
});

export const avatar = style({
  width: '100%',
  height: '100%',
  objectFit: 'cover',
  display: 'block',
});

export const avatarFallback = style({
  display: 'flex',
  alignItems: 'center',
  justifyContent: 'center',
  width: '100%',
  height: '100%',
  color: vars.color.ink,
  fontWeight: 650,
});

export const menu = style({
  position: 'absolute',
  right: 0,
  top: 'calc(100% + 0.4rem)',
  minWidth: '10rem',
  background: vars.color.surface,
  border: `1px solid ${vars.color.line}`,
  borderRadius: vars.radius.sm,
  boxShadow: vars.shadow.soft,
  padding: vars.space.xs,
  display: 'flex',
  flexDirection: 'column',
  zIndex: 30,
});

export const menuItem = style({
  border: 0,
  background: 'transparent',
  textAlign: 'left',
  padding: '0.55rem 0.7rem',
  borderRadius: vars.radius.sm,
  cursor: 'pointer',
  color: vars.color.ink,
  selectors: {
    '&:hover': {
      background: vars.color.bgDeep,
    },
  },
});

export const banner = style({
  margin: 0,
  padding: `${vars.space.sm} ${vars.space.lg}`,
  background: vars.color.badgeSoft,
  color: vars.color.ink,
  textAlign: 'center',
});

export const dialogBackdrop = style({
  position: 'fixed',
  inset: 0,
  background: 'rgba(28, 25, 20, 0.35)',
  display: 'flex',
  alignItems: 'center',
  justifyContent: 'center',
  padding: vars.space.lg,
  zIndex: 40,
});

export const dialog = style({
  width: 'min(28rem, 100%)',
  background: vars.color.surface,
  borderRadius: vars.radius.md,
  padding: vars.space.lg,
  boxShadow: vars.shadow.soft,
});

export const dialogActions = style({
  display: 'flex',
  justifyContent: 'flex-end',
  gap: vars.space.sm,
  marginTop: vars.space.md,
});

export const dangerButton = style({
  border: 0,
  background: vars.color.danger,
  color: vars.color.surface,
  borderRadius: '999px',
  padding: '0.45rem 0.95rem',
  cursor: 'pointer',
});
