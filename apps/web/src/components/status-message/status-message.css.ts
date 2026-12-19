import { keyframes, style } from '@vanilla-extract/css';
import { vars } from '../../styles/theme.css';

const pulse = keyframes({
  '0%, 100%': { opacity: 0.55 },
  '50%': { opacity: 1 },
});

export const status = style({
  display: 'grid',
  justifyItems: 'center',
  gap: vars.space.md,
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

export const message = style({
  margin: 0,
});

export const retryButton = style({
  border: `1px solid currentColor`,
  background: 'transparent',
  color: 'inherit',
  borderRadius: vars.radius.sm,
  padding: '0.5rem 1rem',
  cursor: 'pointer',
  fontWeight: 600,
});
