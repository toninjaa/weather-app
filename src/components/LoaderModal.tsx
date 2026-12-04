import Dialog from '@mui/material/Dialog';
import LinearProgress from '@mui/material/LinearProgress';
import Stack from '@mui/material/Stack';
import Typography from '@mui/material/Typography';
import { useTheme } from '@mui/material';
import { alpha } from '@mui/material/styles';
import { dialogBackdrop, dialogSurface } from '../styles/card';
import WeatherIcon from './WeatherIcon';

interface Props {
  msg: string,
  open: boolean,
}

const MSG_ID = 'loader-message';

/** A small frosted card while something loads: the pixel sun, the message, and a progress bar. */
export default function LoaderModal(props: Props) {
  const { msg, open } = props;
  const theme = useTheme();

  return (
    <Dialog
      open={open}
      aria-labelledby={MSG_ID}
      PaperProps={{
        elevation: 0,
        'aria-busy': true,
        sx: { ...dialogSurface(theme), m: 2, width: 'calc(100% - 32px)', maxWidth: 300 },
      }}
      slotProps={{ backdrop: { sx: dialogBackdrop(theme) } }}
    >
      <Stack alignItems='center' spacing={1.5} sx={{ px: 3, pt: 2.5, pb: 3, '--wx-size': '72px' }}>
        <WeatherIcon shortForecast='Sunny' />
        <Typography id={MSG_ID} role='status' variant='body1' sx={{ fontWeight: 600, textAlign: 'center' }}>
          {msg}
        </Typography>
        <LinearProgress
          aria-label={msg}
          sx={{
            width: '100%',
            height: 6,
            borderRadius: 3,
            backgroundColor: alpha(theme.palette.primary.main, 0.18),
            '& .MuiLinearProgress-bar': { borderRadius: 3 },
          }}
        />
      </Stack>
    </Dialog>
  );
}
