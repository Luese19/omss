import React from 'react';
import {
  Card,
  CardContent,
  Typography,
  Box,
  LinearProgress,
  useTheme
} from '@mui/material';
import {
  Vaccines as VaccinesIcon
} from '@mui/icons-material';

const ImmunizationCoverageWidget = ({ data }) => {
  const theme = useTheme();

  // Mock data if none provided
  const widgetData = data || {
    totalPopulation: 15420,
    fullyImmunized: 13250,
    coverageRate: 85.9,
    byAgeGroup: [
      { ageGroup: '0-12 months', target: 420, immunized: 385, rate: 91.7 },
      { ageGroup: '1-5 years', target: 1250, immunized: 1100, rate: 88.0 },
      { ageGroup: '6-12 years', target: 2100, immunized: 1750, rate: 83.3 }
    ]
  };

  return (
    <Card sx={{ height: '100%' }}>
      <CardContent>
        <Box sx={{ display: 'flex', alignItems: 'center', mb: 2 }}>
          <VaccinesIcon sx={{ color: theme.palette.success.main, mr: 1 }} />
          <Typography variant="h6" component="h2">
            Immunization Coverage
          </Typography>
        </Box>

        <Box sx={{ textAlign: 'center', mb: 3 }}>
          <Typography variant="h3" color="success.main" sx={{ mb: 1 }}>
            {widgetData.coverageRate}%
          </Typography>
          <Typography variant="body2" color="text.secondary">
            Overall Coverage Rate
          </Typography>
          <Typography variant="body2" color="text.secondary">
            {widgetData.fullyImmunized.toLocaleString()} / {widgetData.totalPopulation.toLocaleString()} immunized
          </Typography>
        </Box>

        <Box>
          <Typography variant="body2" sx={{ mb: 2 }}>
            Coverage by Age Group
          </Typography>
          {widgetData.byAgeGroup.map((group, index) => (
            <Box key={index} sx={{ mb: 2 }}>
              <Box sx={{ display: 'flex', justifyContent: 'space-between', mb: 1 }}>
                <Typography variant="body2">
                  {group.ageGroup}
                </Typography>
                <Typography variant="body2" color="text.secondary">
                  {group.rate}%
                </Typography>
              </Box>
              <LinearProgress
                variant="determinate"
                value={group.rate}
                sx={{
                  height: 8,
                  borderRadius: 4,
                  backgroundColor: theme.palette.grey[200],
                  '& .MuiLinearProgress-bar': {
                    borderRadius: 4,
                    backgroundColor: group.rate > 90 ? theme.palette.success.main : theme.palette.warning.main
                  }
                }}
              />
              <Typography variant="caption" color="text.secondary">
                {group.immunized} / {group.target} children
              </Typography>
            </Box>
          ))}
        </Box>
      </CardContent>
    </Card>
  );
};

export default ImmunizationCoverageWidget;