// src/App.jsx
import React, { useState } from 'react';
import { BrowserRouter as Router } from 'react-router-dom';
import { ThemeProvider } from '@mui/material/styles';
import CssBaseline from '@mui/material/CssBaseline';
import Navbar from './components/Navbar';
import AppRoutes from './routes/AppRoutes';
import hackerTheme from './utils/theme';

function App() {
  const [selectedPage, setSelectedPage] = useState(() => {
    return localStorage.getItem('selectedPage') || null;
  });
  const [formMode, setFormMode] = useState(null); // 'node', 'relation', or null

  return (
    <ThemeProvider theme={hackerTheme}>
      <CssBaseline />
      <Router>
        <Navbar
          selectedPage={selectedPage}
          setSelectedPage={(page) => {
            setSelectedPage(page);
            setFormMode(null);
          }}
          onPanelOpen={(type) => {
            setFormMode(type);
          }}
        />
        <AppRoutes
          selectedPage={selectedPage}
          formMode={formMode}
        />
      </Router>
    </ThemeProvider>
  );
}

export default App;
