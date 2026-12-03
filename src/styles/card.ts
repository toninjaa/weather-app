import { alpha, Theme } from '@mui/material/styles';

/** Frosted, translucent card used for the Currently and day cards. */
export const glassCard = (theme: Theme) => ({
  borderRadius: '24px',
  background: `linear-gradient(155deg,
    ${alpha('#FFFFFF', 0.6)} 0%,
    ${alpha(theme.palette.primary.light, 0.7)} 45%,
    ${alpha(theme.palette.primary.main, 0.3)} 100%)`,
  backdropFilter: 'blur(10px)',
  WebkitBackdropFilter: 'blur(10px)',
  border: `1px solid ${alpha('#FFFFFF', 0.55)}`,
  boxShadow: `0 20px 44px -14px ${alpha(theme.palette.primary.dark, 0.5)},
    0 4px 14px ${alpha(theme.palette.primary.dark, 0.16)}`,
});
