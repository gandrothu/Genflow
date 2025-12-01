// src/components/Navbar.jsx
import React, { useEffect, useState } from 'react';
import {
  AppBar,
  Toolbar,
  Typography,
  Box,
  MenuItem,
  Select,
  Menu,
  IconButton,
  Button
} from '@mui/material';
import AddIcon from '@mui/icons-material/Add';
import { Link as RouterLink, useLocation } from 'react-router-dom';
import { getAllPageNames } from '../api/flowApi';

export default function Navbar({ selectedPage, setSelectedPage, onPanelOpen }) {
  const location = useLocation();
  const isFlowPage = location.pathname === '/flow' || location.pathname.startsWith('/flows');
  const isDomPage = location.pathname.startsWith("/captured_dom");

  const [pages, setPages] = useState([]);
  const [anchorEl, setAnchorEl] = useState(null);

  useEffect(() => {
    if (isFlowPage) {
      getAllPageNames()
        .then((res) => {
          setPages(res.data || []);
          if (!selectedPage && res.data.length > 0) {
            setSelectedPage(res.data[0]);
            localStorage.setItem('selectedPage', res.data[0]);
          }
        })
        .catch(console.error);
    }
  }, [isFlowPage, selectedPage, setSelectedPage]);

  return (
    <AppBar position="static" color="default" elevation={1} sx={{ height: 70 }}>
      <Toolbar sx={{ justifyContent: 'space-between' }}>
        <Typography
          variant="h6"
          color="primary"
          component={RouterLink}
          to="/"
          sx={{ textDecoration: 'none' }}
        >
          GenFlow
        </Typography>

        {isFlowPage ? (
          <Box sx={{ display: 'flex', alignItems: 'center', gap: 2 }}>
            <Select
              size="small"
              value={selectedPage}
              onChange={(e) => {
                setSelectedPage(e.target.value);
                localStorage.setItem('selectedPage', e.target.value);
              }}
              sx={{ minWidth: 160 }}
            >
              {pages.map((page) => (
                <MenuItem key={page} value={page}>
                  {page}
                </MenuItem>
              ))}
            </Select>
            <IconButton onClick={(e) => setAnchorEl(e.currentTarget)}>
              <AddIcon />
            </IconButton>
            <Menu
              anchorEl={anchorEl}
              open={Boolean(anchorEl)}
              onClose={() => setAnchorEl(null)}
            >
              <MenuItem
                onClick={() => {
                  setAnchorEl(null);
                  onPanelOpen('node');
                }}
              >
                Add Node
              </MenuItem>
              <MenuItem
                onClick={() => {
                  setAnchorEl(null);
                  onPanelOpen('relation');
                }}
              >
                Add Relation
              </MenuItem>
            </Menu>
            <Button
              color={isDomPage ? "primary" : "inherit"}
              component={RouterLink}
              to="/captured_dom"
            >
              Captured DOMs
            </Button>
          </Box>
        ) : (
          <Box>
            <Button color="inherit" component={RouterLink} to="/flow">
              Application Flow
            </Button>
            <Button color="inherit" component={RouterLink} to="/trackers">
              Trackers
            </Button>
            <Button
              color={isDomPage ? "primary" : "inherit"}
              component={RouterLink}
              to="/captured_dom"
            >
              Captured DOMs
            </Button>
          </Box>
        )}
      </Toolbar>
    </AppBar>
  );
}
