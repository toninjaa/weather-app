import { MouseEvent } from 'react';
import Box from '@mui/material/Box';
import Button from '@mui/material/Button';
import Paper from '@mui/material/Paper';
import Stack from '@mui/material/Stack';
import Typography from '@mui/material/Typography';
import { useTheme } from '@mui/material';
import { AcUnit, Air, SevereCold, WaterDrop } from '@mui/icons-material';
import { FullDayWeather } from '../types/Weather';
import { formatIce, formatRain, formatSnow, PrecipAmounts } from '../utils/precipitation';
import { glassCard } from '../styles/card';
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
    <Paper
      elevation={0}
      sx={{
        ...glassCard(theme),
        flex: { lg: '1 1 0' },
        minWidth: 0,
        p: { xs: 2, lg: 1.5 },
        display: 'grid',
        gap: { xs: 1.5, sm: 2, lg: 1.5 },
        gridTemplateColumns: { xs: '1fr 1fr', sm: '7.5em 1fr 1fr', lg: '1fr' },
        gridTemplateRows: { lg: 'auto 1fr 1fr auto' },
        gridTemplateAreas: {
          xs: `"title title" "day night" "btn btn"`,
          sm: `"title day night" "btn day night"`,
          lg: `"title" "day" "night" "btn"`,
        },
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
          alignSelf: { sm: 'end', lg: 'start' },
        }}
      >
        {hasDay ? d.dayName : d.nightName}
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

      <Box sx={{ gridArea: 'btn', alignSelf: { sm: 'start', lg: 'end' }, textAlign: 'center' }}>
        <Button
          color='primary'
          variant='contained'
          size='small'
          disableElevation
          onClick={(e) => handleDetailClick(e, d)}
          sx={{ borderRadius: 999, px: 2, width: { xs: '100%', sm: 'auto', lg: '100%' } }}
        >
          Details
        </Button>
      </Box>
    </Paper>
  );
}
