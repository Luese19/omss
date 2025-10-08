import React from 'react';
import {
  Card,
  CardContent,
  Typography,
  Box,
  Avatar,
  useTheme
} from '@mui/material';
import {
  Assessment as AssessmentIcon,
  CheckCircle as CheckCircleIcon,
  Schedule as ScheduleIcon,
  Warning as WarningIcon
} from '@mui/icons-material';

const DepartmentPerformanceWidget = ({ data }) => {
  const theme = useTheme();

  // Mock data if none provided
  const widgetData = data || {
    overallScore: 87,
    metrics: [
      { label: 'Response Time', value: 92, status: 'excellent' },
      { label: 'Resolution Rate', value: 85, status: 'good' },
      { label: 'Customer Satisfaction', value: 88, status: 'excellent' },
      { label: 'Compliance', value: 82, status: 'good' }
    ],
    recentAchievements: [
      'Resolved 95% of service requests within SLA',
      'Maintained 99.9% system uptime',
      'Achieved zero major security incidents'
    ]
  };

  const getStatusColor = (status) => {
    switch (status) {
      case 'excellent': return theme.palette.success.main;
      case 'good': return theme.palette.info.main;
      case 'average': return theme.palette.warning.main;
      case 'poor': return theme.palette.error.main;
      default: return theme.palette.grey.main;
    }
  };

  const getStatusIcon = (status) => {
    switch (status) {
      case 'excellent': return <CheckCircleIcon sx={{ color: 'success.main' }} />;
      case 'good': return <CheckCircleIcon sx={{ color: 'info.main' }} />;
      case 'average': return <ScheduleIcon sx={{ color: 'warning.main' }} />;
      case 'poor': return <WarningIcon sx={{ color: 'error.main' }} />;
      default: return <AssessmentIcon />;
    }
  };

  return (
    <Card sx={{ height: '100%' }}>
      <CardContent>
        <Box sx={{ display: 'flex', alignItems: 'center', mb: 2 }}>
          <AssessmentIcon sx={{ color: theme.palette.primary.main, mr: 1 }} />
          <Typography variant="h6" component="h2">
            Department Performance
          </Typography>
        </Box>

        <Box sx={{ textAlign: 'center', mb: 3 }}>
          <Box sx={{ position: 'relative', display: 'inline-flex' }}>
            <Avatar
              sx={{
                width: 80,
                height: 80,
                backgroundColor: widgetData.overallScore > 90 ? 'success.main' : 'primary.main',
                fontSize: '1.5rem',
                fontWeight: 'bold'
              }}
            >
              {widgetData.overallScore}
            </Avatar>
          </Box>
          <Typography variant="body2" color="text.secondary" sx={{ mt: 1 }}>
            Overall Performance Score
          </Typography>
        </Box>

        <Box sx={{ mb: 3 }}>
          <Typography variant="body2" sx={{ mb: 2 }}>
            Key Metrics
          </Typography>
          {widgetData.metrics.map((metric, index) => (
            <Box key={index} sx={{ display: 'flex', alignItems: 'center', mb: 1 }}>
              {getStatusIcon(metric.status)}
              <Box sx={{ flexGrow: 1, ml: 1 }}>
                <Box sx={{ display: 'flex', justifyContent: 'space-between' }}>
                  <Typography variant="body2">
                    {metric.label}
                  </Typography>
                  <Typography variant="body2" fontWeight="bold">
                    {metric.value}%
                  </Typography>
                </Box>
              </Box>
            </Box>
          ))}
        </Box>

        <Box>
          <Typography variant="body2" sx={{ mb: 1 }}>
            Recent Achievements
          </Typography>
          {widgetData.recentAchievements.map((achievement, index) => (
            <Box key={index} sx={{ display: 'flex', alignItems: 'flex-start', mb: 1 }}>
              <CheckCircleIcon sx={{ color: 'success.main', fontSize: 16, mr: 1, mt: 0.2 }} />
              <Typography variant="caption" color="text.secondary">
                {achievement}
              </Typography>
            </Box>
          ))}
        </Box>
      </CardContent>
    </Card>
  );
};

export default DepartmentPerformanceWidget;