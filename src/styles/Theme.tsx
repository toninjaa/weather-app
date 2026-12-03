import { createTheme } from "@mui/material";

const Theme = createTheme({
  palette: {
    background: {
      default: '#ADD0ED',
    },
    primary: {
      main: '#7E57C2',
      dark: '#5E35B1',
      light: '#D9CCF2',
    },
    secondary: {
      main: '#54B2FF',
      dark: '#3E91D5',
      light: '#ADD0ED',
      // Text/icons on the header, which uses secondary.dark as its background
      contrastText: '#FFFFFF',
    },
  },
  components: {
    MuiCssBaseline: {
      styleOverrides: {
        body: {
          minHeight: '100vh',
          background: 'linear-gradient(170deg, #ADD0ED 0%, #BFC6EE 55%, #CDBDEB 100%)',
          backgroundAttachment: 'fixed',
        },
      },
    },
  },
  typography: {
    fontFamily: [
      "Georama", 'serif'
    ].join(',')
  }
})

export default Theme;