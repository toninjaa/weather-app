import { MouseEvent } from 'react';
import Box from '@mui/material/Box';
import Button from '@mui/material/Button';
import Paper from '@mui/material/Paper';
import Stack from '@mui/material/Stack';
import Typography from '@mui/material/Typography';
import { useTheme } from '@mui/material';
import { Air, WaterDrop } from '@mui/icons-material';
import { FullDayWeather } from '../types/Weather';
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
  wind: string,
  fullWidthOnPhone?: boolean,
}

function Period({ area, temperature, shortForecast, precip, wind, fullWidthOnPhone }: PeriodProps) {
  const isDay = area === 'day';

  return (
    <Stack
      direction={{ xs: 'column', sm: 'row', lg: 'column' }}
      alignItems='center'
      spacing={{ xs: 0.5, sm: 2, lg: 0.5 }}
      sx={{
        gridArea: area,
        gridColumn: fullWidthOnPhone ? { xs: '1 / -1', sm: area } : undefined,
        minWidth: 0,
        textAlign: { xs: 'center', sm: 'left', lg: 'center' },
        '--wx-size': { xs: '84px', sm: '76px', lg: '92px' },
      }}
    >
      <WeatherIcon shortForecast={shortForecast} isDaytime={isDay} />

      <Stack sx={{ minWidth: 0, flex: 1, height: { lg: '100%' }, width: '100%' }}>
        <Typography variant='overline' color='primary.dark' sx={{ fontWeight: 600, lineHeight: 1.6, letterSpacing: '.1em' }}>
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
          direction={{ xs: 'row', lg: 'column' }}
          useFlexGap
          spacing={{ xs: 1.5, lg: 0.25 }}
          justifyContent={{ xs: 'center', sm: 'flex-start' }}
          alignItems={{ lg: 'center' }}
          color='text.secondary'
          sx={{ mt: { xs: 0.75, lg: 'auto' }, pt: { lg: 1 }, flexWrap: 'wrap' }}
        >
          {!!precip && (
            <Stack direction='row' alignItems='center' spacing={0.25} title='Chance of precipitation'>
              <WaterDrop sx={{ fontSize: 14 }} />
              <Typography variant='caption'>{precip}%</Typography>
            </Stack>
          )}
          <Stack direction='row' alignItems='center' spacing={0.25} title='Wind speed'>
            <Air sx={{ fontSize: 14 }} />
            <Typography variant='caption'>{wind}</Typography>
          </Stack>
        </Stack>
      </Stack>
    </Stack>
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
          wind={d.dayWindSpeed}
        />
      )}

      <Period
        area='night'
        temperature={d.nightTemperature}
        shortForecast={d.nightShortForecast}
        precip={d.nightProbabilityOfPrecipitation?.value}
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
