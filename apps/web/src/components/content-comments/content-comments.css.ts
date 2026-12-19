import { keyframes, style } from '@vanilla-extract/css';
import { vars } from '../../styles/theme.css';

const pulse = keyframes({
  '0%, 100%': { opacity: 0.55 },
  '50%': { opacity: 1 },
});

export const section = style({
  marginTop: vars.space.xxl,
  paddingTop: vars.space.xl,
  borderTop: `1px solid ${vars.color.line}`,
});

export const title = style({
  margin: `0 0 ${vars.space.md}`,
  fontSize: '0.82rem',
  fontWeight: 700,
  letterSpacing: '0.04em',
  textTransform: 'uppercase',
  color: vars.color.inkMuted,
});

export const composer = style({
  display: 'grid',
  gap: vars.space.sm,
  marginBottom: vars.space.xl,
});

export const textarea = style({
  width: '100%',
  minHeight: '7rem',
  resize: 'vertical',
  padding: vars.space.md,
  border: `1px solid ${vars.color.line}`,
  borderRadius: vars.radius.md,
  background: vars.color.surface,
  color: vars.color.ink,
  lineHeight: 1.5,
});

export const actions = style({
  display: 'flex',
  flexWrap: 'wrap',
  gap: vars.space.sm,
  alignItems: 'center',
});

export const primaryButton = style({
  border: 'none',
  background: vars.color.accent,
  color: '#fff',
  borderRadius: vars.radius.sm,
  padding: '0.7rem 1.1rem',
  cursor: 'pointer',
  fontWeight: 600,
  selectors: {
    '&:hover': { opacity: 0.92 },
    '&:disabled': { opacity: 0.5, cursor: 'not-allowed' },
  },
});

export const ghostButton = style({
  border: `1px solid ${vars.color.line}`,
  background: 'transparent',
  color: vars.color.ink,
  borderRadius: vars.radius.sm,
  padding: '0.55rem 0.9rem',
  cursor: 'pointer',
  fontWeight: 600,
  selectors: {
    '&:disabled': { opacity: 0.5, cursor: 'not-allowed' },
  },
});

export const textButton = style({
  border: 'none',
  background: 'transparent',
  color: vars.color.accent,
  cursor: 'pointer',
  fontWeight: 600,
  padding: 0,
  textDecoration: 'underline',
  textUnderlineOffset: '0.15em',
});

export const dangerButton = style({
  border: 'none',
  background: 'transparent',
  color: vars.color.danger,
  cursor: 'pointer',
  fontWeight: 600,
  padding: 0,
  textDecoration: 'underline',
  textUnderlineOffset: '0.15em',
});

export const notice = style({
  margin: 0,
  color: vars.color.inkMuted,
  lineHeight: 1.45,
});

export const error = style({
  margin: 0,
  color: vars.color.danger,
  lineHeight: 1.45,
});

export const status = style({
  padding: `${vars.space.xl} ${vars.space.md}`,
  textAlign: 'center',
  color: vars.color.inkMuted,
  border: `1px dashed ${vars.color.line}`,
  borderRadius: vars.radius.lg,
  background: 'rgba(255,252,246,0.7)',
});

export const statusError = style({
  background: vars.color.dangerSoft,
  color: vars.color.danger,
  borderStyle: 'solid',
  borderColor: 'transparent',
});

export const loading = style({
  animation: `${pulse} 1.2s ease infinite`,
});

export const list = style({
  listStyle: 'none',
  margin: 0,
  padding: 0,
  display: 'grid',
  gap: vars.space.lg,
});

export const item = style({
  display: 'grid',
  gridTemplateColumns: '2.5rem 1fr',
  gap: vars.space.md,
  paddingBottom: vars.space.lg,
  borderBottom: `1px solid ${vars.color.line}`,
});

export const avatar = style({
  width: '2.5rem',
  height: '2.5rem',
  borderRadius: '999px',
  objectFit: 'cover',
  background: vars.color.bgDeep,
});

export const avatarFallback = style({
  width: '2.5rem',
  height: '2.5rem',
  borderRadius: '999px',
  display: 'grid',
  placeItems: 'center',
  background: vars.color.accentSoft,
  color: vars.color.accent,
  fontWeight: 700,
});

export const meta = style({
  display: 'flex',
  flexWrap: 'wrap',
  gap: vars.space.sm,
  alignItems: 'baseline',
  marginBottom: vars.space.xs,
});

export const author = style({
  fontWeight: 700,
});

export const time = style({
  color: vars.color.inkSoft,
  fontSize: '0.85rem',
});

export const edited = style({
  color: vars.color.inkSoft,
  fontSize: '0.85rem',
});

export const body = style({
  margin: 0,
  lineHeight: 1.55,
  whiteSpace: 'pre-wrap',
});

export const itemActions = style({
  display: 'flex',
  flexWrap: 'wrap',
  gap: vars.space.md,
  marginTop: vars.space.sm,
});

export const likeButton = style({
  border: 'none',
  background: 'transparent',
  color: vars.color.inkMuted,
  cursor: 'pointer',
  fontWeight: 600,
  padding: 0,
  selectors: {
    '&:disabled': {
      cursor: 'default',
    },
  },
});

export const likeButtonActive = style({
  color: vars.color.accent,
});

export const loadMoreWrap = style({
  display: 'flex',
  justifyContent: 'center',
  marginTop: vars.space.xl,
});
