import React from 'react';
import {
  Card,
  CardContent,
  Typography,
  Box,
  Chip,
  useTheme
} from '@mui/material';
import {
  Security as SecurityIcon,
  Schedule as ScheduleIcon
} from '@mui/icons-material';

const PatrolScheduleWidget = ({ data }) => {
  const theme = useTheme();

  // Mock data if none provided
  const widgetData = data || {
    patrolsToday: 8,
    completedPatrols: 5,
    upcomingPatrols: [
      { time: '14:00', area: 'Barangay Center', officer: 'Officer Reyes' },
      { time: '16:00', area: 'Market Area', officer: 'Officer Santos' },
      { time: '18:00', area: 'Residential Zone A', officer: 'Officer Cruz' }
    ]
  };

  return (
    <Card sx={{ height: '100%' }}>
      <CardContent>
        <Box sx={{ display: 'flex', alignItems: 'center', mb: 2 }}>
          <SecurityIcon sx={{ color: theme.palette.error.main, mr: 1 }} />
          <Typography variant="h6" component="h2">
            Patrol Schedule
          </Typography>
        </Box>

        <Box sx={{ display: 'flex', gap: 2, mb: 3 }}>
          <Box sx={{ textAlign: 'center' }}>
            <Typography variant="h4" color="primary">
              {widgetData.patrolsToday}
            </Typography>
            <Typography variant="body2" color="text.secondary">
              Today's Patrols
            </Typography>
          </Box>
          <Box sx={{ textAlign: 'center' }}>
            <Typography variant="h4" color="success.main">
              {widgetData.completedPatrols}
            </Typography>
            <Typography variant="body2" color="text.secondary">
              Completed
            </Typography>
          </Box>
        </Box>

        <Box>
          <Box sx={{ display: 'flex', alignItems: 'center', mb: 2 }}>
            <ScheduleIcon sx={{ mr: 1, fontSize: 16 }} />
            <Typography variant="body2">
              Upcoming Patrols
            </Typography>
          </Box>

          {widgetData.upcomingPatrols.map((patrol, index) => (
            <Box key={index} sx={{ display: 'flex', alignItems: 'center', mb: 1, p: 1, borderRadius: 1, backgroundColor: 'grey.50' }}>
              <Box sx={{ minWidth: 50 }}>
                <Typography variant="body2" fontWeight="bold">
                  {patrol.time}
                </Typography>
              </Box>
              <Box sx={{ flexGrow: 1 }}>
                <Typography variant="body2">
                  {patrol.area}
                </Typography>
                <Typography variant="caption" color="text.secondary">
                  {patrol.officer}
                </Typography>
              </Box>
              <Chip
                label="Scheduled"
                size="small"
                sx={{ backgroundColor: theme.palette.info.main, color: 'white' }}
              />
            </Box>
          ))}
        </Box>
      </CardContent>
    </Card>
  );
};

export default PatrolScheduleWidget;