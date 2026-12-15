import { style } from '@vanilla-extract/css';
import { vars } from '../../styles/theme.css';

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
