import React from 'react';
import {
  Card,
  CardContent,
  Typography,
  Box,
  useTheme
} from '@mui/material';
import {
  LocationOn as LocationIcon
} from '@mui/icons-material';

const IncidentHeatmapWidget = ({ data }) => {
  const theme = useTheme();

  // Mock data if none provided
  const widgetData = data || [
    { lat: 14.5995, lng: 120.9842, weight: 3, category: 'Security' },
    { lat: 14.6010, lng: 120.9860, weight: 2, category: 'Infrastructure' },
    { lat: 14.5975, lng: 120.9820, weight: 1, category: 'Health' }
  ];

  return (
    <Card sx={{ height: '100%' }}>
      <CardContent>
        <Box sx={{ display: 'flex', alignItems: 'center', mb: 2 }}>
          <LocationIcon sx={{ color: theme.palette.error.main, mr: 1 }} />
          <Typography variant="h6" component="h2">
            Incident Heatmap
          </Typography>
        </Box>

        <Box sx={{ mb: 2 }}>
          <Typography variant="body2" color="text.secondary" gutterBottom>
            Active incident locations and severity
          </Typography>

          {/* Simple visual representation of heatmap */}
          <Box sx={{ position: 'relative', height: 200, border: '1px solid', borderColor: 'divider', borderRadius: 1 }}>
            {/* Mock heatmap visualization */}
            {widgetData.map((incident, index) => (
              <Box
                key={index}
                sx={{
                  position: 'absolute',
                  left: `${20 + (index * 25)}%`,
                  top: `${30 + (index * 20)}%`,
                  width: 20 + (incident.weight * 10),
                  height: 20 + (incident.weight * 10),
                  borderRadius: '50%',
                  backgroundColor: incident.weight > 2 ? theme.palette.error.main : theme.palette.warning.main,
                  opacity: 0.6,
                  transform: 'translate(-50%, -50%)',
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center'
                }}
              >
                <Typography variant="caption" sx={{ color: 'white', fontSize: '0.7rem' }}>
                  {incident.weight}
                </Typography>
              </Box>
            ))}

            <Box sx={{ position: 'absolute', bottom: 8, left: 8 }}>
              <Typography variant="caption" color="text.secondary">
                • High severity
              </Typography>
            </Box>
            <Box sx={{ position: 'absolute', bottom: 8, right: 8 }}>
              <Typography variant="caption" color="text.secondary">
                • Low severity
              </Typography>
            </Box>
          </Box>
        </Box>

        <Box>
          <Typography variant="body2" sx={{ mb: 1 }}>
            Recent Incidents by Category
          </Typography>
          {widgetData.slice(0, 3).map((incident, index) => (
            <Box key={index} sx={{ display: 'flex', justifyContent: 'space-between', mb: 0.5 }}>
              <Typography variant="body2" color="text.secondary">
                {incident.category}
              </Typography>
              <Typography variant="body2" sx={{ color: 'error.main' }}>
                {incident.weight} active
              </Typography>
            </Box>
          ))}
        </Box>
      </CardContent>
    </Card>
  );
};

export default IncidentHeatmapWidget;