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
  AccountBalance as AccountBalanceIcon
} from '@mui/icons-material';

const BudgetUtilizationWidget = ({ data }) => {
  const theme = useTheme();

  // Mock data if none provided
  const widgetData = data || {
    totalBudget: 5000000.00,
    utilizedBudget: 3750000.00,
    remainingBudget: 1250000.00,
    utilizationRate: 75.0,
    byCategory: [
      { category: 'Infrastructure', budget: 2000000, spent: 1800000, rate: 90.0 },
      { category: 'Health Programs', budget: 1500000, spent: 1200000, rate: 80.0 },
      { category: 'Administrative', budget: 1000000, spent: 600000, rate: 60.0 }
    ]
  };

  const formatCurrency = (amount) => {
    return new Intl.NumberFormat('en-PH', {
      style: 'currency',
      currency: 'PHP'
    }).format(amount);
  };

  return (
    <Card sx={{ height: '100%' }}>
      <CardContent>
        <Box sx={{ display: 'flex', alignItems: 'center', mb: 2 }}>
          <AccountBalanceIcon sx={{ color: theme.palette.warning.main, mr: 1 }} />
          <Typography variant="h6" component="h2">
            Budget Utilization
          </Typography>
        </Box>

        <Box sx={{ textAlign: 'center', mb: 3 }}>
          <Typography variant="h3" color="warning.main" sx={{ mb: 1 }}>
            {widgetData.utilizationRate}%
          </Typography>
          <Typography variant="body2" color="text.secondary">
            Budget Utilized
          </Typography>
          <Typography variant="body2" color="text.secondary">
            {formatCurrency(widgetData.utilizedBudget)} / {formatCurrency(widgetData.totalBudget)}
          </Typography>
        </Box>

        <Box>
          <Typography variant="body2" sx={{ mb: 2 }}>
            By Category
          </Typography>
          {widgetData.byCategory.map((category, index) => (
            <Box key={index} sx={{ mb: 2 }}>
              <Box sx={{ display: 'flex', justifyContent: 'space-between', mb: 1 }}>
                <Typography variant="body2">
                  {category.category}
                </Typography>
                <Typography variant="body2" color="text.secondary">
                  {category.rate}%
                </Typography>
              </Box>
              <LinearProgress
                variant="determinate"
                value={category.rate}
                sx={{
                  height: 8,
                  borderRadius: 4,
                  backgroundColor: theme.palette.grey[200],
                  '& .MuiLinearProgress-bar': {
                    borderRadius: 4,
                    backgroundColor: category.rate > 80 ? theme.palette.warning.main : theme.palette.success.main
                  }
                }}
              />
              <Typography variant="caption" color="text.secondary">
                {formatCurrency(category.spent)} / {formatCurrency(category.budget)}
              </Typography>
            </Box>
          ))}
        </Box>
      </CardContent>
    </Card>
  );
};

export default BudgetUtilizationWidget;