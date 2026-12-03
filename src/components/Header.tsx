import {
  AppBar,
  FormControl,
  InputLabel,
  MenuItem,
  Stack,
  Toolbar,
  Typography,
  useMediaQuery,
  useTheme,
} from '@mui/material';
import Select, { SelectChangeEvent } from '@mui/material/Select';
import { LocationOn } from '@mui/icons-material';
import { alpha } from '@mui/material/styles';
import { State, States } from '../types/States';
import { menuSurface } from '../styles/card';

interface Props {
  state: State,
  handleSelect: (event: SelectChangeEvent) => void,
}

export default function Header(props: Props) {
  const { state, handleSelect } = props;
  const theme = useTheme();
  const phone = useMediaQuery(theme.breakpoints.down('sm'));
  const onHeader = theme.palette.secondary.contrastText;

  return (
    // Sticky (not fixed) so the header takes up its own space: content always
    // starts below it, however tall the title wraps
    <AppBar
      position='sticky'
      sx={{ backgroundColor: theme.palette.secondary.dark, color: onHeader }}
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
          7 Day Forecast for {state.Name || 'New York'}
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
            value={state.Name || ''}
            onChange={handleSelect}
            inputProps={{ 'aria-label': 'Choose a state' }}
            renderValue={(value) => (
              <Stack direction='row' alignItems='center' spacing={0.75} component='span'>
                <LocationOn sx={{ fontSize: phone ? 28 : 20 }} />
                {!phone && <span>{value}</span>}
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
            {States.map((s, i) => (
              <MenuItem key={i} value={s.Name}>{s.Name}</MenuItem>
            ))}
          </Select>
        </FormControl>
      </Toolbar>
    </AppBar>
  );
}
