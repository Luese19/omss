import React, { useEffect, useState } from 'react';
import {
  Grid,
  Typography,
  Box,
  Card,
  CardContent,
  List,
  ListItem,
  ListItemText,
  ListItemIcon,
  Chip,
  Button,
  useTheme,
  Avatar,
  Table,
  TableBody,
  TableCell,
  TableContainer,
  TableHead,
  TableRow,
  Paper,
  Tabs,
  Tab,
  LinearProgress,
  IconButton
} from '@mui/material';
import { useNavigate } from 'react-router-dom';
import DocumentManager from '../../components/common/DocumentManager';
import {
  Security as SecurityIcon,
  LocationOn as LocationIcon,
  Schedule as ScheduleIcon,
  Report as ReportIcon,
  RadioButtonChecked as ActiveIcon,
  CheckCircle as CompleteIcon,
  Warning as AlertIcon,
  TrendingUp as TrendingIcon,
  Add as AddIcon,
  Edit as EditIcon,
  Visibility as ViewIcon
} from '@mui/icons-material';

const TanodOffice = () => {
  const theme = useTheme();
  const navigate = useNavigate();
  const [activeTab, setActiveTab] = useState(0);
  const [dashboardTab, setDashboardTab] = useState(0);

  // Mock data for Tanod Office
  const patrolLogs = [
    { id: 1, officer: 'Officer Reyes', area: 'Barangay Center', startTime: '06:00', endTime: '14:00', status: 'Completed', incidents: 0 },
    { id: 2, officer: 'Officer Santos', area: 'Market Area', startTime: '14:00', endTime: '22:00', status: 'In Progress', incidents: 1 },
    { id: 3, officer: 'Officer Cruz', area: 'Residential Zone A', startTime: '22:00', endTime: '06:00', status: 'Scheduled', incidents: 0 }
  ];

  const incidentReports = [
    { id: 1, type: 'Disturbance', location: 'Market Area', time: '15:30', status: 'Responded', priority: 'Medium' },
    { id: 2, type: 'Suspicious Activity', location: 'Barangay Hall', time: '13:15', status: 'Under Investigation', priority: 'High' },
    { id: 3, type: 'Noise Complaint', location: 'Residential Zone B', time: '22:45', status: 'Resolved', priority: 'Low' }
  ];

  const officerSchedule = [
    { id: 1, name: 'Officer Reyes', shift: 'Morning Shift (6AM-2PM)', status: 'On Duty' },
    { id: 2, name: 'Officer Santos', shift: 'Afternoon Shift (2PM-10PM)', status: 'On Duty' },
    { id: 3, name: 'Officer Cruz', shift: 'Night Shift (10PM-6AM)', status: 'On Duty' },
    { id: 4, name: 'Officer Garcia', shift: 'Day Off', status: 'Off Duty' }
  ];

  const equipmentTracker = [
    { id: 1, item: 'Handheld Radio', quantity: 5, status: 'All Working', lastCheck: '2024-01-15' },
    { id: 2, item: 'Flashlight', quantity: 8, status: '2 Need Battery', lastCheck: '2024-01-14' },
    { id: 3, item: 'First Aid Kit', quantity: 3, status: '1 Missing Items', lastCheck: '2024-01-13' },
    { id: 4, item: 'Patrol Vehicle', quantity: 1, status: 'Maintenance Due', lastCheck: '2024-01-12' }
  ];

  const getStatusColor = (status) => {
    switch (status.toLowerCase()) {
      case 'completed':
      case 'resolved':
      case 'all working':
      case 'on duty':
        return 'success';
      case 'in progress':
      case 'under investigation':
      case 'responded':
      case 'scheduled':
      case 'on duty':
        return 'warning';
      case 'off duty':
      case 'day off':
        return 'info';
      case 'maintenance due':
      case 'missing items':
      case 'need battery':
        return 'error';
      default:
        return 'default';
    }
  };

  const getPriorityColor = (priority) => {
    switch (priority.toLowerCase()) {
      case 'high':
        return 'error';
      case 'medium':
        return 'warning';
      case 'low':
        return 'success';
      default:
        return 'default';
    }
  };

  const handleCardClick = (type, id) => {
    switch (type) {
      case 'patrol':
        navigate(`/departments/tanod-office/patrols/${id}`);
        break;
      case 'incident':
        navigate(`/departments/tanod-office/incidents/${id}`);
        break;
      case 'schedule':
        navigate(`/departments/tanod-office/schedules/${id}`);
        break;
      case 'equipment':
        navigate(`/departments/tanod-office/equipment/${id}`);
        break;
      default:
        console.log(`Navigate to ${type} with id ${id}`);
    }
  };

  const renderPatrolLogs = () => (
    <Card>
      <CardContent>
        <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', mb: 2 }}>
          <Typography variant="h6">Patrol Logs</Typography>
          <Button startIcon={<AddIcon />} variant="outlined" size="small">
            Log Patrol
          </Button>
        </Box>
        <TableContainer>
          <Table size="small">
            <TableHead>
              <TableRow>
                <TableCell>Officer</TableCell>
                <TableCell>Area</TableCell>
                <TableCell>Time</TableCell>
                <TableCell>Status</TableCell>
                <TableCell>Incidents</TableCell>
                <TableCell>Actions</TableCell>
              </TableRow>
            </TableHead>
            <TableBody>
              {patrolLogs.map((patrol) => (
                <TableRow key={patrol.id} sx={{ cursor: 'pointer' }} onClick={() => handleCardClick('patrol', patrol.id)}>
                  <TableCell>{patrol.officer}</TableCell>
                  <TableCell>{patrol.area}</TableCell>
                  <TableCell>{patrol.startTime} - {patrol.endTime}</TableCell>
                  <TableCell>
                    <Chip label={patrol.status} color={getStatusColor(patrol.status)} size="small" />
                  </TableCell>
                  <TableCell>{patrol.incidents}</TableCell>
                  <TableCell>
                    <IconButton size="small">
                      <ViewIcon />
                    </IconButton>
                    <IconButton size="small">
                      <EditIcon />
                    </IconButton>
                  </TableCell>
                </TableRow>
              ))}
            </TableBody>
          </Table>
        </TableContainer>
      </CardContent>
    </Card>
  );

  const renderIncidentReports = () => (
    <Card>
      <CardContent>
        <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', mb: 2 }}>
          <Typography variant="h6">Incident Reports</Typography>
          <Button startIcon={<AddIcon />} variant="outlined" size="small">
            Report Incident
          </Button>
        </Box>
        <List>
          {incidentReports.map((incident) => (
            <ListItem key={incident.id} divider sx={{ cursor: 'pointer' }} onClick={() => handleCardClick('incident', incident.id)}>
              <ListItemIcon>
                <ReportIcon color="primary" />
              </ListItemIcon>
              <ListItemText
                primary={`${incident.type} - ${incident.location}`}
                secondary={`Time: ${incident.time} • Priority: ${incident.priority}`}
              />
              <Box sx={{ display: 'flex', gap: 1 }}>
                <Chip label={incident.priority} color={getPriorityColor(incident.priority)} size="small" />
                <Chip label={incident.status} color={getStatusColor(incident.status)} size="small" />
              </Box>
            </ListItem>
          ))}
        </List>
      </CardContent>
    </Card>
  );

  const renderOfficerSchedule = () => (
    <Card>
      <CardContent>
        <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', mb: 2 }}>
          <Typography variant="h6">Officer Schedule</Typography>
          <Button startIcon={<AddIcon />} variant="outlined" size="small">
            Update Schedule
          </Button>
        </Box>
        <List>
          {officerSchedule.map((officer) => (
            <ListItem key={officer.id} divider sx={{ cursor: 'pointer' }} onClick={() => handleCardClick('schedule', officer.id)}>
              <ListItemIcon>
                <Avatar sx={{ bgcolor: theme.palette.primary.main }}>
                  {officer.name.split(' ').map(n => n[0]).join('')}
                </Avatar>
              </ListItemIcon>
              <ListItemText
                primary={officer.name}
                secondary={officer.shift}
              />
              <Chip label={officer.status} color={getStatusColor(officer.status)} size="small" />
            </ListItem>
          ))}
        </List>
      </CardContent>
    </Card>
  );

  const renderEquipmentTracker = () => (
    <Card>
      <CardContent>
        <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', mb: 2 }}>
          <Typography variant="h6">Equipment Tracker</Typography>
          <Button startIcon={<AddIcon />} variant="outlined" size="small">
            Add Equipment
          </Button>
        </Box>
        <TableContainer>
          <Table size="small">
            <TableHead>
              <TableRow>
                <TableCell>Equipment</TableCell>
                <TableCell>Quantity</TableCell>
                <TableCell>Status</TableCell>
                <TableCell>Last Check</TableCell>
                <TableCell>Actions</TableCell>
              </TableRow>
            </TableHead>
            <TableBody>
              {equipmentTracker.map((equipment) => (
                <TableRow key={equipment.id} sx={{ cursor: 'pointer' }} onClick={() => handleCardClick('equipment', equipment.id)}>
                  <TableCell>{equipment.item}</TableCell>
                  <TableCell>{equipment.quantity}</TableCell>
                  <TableCell>
                    <Chip label={equipment.status} color={getStatusColor(equipment.status)} size="small" />
                  </TableCell>
                  <TableCell>{equipment.lastCheck}</TableCell>
                  <TableCell>
                    <IconButton size="small">
                      <ViewIcon />
                    </IconButton>
                    <IconButton size="small">
                      <EditIcon />
                    </IconButton>
                  </TableCell>
                </TableRow>
              ))}
            </TableBody>
          </Table>
        </TableContainer>
      </CardContent>
    </Card>
  );

  return (
    <Box sx={{ p: 3 }}>
      {/* Header */}
      <Box sx={{ mb: 4 }}>
        <Typography variant="h4" component="h1" gutterBottom>
          🛡️ Barangay Tanod Office
        </Typography>
        <Typography variant="body1" color="text.secondary">
          Security and public safety management
        </Typography>
      </Box>

      {/* Navigation Tabs */}
      <Box sx={{ mb: 4 }}>
        <Tabs value={activeTab} onChange={(e, value) => setActiveTab(value)}>
          <Tab label="Dashboard" />
          <Tab label="Documents" />
        </Tabs>
      </Box>

      {/* Tab Content */}
      {activeTab === 0 && (
        <Box>
          {/* Quick Stats */}
      <Grid container spacing={3} sx={{ mb: 4 }}>
        <Grid item xs={12} sm={6} md={3}>
          <Card sx={{ background: 'linear-gradient(135deg, #d32f2f 0%, #f44336 100%)', color: 'white' }}>
            <CardContent>
              <Box sx={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
                <Box>
                  <Typography variant="h4" component="div">
                    {patrolLogs.filter(p => p.status === 'In Progress').length}
                  </Typography>
                  <Typography variant="body2" sx={{ opacity: 0.9 }}>
                    Active Patrols
                  </Typography>
                </Box>
                <SecurityIcon sx={{ fontSize: 40, opacity: 0.8 }} />
              </Box>
            </CardContent>
          </Card>
        </Grid>

        <Grid item xs={12} sm={6} md={3}>
          <Card sx={{ background: 'linear-gradient(135deg, #ff9800 0%, #ffb74d 100%)', color: 'white' }}>
            <CardContent>
              <Box sx={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
                <Box>
                  <Typography variant="h4" component="div">
                    {incidentReports.filter(i => i.status === 'Under Investigation').length}
                  </Typography>
                  <Typography variant="body2" sx={{ opacity: 0.9 }}>
                    Open Incidents
                  </Typography>
                </Box>
                <ReportIcon sx={{ fontSize: 40, opacity: 0.8 }} />
              </Box>
            </CardContent>
          </Card>
        </Grid>

        <Grid item xs={12} sm={6} md={3}>
          <Card sx={{ background: 'linear-gradient(135deg, #2e7d32 0%, #4caf50 100%)', color: 'white' }}>
            <CardContent>
              <Box sx={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
                <Box>
                  <Typography variant="h4" component="div">
                    {officerSchedule.filter(o => o.status === 'On Duty').length}
                  </Typography>
                  <Typography variant="body2" sx={{ opacity: 0.9 }}>
                    Officers On Duty
                  </Typography>
                </Box>
                <ScheduleIcon sx={{ fontSize: 40, opacity: 0.8 }} />
              </Box>
            </CardContent>
          </Card>
        </Grid>

        <Grid item xs={12} sm={6} md={3}>
          <Card sx={{ background: 'linear-gradient(135deg, #7b1fa2 0%, #9c27b0 100%)', color: 'white' }}>
            <CardContent>
              <Box sx={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
                <Box>
                  <Typography variant="h4" component="div">
                    {equipmentTracker.filter(e => e.status !== 'All Working').length}
                  </Typography>
                  <Typography variant="body2" sx={{ opacity: 0.9 }}>
                    Equipment Issues
                  </Typography>
                </Box>
                <AlertIcon sx={{ fontSize: 40, opacity: 0.8 }} />
              </Box>
            </CardContent>
          </Card>
        </Grid>
      </Grid>

      {/* Department Modules */}
      <Grid container spacing={3}>
        <Grid item xs={12}>
          <Card>
            <CardContent sx={{ pb: 0 }}>
              <Tabs value={dashboardTab} onChange={(e, newValue) => setDashboardTab(newValue)}>
                <Tab label="Patrol Logs" />
                <Tab label="Incident Reports" />
                <Tab label="Officer Schedule" />
                <Tab label="Equipment Tracker" />
              </Tabs>
            </CardContent>
          </Card>
        </Grid>

        <Grid item xs={12}>
          {dashboardTab === 0 && renderPatrolLogs()}
          {dashboardTab === 1 && renderIncidentReports()}
          {dashboardTab === 2 && renderOfficerSchedule()}
          {dashboardTab === 3 && renderEquipmentTracker()}
        </Grid>
      </Grid>
        </Box>
      )}

      {/* Documents Tab */}
      {activeTab === 1 && (
        <Box>
          <DocumentManager department="tanod-office" userRole="admin" />
        </Box>
      )}
    </Box>
  );
};

export default TanodOffice;