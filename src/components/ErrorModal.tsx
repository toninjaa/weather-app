import {
  Button,
  Dialog,
  DialogActions,
  DialogTitle,
  DialogContent,
  DialogContentText,
} from '@mui/material';

interface Props {
  title?: string,
  open: boolean,
  msg: string,
  handleClose: () => void,
}

export default function ErrorModal(props: Props) {
  const { title = 'Unexpected Error', open, msg, handleClose } = props;
  return (
    <>
      <Dialog open={open}>
        <DialogTitle>
          {title}
        </DialogTitle>
        <DialogContent>
          <DialogContentText>
            {msg}
          </DialogContentText>
        </DialogContent>
        <DialogActions>
          <Button onClick={handleClose}>
            OK
          </Button>
        </DialogActions>
      </Dialog>
    </>
  )
}
