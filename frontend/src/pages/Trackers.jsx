// src/pages/Trackers.jsx
import { useEffect, useState } from 'react';
import {
  Table,
  TableBody,
  TableCell,
  TableContainer,
  TableHead,
  TableRow,
  Paper,
  LinearProgress,
  Typography,
  Box
} from '@mui/material';
import { getAllTrackers } from '../api/trackerApi';
import hackerTheme from '../utils/theme';

function Trackers() {
  const [trackers, setTrackers] = useState([]);

  useEffect(() => {
    getAllTrackers().then(setTrackers);
  }, []);

  return (
    <Box sx={{ padding: 4 }}>
      <Typography variant="h5" sx={{ marginBottom: 2, color: hackerTheme.palette.cyber.cyan }}>
        Tracker Overview
      </Typography>

      <TableContainer component={Paper} sx={{ backgroundColor: hackerTheme.palette.background.paper }}>
        <Table>
          <TableHead>
            <TableRow>
              <TableCell sx={{ color: hackerTheme.palette.text.primary }}>Title</TableCell>
              <TableCell sx={{ color: hackerTheme.palette.text.primary }}>Type</TableCell>
              <TableCell sx={{ color: hackerTheme.palette.text.primary }}>Date</TableCell>
              <TableCell sx={{ color: hackerTheme.palette.text.primary }}>Status</TableCell>
              <TableCell sx={{ color: hackerTheme.palette.text.primary }}>Progress</TableCell>
            </TableRow>
          </TableHead>
          <TableBody>
            {trackers.map((tracker) => (
              <TableRow key={tracker.id}>
                <TableCell sx={{ color: hackerTheme.palette.text.secondary }}>{tracker.title}</TableCell>
                <TableCell sx={{ color: hackerTheme.palette.text.secondary }}>{tracker.type}</TableCell>
                <TableCell sx={{ color: hackerTheme.palette.text.secondary }}>{tracker.date}</TableCell>
                <TableCell sx={{ color: hackerTheme.palette.text.secondary }}>{tracker.status}</TableCell>
                <TableCell>
                  <Box sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
                    <LinearProgress
                      variant="determinate"
                      value={tracker.progress || 0}
                      sx={{
                        height: 8,
                        borderRadius: 5,
                        width: '100%',
                        backgroundColor: hackerTheme.palette.background.default,
                        '& .MuiLinearProgress-bar': {
                          backgroundColor: hackerTheme.palette.primary.main
                        }
                      }}
                    />
                    <Typography variant="body2" sx={{ minWidth: 40, color: hackerTheme.palette.text.secondary }}>
                      {tracker.progress || 0}%
                    </Typography>
                  </Box>
                </TableCell>
              </TableRow>
            ))}
            {trackers.length === 0 && (
              <TableRow>
                <TableCell colSpan={5} sx={{ color: hackerTheme.palette.text.secondary, textAlign: 'center' }}>
                  No trackers available.
                </TableCell>
              </TableRow>
            )}
          </TableBody>
        </Table>
      </TableContainer>
    </Box>
  );
}

export default Trackers;
