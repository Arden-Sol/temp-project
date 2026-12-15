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

export const backLink = style({
  color: vars.color.accent,
  fontWeight: 600,
  textDecoration: 'underline',
  textUnderlineOffset: '0.15em',
});
