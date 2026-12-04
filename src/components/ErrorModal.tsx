import { useId } from 'react';
import Button from '@mui/material/Button';
import Dialog from '@mui/material/Dialog';
import Stack from '@mui/material/Stack';
import Typography from '@mui/material/Typography';
import { useTheme } from '@mui/material';
import { dialogBackdrop, dialogSurface } from '../styles/card';
import WeatherIcon from './WeatherIcon';

interface Props {
  title?: string,
  open: boolean,
  msg: string,
  handleClose: () => void,
}

/** A small frosted card for errors: a pixel storm cloud, the title, the message and an OK button. */
export default function ErrorModal(props: Props) {
  const { title = 'Unexpected Error', open, msg, handleClose } = props;
  const theme = useTheme();
  // Unique per dialog: the location and forecast errors can be mounted at the same time
  const id = useId();

  return (
    <Dialog
      open={open}
      onClose={handleClose}
      role='alertdialog'
      aria-labelledby={`${id}-title`}
      aria-describedby={`${id}-msg`}
      PaperProps={{
        elevation: 0,
        sx: { ...dialogSurface(theme), m: 2, width: 'calc(100% - 32px)', maxWidth: 380 },
      }}
      slotProps={{ backdrop: { sx: dialogBackdrop(theme) } }}
    >
      <Stack alignItems='center' spacing={1} sx={{ px: 3, pt: 2.5, pb: 3, textAlign: 'center', '--wx-size': '72px' }}>
        <WeatherIcon shortForecast='Thunderstorms' />
        <Typography id={`${id}-title`} component='h2' variant='h6' sx={{ fontWeight: 600, lineHeight: 1.3 }}>
          {title}
        </Typography>
        <Typography id={`${id}-msg`} variant='body2' color='text.secondary'>
          {msg}
        </Typography>
        <Button
          onClick={handleClose}
          variant='contained'
          disableElevation
          autoFocus
          sx={{ borderRadius: 999, px: 4, mt: 1.5, width: { xs: '100%', sm: 'auto' } }}
        >
          OK
        </Button>
      </Stack>
    </Dialog>
  );
}
