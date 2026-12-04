import {
  AppBar,
  Divider,
  FormControl,
  InputLabel,
  ListItemIcon,
  MenuItem,
  Stack,
  Toolbar,
  Typography,
  useMediaQuery,
  useTheme,
} from '@mui/material';
import Select, { SelectChangeEvent } from '@mui/material/Select';
import { LocationOn, MyLocation } from '@mui/icons-material';
import { alpha } from '@mui/material/styles';
import { States } from '../types/States';
import { menuSurface } from '../styles/card';
import type { Place } from '../App';

/** Picker value for "use my location" (no state is named this). */
export const HERE = '__here__';

interface Props {
  place: Place | null,
  onSelectState: (name: string) => void,
  onLocate: () => void,
}

export default function Header(props: Props) {
  const { place, onSelectState, onLocate } = props;
  const value = !place ? '' : place.here ? HERE : place.name;
  const PinIcon = place?.here ? MyLocation : LocationOn;

  // "My location" is handled by its menu item's click, so picking it again re-checks your position
  function handleChange(event: SelectChangeEvent) {
    if (event.target.value !== HERE) onSelectState(event.target.value);
  }
  const theme = useTheme();
  const phone = useMediaQuery(theme.breakpoints.down('sm'));
  const onHeader = theme.palette.primary.contrastText;

  return (
    // Sticky (not fixed) so the header takes up its own space: content always
    // starts below it, however tall the title wraps
    <AppBar
      position='sticky'
      sx={{ backgroundColor: theme.palette.primary.main, color: onHeader }}
    >
      <Toolbar sx={{ gap: 2 }}>
        <Typography
          component='h1'
          sx={{
            flex: 1,
            minWidth: 0,
            fontSize: { xs: '1.2rem', sm: '2.125rem' },
            fontWeight: { xs: 500, sm: 400 },
            lineHeight: 1.2,
          }}
        >
          7 Day Forecast for {place?.name ?? 'your location'}
        </Typography>

        <FormControl sx={{ width: { xs: 'auto', sm: '11em' }, flexShrink: 0 }}>
          {!phone && (
            <InputLabel id='location-label' sx={{ color: onHeader, '&.Mui-focused': { color: onHeader } }}>
              Location
            </InputLabel>
          )}
          <Select
            labelId='location-label'
            label={phone ? undefined : 'Location'}
            value={value}
            onChange={handleChange}
            inputProps={{ 'aria-label': 'Choose a location' }}
            renderValue={(v) => (
              <Stack direction='row' alignItems='center' spacing={0.75} component='span' sx={{ minWidth: 0 }}>
                <PinIcon sx={{ fontSize: phone ? 28 : 20, flexShrink: 0 }} />
                {!phone && (
                  <Typography component='span' noWrap sx={{ font: 'inherit' }}>
                    {v === HERE ? 'My location' : v}
                  </Typography>
                )}
              </Stack>
            )}
            sx={{
              color: onHeader,
              '& .MuiSelect-icon': { color: onHeader, display: { xs: 'none', sm: 'block' } },
              '& .MuiOutlinedInput-notchedOutline': {
                borderColor: alpha(onHeader, 0.6),
                display: { xs: 'none', sm: 'block' },
              },
              '&:hover .MuiOutlinedInput-notchedOutline': { borderColor: onHeader },
              '&.Mui-focused .MuiOutlinedInput-notchedOutline': { borderColor: onHeader },
              '& .MuiSelect-select': {
                py: { xs: 1, sm: 1.25 },
                // Phone: a plain round tap target holding just the pin
                px: { xs: 1, sm: 1.5 },
                pr: { xs: '8px !important', sm: undefined },
                borderRadius: '50%',
              },
            }}
            MenuProps={{ PaperProps: { sx: { ...menuSurface(theme), mt: 1, maxHeight: 360 } } }}
          >
            <MenuItem value={HERE} onClick={onLocate}>
              <ListItemIcon><MyLocation fontSize='small' /></ListItemIcon>
              Use my location
            </MenuItem>
            <Divider />
            {States.map((s, i) => (
              <MenuItem key={i} value={s.Name}>{s.Name}</MenuItem>
            ))}
          </Select>
        </FormControl>
      </Toolbar>
    </AppBar>
  );
}
