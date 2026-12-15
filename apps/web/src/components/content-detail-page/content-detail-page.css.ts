import { keyframes, style } from '@vanilla-extract/css';
import { vars } from '../../styles/theme.css';

const fadeIn = keyframes({
  from: { opacity: 0 },
  to: { opacity: 1 },
});

export const backLink = style({
  display: 'inline-block',
  marginBottom: vars.space.lg,
  color: vars.color.inkMuted,
  fontWeight: 600,
  fontSize: '0.95rem',
  selectors: {
    '&:hover': { color: vars.color.accent },
  },
});

export const privateBanner = style({
  marginBottom: vars.space.lg,
  padding: `${vars.space.md} ${vars.space.lg}`,
  borderRadius: vars.radius.md,
  background: vars.color.dangerSoft,
  color: vars.color.danger,
  fontWeight: 600,
  lineHeight: 1.45,
});

export const headerBlock = style({
  marginBottom: vars.space.xl,
  animation: `${fadeIn} 320ms ease both`,
});

export const metaRow = style({
  display: 'flex',
  flexWrap: 'wrap',
  gap: vars.space.sm,
  alignItems: 'center',
  marginBottom: vars.space.sm,
});

export const region = style({
  color: vars.color.inkMuted,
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
});

export const badgeMuted = style({
  display: 'inline-flex',
  alignItems: 'center',
  padding: '0.2rem 0.55rem',
  borderRadius: '999px',
  background: vars.color.bgDeep,
  color: vars.color.inkMuted,
  fontSize: '0.78rem',
  fontWeight: 700,
});

export const title = style({
  margin: 0,
  fontFamily: vars.font.display,
  fontSize: 'clamp(1.75rem, 3.5vw, 2.5rem)',
  letterSpacing: '-0.03em',
  lineHeight: 1.15,
});

export const period = style({
  margin: `${vars.space.sm} 0 0`,
  color: vars.color.inkMuted,
});

export const gallery = style({
  marginBottom: vars.space.xl,
  animation: `${fadeIn} 420ms ease both`,
});

export const galleryStage = style({
  position: 'relative',
  overflow: 'hidden',
  borderRadius: vars.radius.lg,
  background: vars.color.bgDeep,
  aspectRatio: '16 / 10',
  minHeight: '14rem',
});

export const galleryImage = style({
  width: '100%',
  height: '100%',
  objectFit: 'cover',
});

export const galleryImageContain = style({
  width: '100%',
  height: '100%',
  objectFit: 'contain',
  background: vars.color.bgDeep,
});

export const galleryFallback = style({
  width: '100%',
  height: '100%',
  display: 'grid',
  placeItems: 'center',
  color: vars.color.inkSoft,
  background: `linear-gradient(145deg, ${vars.color.bgDeep}, ${vars.color.accentSoft})`,
});

export const galleryControls = style({
  display: 'flex',
  justifyContent: 'space-between',
  alignItems: 'center',
  gap: vars.space.md,
  marginTop: vars.space.sm,
});

export const galleryNav = style({
  display: 'flex',
  gap: vars.space.sm,
});

export const galleryButton = style({
  border: `1px solid ${vars.color.line}`,
  background: vars.color.surface,
  color: vars.color.ink,
  borderRadius: vars.radius.sm,
  padding: '0.45rem 0.85rem',
  cursor: 'pointer',
  fontWeight: 600,
  selectors: {
    '&:disabled': { opacity: 0.4, cursor: 'not-allowed' },
  },
});

export const galleryCredit = style({
  margin: 0,
  color: vars.color.inkSoft,
  fontSize: '0.85rem',
  lineHeight: 1.4,
});

export const section = style({
  marginBottom: vars.space.xl,
});

export const sectionTitle = style({
  margin: `0 0 ${vars.space.sm}`,
  fontSize: '0.82rem',
  fontWeight: 700,
  letterSpacing: '0.04em',
  textTransform: 'uppercase',
  color: vars.color.inkMuted,
});

export const prose = style({
  margin: 0,
  lineHeight: 1.65,
  whiteSpace: 'pre-wrap',
});

export const translationMeta = style({
  display: 'flex',
  flexWrap: 'wrap',
  gap: vars.space.md,
  alignItems: 'center',
  marginTop: vars.space.sm,
});

export const translationNote = style({
  margin: 0,
  color: vars.color.inkSoft,
  fontSize: '0.9rem',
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

export const infoList = style({
  listStyle: 'none',
  margin: 0,
  padding: 0,
  display: 'grid',
  gap: vars.space.md,
});

export const infoItem = style({
  display: 'grid',
  gap: vars.space.xs,
  paddingBottom: vars.space.md,
  borderBottom: `1px solid ${vars.color.line}`,
});

export const infoLabel = style({
  fontSize: '0.82rem',
  fontWeight: 700,
  letterSpacing: '0.03em',
  textTransform: 'uppercase',
  color: vars.color.inkMuted,
});

export const infoValue = style({
  margin: 0,
  lineHeight: 1.5,
  whiteSpace: 'pre-wrap',
});

export const externalLink = style({
  color: vars.color.accent,
  fontWeight: 600,
  textDecoration: 'underline',
  textUnderlineOffset: '0.15em',
});

export const linkRow = style({
  display: 'flex',
  flexWrap: 'wrap',
  gap: vars.space.md,
  marginTop: vars.space.md,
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