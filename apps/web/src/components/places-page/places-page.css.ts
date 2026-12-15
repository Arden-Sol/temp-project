import { style } from '@vanilla-extract/css';
import { vars } from '../../styles/theme.css';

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
