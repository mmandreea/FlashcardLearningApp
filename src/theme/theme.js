import { createTheme } from '@mui/material/styles';

// Same breakpoints the earlier global CSS used, so mobile behaviour is unchanged.
const TABLET_DOWN = '@media (max-width: 768px)';
const PHONE_DOWN = '@media (max-width: 480px)';

const theme = createTheme({
  palette: {
    mode: 'light',
    primary: {
      main: '#3f51b5',
    },
    // One shade darker than before (teal 600 -> 700, orange -> burnt orange) so
    // text and outlined chips in these colours reach WCAG AA (4.5:1) on white.
    secondary: {
      main: '#00796b',
    },
    warning: {
      main: '#c2410c',
    },
    background: {
      default: '#f5f7fa',
      paper: '#ffffff',
    },
  },
  shape: {
    borderRadius: 8,
  },
  typography: {
    h1: {
      fontSize: '2rem',
      fontWeight: 700,
    },
    h2: {
      fontSize: '1.5rem',
      fontWeight: 600,
    },
  },
  components: {
    MuiAppBar: {
      styleOverrides: {
        root: {
          boxShadow: 'none',
        },
      },
    },
    MuiPaper: {
      styleOverrides: {
        root: {
          backgroundImage: 'none',
        },
      },
    },
    MuiCard: {
      defaultProps: {
        elevation: 0,
        variant: 'outlined',
      },
      styleOverrides: {
        root: {
          boxShadow: 'none',
        },
      },
    },
    MuiButtonBase: {
      styleOverrides: {
        root: {
          // Comfortable touch targets on small screens.
          [TABLET_DOWN]: { minHeight: 44 },
        },
      },
    },
    MuiButton: {
      defaultProps: {
        disableElevation: true,
      },
    },
    MuiCardActions: {
      styleOverrides: {
        root: {
          [TABLET_DOWN]: { flexWrap: 'wrap', gap: 8 },
        },
      },
    },
    MuiDialog: {
      styleOverrides: {
        paper: {
          [TABLET_DOWN]: { margin: 16 },
          [PHONE_DOWN]: { margin: 8 },
        },
      },
    },
    MuiChip: {
      styleOverrides: {
        root: {
          fontWeight: 500,
        },
      },
    },
  },
});

export default theme;
