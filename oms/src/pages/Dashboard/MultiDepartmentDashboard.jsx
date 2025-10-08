import React, { useEffect, useState } from 'react';
import {
  Grid,
  Paper,
  Typography,
  Box,
  Card,
  CardContent,
  Tabs,
  Tab,
  FormControl,
  InputLabel,
  Select,
  MenuItem,
  Chip,
  IconButton,
  Tooltip,
  useTheme,
  useMediaQuery
} from '@mui/material';
import {
  Refresh as RefreshIcon,
  TrendingUp as TrendingUpIcon,
  Warning as WarningIcon,
  CheckCircle as CheckCircleIcon,
  Schedule as ScheduleIcon,
  LocationOn as LocationIcon
} from '@mui/icons-material';
import { useDispatch, useSelector } from 'react-redux';
import { fetchDashboardSummary, fetchDepartmentWidgets, setSelectedDepartment } from '../../store/slices/dashboardSlice';
import { fetchServiceRequests } from '../../store/slices/serviceRequestSlice';
import { fetchIncidents } from '../../store/slices/incidentSlice';

// Import department-specific widgets
import ServiceRequestTrendsWidget from '../../components/Dashboard/Widgets/ServiceRequestTrendsWidget';
import IncidentHeatmapWidget from '../../components/Dashboard/Widgets/IncidentHeatmapWidget';
import ImmunizationCoverageWidget from '../../components/Dashboard/Widgets/ImmunizationCoverageWidget';
import BudgetUtilizationWidget from '../../components/Dashboard/Widgets/BudgetUtilizationWidget';
import PatrolScheduleWidget from '../../components/Dashboard/Widgets/PatrolScheduleWidget';
import DepartmentPerformanceWidget from '../../components/Dashboard/Widgets/DepartmentPerformanceWidget';

const DEPARTMENT_CONFIGS = {
  CAPTAIN: {
    name: 'Barangay Captain Office',
    color: '#1976d2',
    widgets: ['serviceRequestTrends', 'incidentHeatmap', 'departmentPerformance']
  },
  HEALTH: {
    name: 'Barangay Health Station',
    color: '#2e7d32',
    widgets: ['immunizationCoverage', 'healthTrends', 'appointmentCalendar']
  },
  TREASURER: {
    name: 'Barangay Treasurer Office',
    color: '#ed6c02',
    widgets: ['budgetUtilization', 'revenueTrends', 'expenseBreakdown']
  },
  TANOD: {
    name: 'Barangay Tanod',
    color: '#d32f2f',
    widgets: ['patrolSchedule', 'incidentFrequency', 'securityHeatmap']
  },
  SECRETARY: {
    name: 'Barangay Secretary Office',
    color: '#7b1fa2',
    widgets: ['documentProcessing', 'clearanceTrends', 'residentAnalytics']
  },
  DRRM: {
    name: 'Disaster Risk Reduction',
    color: '#f57c00',
    widgets: ['hazardMapping', 'resourceInventory', 'alertTimeline']
  }
};

const MultiDepartmentDashboard = () => {
  const theme = useTheme();
  const isMobile = useMediaQuery(theme.breakpoints.down('md'));
  const dispatch = useDispatch();

  const { user } = useSelector(state => state.auth);
  const {
    summary,
    widgets,
    loading,
    selectedDepartment
  } = useSelector(state => state.dashboard);

  const [activeTab, setActiveTab] = useState(0);

  // Determine user's primary department
  useEffect(() => {
    if (user && !selectedDepartment) {
      const userDepartment = user.departmentId || 'CAPTAIN';
      dispatch(setSelectedDepartment(userDepartment));
    }
  }, [user, selectedDepartment, dispatch]);

  // Fetch dashboard data
  useEffect(() => {
    if (selectedDepartment) {
      dispatch(fetchDashboardSummary(selectedDepartment));
      dispatch(fetchDepartmentWidgets(selectedDepartment));
      dispatch(fetchServiceRequests({ departmentId: selectedDepartment }));
      dispatch(fetchIncidents({ departmentId: selectedDepartment }));
    }
  }, [dispatch, selectedDepartment]);

  const handleDepartmentChange = (departmentCode) => {
    dispatch(setSelectedDepartment(departmentCode));
  };

  const handleTabChange = (event, newValue) => {
    setActiveTab(newValue);
  };

  const handleRefresh = () => {
    if (selectedDepartment) {
      dispatch(fetchDashboardSummary(selectedDepartment));
      dispatch(fetchDepartmentWidgets(selectedDepartment));
    }
  };

  const renderDepartmentSelector = () => (
    <Box sx={{ mb: 3 }}>
      <FormControl sx={{ minWidth: 250 }}>
        <InputLabel>Select Department</InputLabel>
        <Select
          value={selectedDepartment || ''}
          onChange={(e) => handleDepartmentChange(e.target.value)}
          label="Select Department"
        >
          {Object.entries(DEPARTMENT_CONFIGS).map(([code, config]) => (
            <MenuItem key={code} value={code}>
              <Box sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
                <Box
                  sx={{
                    width: 12,
                    height: 12,
                    borderRadius: '50%',
                    backgroundColor: config.color
                  }}
                />
                {config.name}
              </Box>
            </MenuItem>
          ))}
        </Select>
      </FormControl>
    </Box>
  );

  const renderSummaryCards = () => {
    const currentDepartment = selectedDepartment ? DEPARTMENT_CONFIGS[selectedDepartment] : null;

    return (
      <Grid container spacing={3} sx={{ mb: 4 }}>
        {/* Service Requests Summary */}
        <Grid item xs={12} sm={6} md={3}>
          <Card sx={{ background: 'linear-gradient(135deg, #667eea 0%, #764ba2 100%)', color: 'white' }}>
            <CardContent>
              <Box sx={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
                <Box>
                  <Typography variant="h4" component="div">
                    {summary.serviceRequests.total}
                  </Typography>
                  <Typography variant="body2" sx={{ opacity: 0.9 }}>
                    Total Requests
                  </Typography>
                </Box>
                <ScheduleIcon sx={{ fontSize: 40, opacity: 0.8 }} />
              </Box>
            </CardContent>
          </Card>
        </Grid>

        {/* Pending Requests */}
        <Grid item xs={12} sm={6} md={3}>
          <Card sx={{ background: 'linear-gradient(135deg, #f093fb 0%, #f5576c 100%)', color: 'white' }}>
            <CardContent>
              <Box sx={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
                <Box>
                  <Typography variant="h4" component="div">
                    {summary.serviceRequests.pending}
                  </Typography>
                  <Typography variant="body2" sx={{ opacity: 0.9 }}>
                    Pending
                  </Typography>
                </Box>
                <WarningIcon sx={{ fontSize: 40, opacity: 0.8 }} />
              </Box>
            </CardContent>
          </Card>
        </Grid>

        {/* Active Incidents */}
        <Grid item xs={12} sm={6} md={3}>
          <Card sx={{ background: 'linear-gradient(135deg, #4facfe 0%, #00f2fe 100%)', color: 'white' }}>
            <CardContent>
              <Box sx={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
                <Box>
                  <Typography variant="h4" component="div">
                    {summary.incidents.investigating + summary.incidents.inProgress}
                  </Typography>
                  <Typography variant="body2" sx={{ opacity: 0.9 }}>
                    Active Incidents
                  </Typography>
                </Box>
                <LocationIcon sx={{ fontSize: 40, opacity: 0.8 }} />
              </Box>
            </CardContent>
          </Card>
        </Grid>

        {/* Critical Issues */}
        <Grid item xs={12} sm={6} md={3}>
          <Card sx={{ background: 'linear-gradient(135deg, #fa709a 0%, #fee140 100%)', color: 'white' }}>
            <CardContent>
              <Box sx={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
                <Box>
                  <Typography variant="h4" component="div">
                    {summary.incidents.critical}
                  </Typography>
                  <Typography variant="body2" sx={{ opacity: 0.9 }}>
                    Critical Issues
                  </Typography>
                </Box>
                <WarningIcon sx={{ fontSize: 40, opacity: 0.8 }} />
              </Box>
            </CardContent>
          </Card>
        </Grid>
      </Grid>
    );
  };

  const renderDepartmentWidgets = () => {
    if (!selectedDepartment) return null;

    const departmentConfig = DEPARTMENT_CONFIGS[selectedDepartment];
    const departmentWidgets = widgets[selectedDepartment] || {};

    return (
      <Grid container spacing={3}>
        {departmentConfig.widgets.map(widgetType => {
          switch (widgetType) {
            case 'serviceRequestTrends':
              return (
                <Grid item xs={12} lg={8} key={widgetType}>
                  <ServiceRequestTrendsWidget data={departmentWidgets.serviceRequestTrends} />
                </Grid>
              );

            case 'incidentHeatmap':
              return (
                <Grid item xs={12} lg={4} key={widgetType}>
                  <IncidentHeatmapWidget data={departmentWidgets.incidentHeatmap} />
                </Grid>
              );

            case 'immunizationCoverage':
              return (
                <Grid item xs={12} md={6} key={widgetType}>
                  <ImmunizationCoverageWidget data={departmentWidgets.immunizationCoverage} />
                </Grid>
              );

            case 'budgetUtilization':
              return (
                <Grid item xs={12} md={6} key={widgetType}>
                  <BudgetUtilizationWidget data={departmentWidgets.budgetUtilization} />
                </Grid>
              );

            case 'patrolSchedule':
              return (
                <Grid item xs={12} lg={6} key={widgetType}>
                  <PatrolScheduleWidget data={departmentWidgets.patrolSchedule} />
                </Grid>
              );

            case 'departmentPerformance':
              return (
                <Grid item xs={12} lg={6} key={widgetType}>
                  <DepartmentPerformanceWidget data={departmentWidgets.departmentPerformance} />
                </Grid>
              );

            default:
              return null;
          }
        })}
      </Grid>
    );
  };

  return (
    <Box sx={{ p: 3 }}>
      {/* Header */}
      <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', mb: 3 }}>
        <Box>
          <Typography variant="h4" component="h1" gutterBottom>
            Barangay Management Dashboard
          </Typography>
          <Typography variant="body1" color="text.secondary">
            Unified dashboard for all barangay departments and services
          </Typography>
        </Box>

        <Box sx={{ display: 'flex', alignItems: 'center', gap: 2 }}>
          <Chip
            label={selectedDepartment ? DEPARTMENT_CONFIGS[selectedDepartment].name : 'Select Department'}
            sx={{
              backgroundColor: selectedDepartment ? DEPARTMENT_CONFIGS[selectedDepartment].color : 'grey.100',
              color: selectedDepartment ? 'white' : 'text.primary'
            }}
          />
          <Tooltip title="Refresh Dashboard">
            <IconButton onClick={handleRefresh} disabled={loading}>
              <RefreshIcon />
            </IconButton>
          </Tooltip>
        </Box>
      </Box>

      {/* Department Selector */}
      {renderDepartmentSelector()}

      {/* Summary Cards */}
      {renderSummaryCards()}

      {/* Department-specific Widgets */}
      {renderDepartmentWidgets()}

      {/* Department Tabs for Mobile */}
      {isMobile && (
        <Paper sx={{ mt: 3 }}>
          <Tabs
            value={activeTab}
            onChange={handleTabChange}
            variant="scrollable"
            scrollButtons="auto"
          >
            {Object.entries(DEPARTMENT_CONFIGS).map(([code, config]) => (
              <Tab
                key={code}
                label={config.name}
                onClick={() => handleDepartmentChange(code)}
              />
            ))}
          </Tabs>
        </Paper>
      )}
    </Box>
  );
};

export default MultiDepartmentDashboard;