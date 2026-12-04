import Box from '@mui/material/Box';
import Paper from '@mui/material/Paper';
import Stack from '@mui/material/Stack';
import Typography from '@mui/material/Typography';
import { useTheme } from '@mui/material';
import { HalfDayWeather } from '../types/Weather';
import { Observation } from '../utils/observations';
import { glassCard } from '../styles/card';
import { feelsLikeF, parseWindMph } from '../utils/feelsLike';
import WeatherIcon from './WeatherIcon';

interface Props {
  period: Partial<HalfDayWeather>,
  observation: Observation | null,
}

// Some station names come back in all caps ("NORWICH")
function tidyName(name: string) {
  return name === name.toUpperCase()
    ? name.toLowerCase().replace(/\b\w/g, c => c.toUpperCase())
    : name;
}

function timeAgo(date: Date) {
  const minutes = Math.max(0, Math.round((Date.now() - date.getTime()) / 60000));
  if (minutes < 1) return 'just now';
  if (minutes < 60) return `${minutes} min ago`;
  return `${Math.round(minutes / 60)} hr ago`;
}

/**
 * A compact, centered peek at conditions right now: the latest reading from the
 * nearest weather station, or the current forecast period if no station has one.
 */
export default function Today({ period, observation }: Props) {
  const theme = useTheme();

  if (!period.shortForecast) return null;

  const temperature = observation?.temperatureF ?? period.temperature;
  // Forecast periods carry wind but no humidity, so the fallback can only account for wind chill
  const feelsLike = observation?.feelsLikeF
    ?? (period.temperature != null ? feelsLikeF(period.temperature, null, parseWindMph(period.windSpeed)) : null);
  const description = observation?.description || period.shortForecast;
  const source = observation
    ? `${tidyName(observation.stationName)} · ${timeAgo(observation.observedAt)}`
    : `Forecast for ${period.name}`;

  return (
    <Paper
      elevation={0}
      sx={{
        ...glassCard(theme),
        alignSelf: 'center',
        width: '100%',
        maxWidth: 420,
        px: 3,
        py: 2.5,
      }}
    >
      <Stack direction='row' alignItems='center' justifyContent='center' spacing={3}>
        <Box sx={{ '--wx-size': { xs: '96px', sm: '120px' } }}>
          <WeatherIcon shortForecast={description} isDaytime={period.isDaytime} wink />
        </Box>

        <Stack sx={{ minWidth: 0 }}>
          <Typography variant='overline' color='primary.dark' sx={{ fontWeight: 600, letterSpacing: '.12em', lineHeight: 1.6 }}>
            Currently
          </Typography>
          <Typography variant='h3' sx={{ fontWeight: 600, lineHeight: 1.1 }}>
            {temperature}°F
          </Typography>
          {feelsLike != null && (
            <Typography variant='body2' color='text.secondary' sx={{ fontWeight: 500, mt: 0.25 }}>
              Feels like {feelsLike}°F
            </Typography>
          )}
          <Typography variant='body1' color='text.secondary'>
            {description}
          </Typography>
          <Typography variant='caption' color='text.secondary' noWrap title={source} sx={{ opacity: 0.8 }}>
            {source}
          </Typography>
        </Stack>
      </Stack>
    </Paper>
  );
}
