import { MouseEvent } from 'react';
import Box from '@mui/material/Box';
import ButtonBase from '@mui/material/ButtonBase';
import Stack from '@mui/material/Stack';
import Typography from '@mui/material/Typography';
import { useTheme } from '@mui/material';
import { alpha } from '@mui/material/styles';
import { AcUnit, Air, SevereCold, WaterDrop } from '@mui/icons-material';
import { FullDayWeather } from '../types/Weather';
import { formatIce, formatRain, formatSnow, PrecipAmounts } from '../utils/precipitation';
import { cardShadow, glassCard } from '../styles/card';
import WeatherIcon from './WeatherIcon';

interface Props {
  d: FullDayWeather,
  i: number
  handleDetailClick: (e: MouseEvent<HTMLElement>, d: FullDayWeather) => void,
}

interface PeriodProps {
  area: 'day' | 'night',
  temperature: number,
  shortForecast: string,
  precip?: number | null,
  amounts?: PrecipAmounts,
  wind: string,
  fullWidthOnPhone?: boolean,
}

function Period({ area, temperature, shortForecast, precip, amounts, wind, fullWidthOnPhone }: PeriodProps) {
  const isDay = area === 'day';
  const rain = formatRain(amounts?.rainIn);
  const snow = formatSnow(amounts?.snowIn, amounts?.snowMaxIn);
  const ice = formatIce(amounts?.iceIn);
  const labelSx = { fontWeight: 600, lineHeight: 1.6, letterSpacing: '.1em' };

  return (
    <Box
      sx={{
        gridArea: area,
        gridColumn: fullWidthOnPhone ? { xs: '1 / -1', sm: area } : undefined,
        minWidth: 0,
        display: 'flex',
        flexDirection: 'column',
        '--wx-size': { xs: '56px', sm: '76px', lg: '92px' },
        '--wx-gap': '4px',
      }}
    >
      {/* Phones: label sits above the row, centered on the seam between icon and details */}
      <Typography
        variant='overline'
        color='primary.dark'
        sx={{
          ...labelSx,
          display: { xs: 'block', sm: 'none' },
          width: 'max-content',
          ml: 'calc(var(--wx-size) + var(--wx-gap) / 2)',
          transform: 'translateX(-50%)',
        }}
      >
        {isDay ? 'Day' : 'Night'}
      </Typography>

      <Stack
        // Icon beside the details on phones and tablets; stacked in the narrow desktop columns
        direction={{ xs: 'row', lg: 'column' }}
        alignItems='center'
        spacing={{ xs: 0.5, sm: 2, lg: 0.5 }}
        sx={{ flex: 1, minWidth: 0, textAlign: { xs: 'left', lg: 'center' } }}
      >
        <WeatherIcon shortForecast={shortForecast} isDaytime={isDay} />

        {/* Top-aligned on phones so the temperatures line up across the card */}
        <Stack sx={{ minWidth: 0, flex: 1, height: { lg: '100%' }, width: '100%', alignSelf: { xs: 'flex-start', sm: 'center', lg: 'stretch' } }}>
          <Typography variant='overline' color='primary.dark' sx={{ ...labelSx, display: { xs: 'none', sm: 'block' } }}>
            {isDay ? 'Day' : 'Night'}
          </Typography>

          <Typography variant='h5' sx={{ fontWeight: 600, lineHeight: 1.2 }}>
            {temperature}°
            <Typography component='span' variant='caption' color='text.secondary' sx={{ ml: 0.5 }}>
              {isDay ? 'high' : 'low'}
            </Typography>
          </Typography>

          <Typography variant='body2' sx={{ mt: 0.5 }}>
            {shortForecast}
          </Typography>

          <Stack
            // Stacked where the column is narrow (phones, desktop), side by side on tablets
            direction={{ xs: 'column', sm: 'row', lg: 'column' }}
            useFlexGap
            spacing={{ xs: 0.25, sm: 1.5, lg: 0.25 }}
            alignItems={{ xs: 'flex-start', sm: 'center' }}
            color='text.secondary'
            sx={{ mt: { xs: 0.75, lg: 'auto' }, pt: { lg: 1 }, flexWrap: 'wrap' }}
          >
            {(!!precip || rain) && (
              <Stack
                direction='row'
                alignItems='center'
                spacing={0.25}
                title={rain ? 'Chance of precipitation · expected amount (as liquid)' : 'Chance of precipitation'}
              >
                <WaterDrop sx={{ fontSize: 14 }} />
                <Typography variant='caption'>
                  {!!precip && `${precip}%`}
                  {!!precip && rain && ' '}
                  {/* Wraps whole onto its own line if the column is too narrow */}
                  {rain && <Box component='span' sx={{ whiteSpace: 'nowrap' }}>{precip ? `· ${rain}` : rain}</Box>}
                </Typography>
              </Stack>
            )}
            {snow && (
              <Stack direction='row' alignItems='center' spacing={0.25} title='Expected snowfall'>
                <AcUnit sx={{ fontSize: 14 }} />
                <Typography variant='caption'><Box component='span' sx={{ whiteSpace: 'nowrap' }}>{snow}</Box> snow</Typography>
              </Stack>
            )}
            {ice && (
              <Stack direction='row' alignItems='center' spacing={0.25} title='Expected ice accumulation'>
                <SevereCold sx={{ fontSize: 14 }} />
                <Typography variant='caption'><Box component='span' sx={{ whiteSpace: 'nowrap' }}>{ice}</Box> ice</Typography>
              </Stack>
            )}
            <Stack direction='row' alignItems='center' spacing={0.25} title='Wind speed'>
              <Air sx={{ fontSize: 14 }} />
              <Typography variant='caption' sx={{ whiteSpace: 'nowrap' }}>{wind}</Typography>
            </Stack>
          </Stack>
        </Stack>
      </Stack>
    </Box>
  );
}

export default function Day(props: Props) {
  const { d, handleDetailClick } = props;
  const theme = useTheme();
  const hasDay = d.dayName !== undefined;

  return (
    // The whole card opens the details dialog. ButtonBase on a div gives it role="button",
    // a tab stop, and Enter/Space activation, while the grid inside stays plain markup.
    <ButtonBase
      component='div'
      focusRipple
      aria-haspopup='dialog'
      onClick={(e) => handleDetailClick(e, d)}
      sx={{
        ...glassCard(theme),
        flex: { lg: '1 1 0' },
        width: { xs: '100%', lg: 'auto' },
        minWidth: 0,
        p: { xs: 2, lg: 1.5 },
        display: 'grid',
        alignItems: 'stretch',
        justifyContent: 'stretch',
        textAlign: 'left',
        color: 'text.primary',
        gap: { xs: 1.5, sm: 2, lg: 1.5 },
        gridTemplateColumns: { xs: '1fr 1fr', sm: '8.5em 1fr 1fr', lg: '1fr' },
        gridTemplateRows: { lg: 'auto 1fr 1fr' },
        gridTemplateAreas: {
          xs: `"title title" "day night"`,
          sm: `"title day night"`,
          lg: `"title" "day" "night"`,
        },
        transition: theme.transitions.create(['transform', 'box-shadow'], { duration: theme.transitions.duration.short }),
        // Lift only where there's a real pointer, so taps on phones don't leave cards raised
        '@media (hover: hover)': {
          '&:hover': {
            transform: 'translateY(-2px)',
            boxShadow: `${cardShadow(theme)}, 0 0 0 2px ${alpha(theme.palette.primary.main, 0.25)}`,
          },
        },
        '&.Mui-focusVisible': {
          outline: `2px solid ${theme.palette.primary.main}`,
          outlineOffset: '2px',
        },
        '& .MuiTouchRipple-root': { color: theme.palette.primary.main },
      }}
    >
      <Typography
        variant='h6'
        color='primary.dark'
        sx={{
          gridArea: 'title',
          fontWeight: 600,
          lineHeight: 1.2,
          textAlign: { xs: 'center', sm: 'left', lg: 'center' },
          alignSelf: { sm: 'center', lg: 'start' },
        }}
      >
        {d.title}
        {/* "Today, December 4th" on one line on phones; the date drops below the name from sm up */}
        <Box component='span' sx={{ display: { xs: 'inline', sm: 'none' } }}>{', '}</Box>
        <Box
          component='span'
          sx={{
            display: { xs: 'inline', sm: 'block' },
            fontSize: { sm: '0.875rem' },
            fontWeight: { sm: 500 },
            mt: { sm: 0.25 },
          }}
        >
          {d.dateLabel}
        </Box>
      </Typography>

      {hasDay && (
        <Period
          area='day'
          temperature={d.dayTemperature}
          shortForecast={d.dayShortForecast}
          precip={d.dayProbabilityOfPrecipitation?.value}
          amounts={d.dayPrecipAmounts}
          wind={d.dayWindSpeed}
        />
      )}

      <Period
        area='night'
        temperature={d.nightTemperature}
        shortForecast={d.nightShortForecast}
        precip={d.nightProbabilityOfPrecipitation?.value}
        amounts={d.nightPrecipAmounts}
        wind={d.nightWindSpeed}
        fullWidthOnPhone={!hasDay}
      />
    </ButtonBase>
  );
}
