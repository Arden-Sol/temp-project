import { keyframes, style } from '@vanilla-extract/css';
import { vars } from '../../styles/theme.css';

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

export const main = style({
  flex: 1,
  width: '100%',
  maxWidth: vars.max.content,
  margin: '0 auto',
  padding: `${vars.space.xl} ${vars.space.lg} ${vars.space.xxl}`,
  animation: `${rise} 420ms ease both`,
});
