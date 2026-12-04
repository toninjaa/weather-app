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
  boxShadow: cardShadow(theme),
});

export const cardShadow = (theme: Theme) =>
  `0 20px 44px -14px ${alpha(theme.palette.primary.dark, 0.5)},
    0 4px 14px ${alpha(theme.palette.primary.dark, 0.16)}`;

/** Dropdown menu surface: same family as the cards, but near-opaque for legibility. */
export const menuSurface = (theme: Theme) => ({
  borderRadius: '16px',
  background: `linear-gradient(160deg,
    ${alpha(theme.palette.common.white, 0.94)} 0%,
    ${alpha(theme.palette.primary.light, 0.96)} 100%)`,
  backdropFilter: 'blur(10px)',
  WebkitBackdropFilter: 'blur(10px)',
  border: `1px solid ${alpha(theme.palette.common.white, 0.6)}`,
  boxShadow: cardShadow(theme),
  '& .MuiMenu-list': { py: 1 },
  '& .MuiMenuItem-root': {
    mx: 1,
    borderRadius: '10px',
    color: theme.palette.text.primary,
    '&:hover': { backgroundColor: alpha(theme.palette.primary.main, 0.1) },
    '&.Mui-focusVisible': { backgroundColor: alpha(theme.palette.primary.main, 0.16) },
    '&.Mui-selected': {
      backgroundColor: alpha(theme.palette.primary.main, 0.2),
      color: theme.palette.primary.dark,
      fontWeight: 600,
      '&:hover, &.Mui-focusVisible': { backgroundColor: alpha(theme.palette.primary.main, 0.28) },
    },
  },
});

/** Dialog surface: the cards' colours and rounding, near-opaque so long text stays readable. */
export const dialogSurface = (theme: Theme) => ({
  borderRadius: '24px',
  background: `linear-gradient(160deg,
    ${alpha(theme.palette.common.white, 0.96)} 0%,
    ${alpha(theme.palette.primary.light, 0.97)} 100%)`,
  border: `1px solid ${alpha(theme.palette.common.white, 0.6)}`,
  boxShadow: cardShadow(theme),
});

/** Behind dialogs: the page dimmed with the theme's purple and softly blurred. */
export const dialogBackdrop = (theme: Theme) => ({
  backgroundColor: alpha(theme.palette.primary.dark, 0.3),
  backdropFilter: 'blur(3px)',
  WebkitBackdropFilter: 'blur(3px)',
});
