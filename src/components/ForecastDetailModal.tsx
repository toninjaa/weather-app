import Box from '@mui/material/Box';
import Button from '@mui/material/Button';
import Dialog from '@mui/material/Dialog';
import DialogActions from '@mui/material/DialogActions';
import DialogContent from '@mui/material/DialogContent';
import DialogTitle from '@mui/material/DialogTitle';
import IconButton from '@mui/material/IconButton';
import Stack from '@mui/material/Stack';
import Typography from '@mui/material/Typography';
import { useTheme } from '@mui/material';
import { alpha } from '@mui/material/styles';
import { Close, WaterDrop } from '@mui/icons-material';
import { FullDayWeather, HourWeather } from '../types/Weather';
import { dialogBackdrop, dialogSurface } from '../styles/card';
import { formatHour } from '../utils/hourly';
import WeatherIcon from './WeatherIcon';

interface Props {
  day: FullDayWeather | null,
  /** That day's hours from the hourly forecast; empty if it didn't load or doesn't reach this far. */
  hours: HourWeather[],
  onClose: () => void,
  open: boolean,
}

const TITLE_ID = 'forecast-detail-title';
const HOUR_MS = 60 * 60 * 1000;

const labelSx = { fontWeight: 600, lineHeight: 1.6, letterSpacing: '.1em' };

// Read by screen readers, not shown
const srOnly = {
  position: 'absolute',
  width: '1px',
  height: '1px',
  p: 0,
  m: '-1px',
  overflow: 'hidden',
  clip: 'rect(0 0 0 0)',
  whiteSpace: 'nowrap',
  border: 0,
} as const;

function HourlyStrip({ hours, dayName }: { hours: HourWeather[], dayName: string }) {
  const theme = useTheme();
  const now = Date.now();

  return (
    <Box component='section' aria-labelledby='hourly-heading'>
      <Typography id='hourly-heading' component='h3' variant='overline' color='primary.dark' sx={{ ...labelSx, display: 'block' }}>
        Hourly Forecast
      </Typography>

      {/* Scrolls sideways inside the dialog; focusable so keyboards can scroll it too */}
      <Box
        component='ul'
        role='list'
        tabIndex={0}
        aria-label={`Hourly forecast for ${dayName}`}
        sx={{
          listStyle: 'none',
          m: 0,
          p: 0.5,
          pb: 1,
          display: 'flex',
          gap: 1,
          overflowX: 'auto',
          overscrollBehaviorX: 'contain',
          scrollSnapType: 'x proximity',
          scrollPaddingInline: '4px',
          scrollbarWidth: 'thin',
          scrollbarColor: `${alpha(theme.palette.primary.main, 0.4)} transparent`,
          borderRadius: '20px',
          outline: 'none',
          '&:focus-visible': { outline: `2px solid ${theme.palette.primary.main}`, outlineOffset: '2px' },
          '--wx-size': '44px',
        }}
      >
        {hours.map(h => {
          const start = Date.parse(h.startTime);
          const time = now >= start && now < start + HOUR_MS ? 'Now' : formatHour(h.startTime);
          const precip = h.precip ?? 0;

          return (
            <Box
              component='li'
              key={h.startTime}
              sx={{
                flex: '0 0 auto',
                minWidth: 60,
                px: 1,
                py: 1,
                scrollSnapAlign: 'start',
                borderRadius: '16px',
                border: `1px solid ${alpha(theme.palette.common.white, 0.7)}`,
                // Night hours sit on a slightly deeper tint
                backgroundColor: h.isDaytime
                  ? alpha(theme.palette.common.white, 0.65)
                  : alpha(theme.palette.primary.main, 0.14),
              }}
            >
              <Box component='span' sx={srOnly}>
                {`${time}: ${h.temperature}°F, ${h.shortForecast}${precip ? `, ${precip}% chance of precipitation` : ''}`}
              </Box>
              <Stack aria-hidden alignItems='center' spacing={0.25}>
                <Typography variant='caption' color='primary.dark' sx={{ fontWeight: 600, whiteSpace: 'nowrap' }}>
                  {time}
                </Typography>
                <WeatherIcon shortForecast={h.shortForecast} isDaytime={h.isDaytime} />
                <Typography variant='body1' sx={{ fontWeight: 600, lineHeight: 1.2 }}>
                  {h.temperature}°
                </Typography>
                {precip > 0 && (
                  <Stack direction='row' alignItems='center' spacing={0.25} color='text.secondary'>
                    <WaterDrop sx={{ fontSize: 12 }} />
                    <Typography variant='caption' sx={{ lineHeight: 1.2 }}>{precip}%</Typography>
                  </Stack>
                )}
              </Stack>
            </Box>
          );
        })}
      </Box>
    </Box>
  );
}

export default function ForecastDetailModal(props: Props) {
  const { day, hours, onClose, open } = props;
  const theme = useTheme();

  if (!day) return null;

  const name = day.title;
  // Each half gets the icon for its own forecast, drawn as day or night
  const periods = [
    { label: 'Day', isDaytime: true, shortForecast: day.dayShortForecast, text: day.dayDetailedForecast },
    { label: 'Night', isDaytime: false, shortForecast: day.nightShortForecast, text: day.nightDetailedForecast },
  ].filter(p => p.text !== undefined);
  // With just one half, the dialog title already names it ("Tonight"), so it needs no label
  const showLabels = periods.length > 1;

  return (
    <Dialog
      open={open}
      onClose={onClose}
      aria-labelledby={TITLE_ID}
      fullWidth
      maxWidth='sm'
      scroll='paper'
      PaperProps={{
        elevation: 0,
        sx: {
          ...dialogSurface(theme),
          m: { xs: 2, sm: 4 },
          width: { xs: 'calc(100% - 32px)', sm: 'calc(100% - 64px)' },
          maxHeight: { xs: 'calc(100% - 32px)', sm: 'calc(100% - 64px)' },
        },
      }}
      slotProps={{
        backdrop: {
          sx: dialogBackdrop(theme),
        },
      }}
    >
      {/* Same padding both sides, clear of the close button, so the name sits truly centered */}
      <DialogTitle id={TITLE_ID} sx={{ px: 7, pt: 2.5, pb: 1, textAlign: 'center' }}>
        <Typography component='span' variant='h5' sx={{ fontWeight: 600, lineHeight: 1.2, display: 'block' }}>
          {name}
        </Typography>
        <Typography component='span' variant='subtitle2' color='primary.dark' sx={{ display: 'block', mt: 0.25 }}>
          {day.dateLabel}
        </Typography>
      </DialogTitle>

      <IconButton
        aria-label='Close'
        onClick={onClose}
        sx={{ position: 'absolute', top: 12, right: 12, color: 'primary.dark' }}
      >
        <Close />
      </IconButton>

      <DialogContent sx={{ px: { xs: 2, sm: 3 } }}>
        <Stack spacing={2.5}>
          {hours.length > 0 && <HourlyStrip hours={hours} dayName={name} />}

          <Stack spacing={2} component='section' aria-label={`Detailed forecast for ${name}`}>
            {periods.map(p => (
              <Stack key={p.label} direction='row' spacing={1.5} alignItems='flex-start' sx={{ '--wx-size': '52px' }}>
                <WeatherIcon shortForecast={p.shortForecast} isDaytime={p.isDaytime} />
                <Box sx={{ minWidth: 0 }}>
                  {showLabels && (
                    <Typography component='h3' variant='overline' color='primary.dark' sx={{ ...labelSx, display: 'block' }}>
                      {p.label}
                    </Typography>
                  )}
                  <Typography variant='body2'>{p.text}</Typography>
                </Box>
              </Stack>
            ))}
          </Stack>
        </Stack>
      </DialogContent>

      <DialogActions sx={{ px: { xs: 2, sm: 3 }, pb: 2.5, pt: 1 }}>
        <Button
          onClick={onClose}
          variant='contained'
          disableElevation
          sx={{ borderRadius: 999, px: 3, width: { xs: '100%', sm: 'auto' } }}
        >
          Close
        </Button>
      </DialogActions>
    </Dialog>
  );
}
