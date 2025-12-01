// src/theme.js
import { createTheme } from '@mui/material/styles';

const hackerTheme = createTheme({
  palette: {
    mode: 'dark',
    primary: {
      main: '#00ff00', // neon green
    },
    background: {
      default: '#000000',
      paper: '#0a0a0a',
    },
    text: {
      primary: '#00ff00',
      secondary: '#33ff33',
    },
    cyber: {
      cyan: '#00e0ff',
      lightCyan: '#66f2ff',
      pink: '#ff55cc',
      magenta: '#ff66ff',
      cyanBackground: '#001f2f',
      magentaBackground: '#2a0033',
    }
  },
  typography: {
    fontFamily: '"Fira Code", "Courier New", monospace',
  },
});

export default hackerTheme;
