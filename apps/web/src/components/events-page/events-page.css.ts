import { keyframes, style } from '@vanilla-extract/css';
import { vars } from '../../styles/theme.css';

const fadeUp = keyframes({
  from: { opacity: 0, transform: 'translateY(12px)' },
  to: { opacity: 1, transform: 'translateY(0)' },
});

const pulse = keyframes({
  '0%, 100%': { opacity: 0.55 },
  '50%': { opacity: 1 },
});

export const pageIntro = style({
  marginBottom: vars.space.xl,
});

export const pageTitle = style({
  margin: 0,
  fontFamily: vars.font.display,
  fontSize: 'clamp(2rem, 4vw, 2.75rem)',
  fontWeight: 650,
  letterSpacing: '-0.03em',
  lineHeight: 1.1,
});

export const pageLead = style({
  margin: `${vars.space.sm} 0 0`,
  color: vars.color.inkMuted,
  maxWidth: '36rem',
  lineHeight: 1.5,
});

export const toolbar = style({
  display: 'grid',
  gap: vars.space.md,
  marginBottom: vars.space.xl,
  padding: vars.space.lg,
  background: vars.color.surface,
  border: `1px solid ${vars.color.line}`,
  borderRadius: vars.radius.lg,
  boxShadow: vars.shadow.soft,
});

export const toolbarRow = style({
  display: 'grid',
  gap: vars.space.md,
  gridTemplateColumns: '1fr',
  '@media': {
    '(min-width: 720px)': {
      gridTemplateColumns: '1.4fr 1fr 1fr',
      alignItems: 'end',
    },
  },
});

export const toolbarRowSecondary = style({
  display: 'grid',
  gap: vars.space.md,
  gridTemplateColumns: '1fr',
  '@media': {
    '(min-width: 720px)': {
      gridTemplateColumns: '1fr 1fr auto auto',
      alignItems: 'end',
    },
  },
});

export const field = style({
  display: 'grid',
  gap: vars.space.xs,
});

export const label = style({
  fontSize: '0.82rem',
  fontWeight: 600,
  color: vars.color.inkMuted,
  letterSpacing: '0.02em',
  textTransform: 'uppercase',
});

export const control = style({
  width: '100%',
  border: `1px solid ${vars.color.line}`,
  background: vars.color.bg,
  borderRadius: vars.radius.sm,
  padding: '0.7rem 0.85rem',
  color: vars.color.ink,
  outline: 'none',
  selectors: {
    '&:focus': {
      borderColor: vars.color.accent,
      boxShadow: `0 0 0 3px ${vars.color.accentSoft}`,
    },
  },
});

export const actions = style({
  display: 'flex',
  gap: vars.space.sm,
  flexWrap: 'wrap',
});

export const primaryButton = style({
  border: 'none',
  background: vars.color.accent,
  color: '#fff',
  borderRadius: vars.radius.sm,
  padding: '0.7rem 1.1rem',
  cursor: 'pointer',
  fontWeight: 600,
  transition: 'transform 160ms ease, opacity 160ms ease',
  selectors: {
    '&:hover': { opacity: 0.92 },
    '&:active': { transform: 'translateY(1px)' },
    '&:disabled': { opacity: 0.5, cursor: 'not-allowed' },
  },
});

export const ghostButton = style({
  border: `1px solid ${vars.color.line}`,
  background: 'transparent',
  color: vars.color.ink,
  borderRadius: vars.radius.sm,
  padding: '0.7rem 1.1rem',
  cursor: 'pointer',
  fontWeight: 600,
});

export const sortHint = style({
  margin: 0,
  color: vars.color.inkSoft,
  fontSize: '0.92rem',
});

export const list = style({
  listStyle: 'none',
  margin: 0,
  padding: 0,
  display: 'grid',
  gap: vars.space.lg,
});

export const item = style({
  paddingBottom: vars.space.lg,
  borderBottom: `1px solid ${vars.color.line}`,
  animation: `${fadeUp} 380ms ease both`,
});

export const itemLink = style({
  display: 'grid',
  gridTemplateColumns: '1fr',
  gap: vars.space.md,
  color: 'inherit',
  '@media': {
    '(min-width: 640px)': {
      gridTemplateColumns: '11rem minmax(0, 1fr)',
      gap: vars.space.lg,
      alignItems: 'stretch',
    },
  },
});

export const media = style({
  position: 'relative',
  overflow: 'hidden',
  borderRadius: vars.radius.md,
  background: vars.color.bgDeep,
  aspectRatio: '4 / 3',
  minHeight: '9rem',
});

export const mediaImage = style({
  width: '100%',
  height: '100%',
  objectFit: 'cover',
  transition: 'transform 320ms ease',
  selectors: {
    [`${itemLink}:hover &`]: {
      transform: 'scale(1.03)',
    },
  },
});

export const mediaFallback = style({
  width: '100%',
  height: '100%',
  display: 'grid',
  placeItems: 'center',
  color: vars.color.inkSoft,
  fontSize: '0.9rem',
  background: `linear-gradient(145deg, ${vars.color.bgDeep}, ${vars.color.accentSoft})`,
});

export const body = style({
  display: 'flex',
  flexDirection: 'column',
  gap: vars.space.sm,
  minWidth: 0,
});

export const metaRow = style({
  display: 'flex',
  flexWrap: 'wrap',
  gap: vars.space.sm,
  alignItems: 'center',
});

export const region = style({
  color: vars.color.inkMuted,
  fontSize: '0.95rem',
  fontWeight: 600,
});

export const badge = style({
  display: 'inline-flex',
  alignItems: 'center',
  padding: '0.2rem 0.55rem',
  borderRadius: '999px',
  background: vars.color.badgeSoft,
  color: vars.color.badge,
  fontSize: '0.78rem',
  fontWeight: 700,
  letterSpacing: '0.02em',
});

export const title = style({
  margin: 0,
  fontFamily: vars.font.display,
  fontSize: '1.35rem',
  lineHeight: 1.25,
  letterSpacing: '-0.02em',
});

export const period = style({
  margin: 0,
  color: vars.color.inkMuted,
  fontSize: '0.95rem',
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

export const loadMoreWrap = style({
  display: 'flex',
  justifyContent: 'center',
  marginTop: vars.space.xl,
});
