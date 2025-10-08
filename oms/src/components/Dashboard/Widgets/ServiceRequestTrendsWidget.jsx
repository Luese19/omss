import React from 'react';
import {
  Card,
  CardContent,
  Typography,
  Box,
  useTheme
} from '@mui/material';
import {
  TrendingUp as TrendingUpIcon,
  Schedule as ScheduleIcon
} from '@mui/icons-material';

const ServiceRequestTrendsWidget = ({ data }) => {
  const theme = useTheme();

  // Mock data if none provided
  const widgetData = data || {
    totalRequests: 1247,
    pendingRequests: 23,
    completedThisMonth: 342,
    trends: [
      { month: 'Jan', filed: 280, completed: 265 },
      { month: 'Feb', filed: 320, completed: 310 },
      { month: 'Mar', filed: 380, completed: 342 }
    ]
  };

  return (
    <Card sx={{ height: '100%' }}>
      <CardContent>
        <Box sx={{ display: 'flex', alignItems: 'center', mb: 2 }}>
          <TrendingUpIcon sx={{ color: theme.palette.primary.main, mr: 1 }} />
          <Typography variant="h6" component="h2">
            Service Request Trends
          </Typography>
        </Box>

        <Box sx={{ display: 'flex', gap: 2, mb: 3 }}>
          <Box sx={{ textAlign: 'center' }}>
            <Typography variant="h4" color="primary">
              {widgetData.totalRequests}
            </Typography>
            <Typography variant="body2" color="text.secondary">
              Total Requests
            </Typography>
          </Box>
          <Box sx={{ textAlign: 'center' }}>
            <Typography variant="h4" color="warning.main">
              {widgetData.pendingRequests}
            </Typography>
            <Typography variant="body2" color="text.secondary">
              Pending
            </Typography>
          </Box>
          <Box sx={{ textAlign: 'center' }}>
            <Typography variant="h4" color="success.main">
              {widgetData.completedThisMonth}
            </Typography>
            <Typography variant="body2" color="text.secondary">
              This Month
            </Typography>
          </Box>
        </Box>

        <Box>
          <Typography variant="body2" sx={{ mb: 1 }}>
            Monthly Trends
          </Typography>
          {widgetData.trends.map((trend, index) => (
            <Box key={index} sx={{ display: 'flex', alignItems: 'center', mb: 1 }}>
              <Typography variant="body2" sx={{ minWidth: 40 }}>
                {trend.month}
              </Typography>
              <Box sx={{ flexGrow: 1, mx: 1 }}>
                <Box sx={{ display: 'flex', gap: 0.5 }}>
                  <Box
                    sx={{
                      height: 8,
                      backgroundColor: theme.palette.primary.main,
                      borderRadius: 1,
                      flex: trend.filed / 400
                    }}
                  />
                  <Box
                    sx={{
                      height: 8,
                      backgroundColor: theme.palette.success.main,
                      borderRadius: 1,
                      flex: trend.completed / 400
                    }}
                  />
                </Box>
              </Box>
              <Typography variant="caption" color="text.secondary">
                {trend.filed}/{trend.completed}
              </Typography>
            </Box>
          ))}
        </Box>
      </CardContent>
    </Card>
  );
};

export default ServiceRequestTrendsWidget;