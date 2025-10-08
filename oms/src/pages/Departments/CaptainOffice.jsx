import React, { useEffect, useState } from 'react';
import {
  Grid,
  Paper,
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
  IconButton,
  useTheme,
  Divider,
  Avatar,
  LinearProgress,
  Tabs,
  Tab
} from '@mui/material';
import {
  Gavel as ExecutiveIcon,
  Assignment as ProjectIcon,
  People as ConstituentIcon,
  Event as MeetingIcon,
  Person as StaffIcon,
  Add as AddIcon,
  Edit as EditIcon,
  Visibility as ViewIcon,
  TrendingUp as TrendingIcon,
  Schedule as ScheduleIcon,
  CheckCircle as CompleteIcon,
  Description as DocumentIcon
} from '@mui/icons-material';
import { useDispatch, useSelector } from 'react-redux';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '../../context/AuthContext';
import DocumentManager from '../../components/common/DocumentManager';
import TaskAssignment from '../../components/Tasks/TaskAssignment';
import StaffTaskInterface from '../../components/Tasks/StaffTaskInterface';

const CaptainOffice = () => {
  const theme = useTheme();
  const dispatch = useDispatch();
  const navigate = useNavigate();
  const { user } = useAuth();

  const [activeTab, setActiveTab] = useState(0);
  const [taskAssignmentOpen, setTaskAssignmentOpen] = useState(false);

  // Mock data for Captain Office
  const executiveOrders = [
    { id: 1, title: 'Curfew Hours Implementation', status: 'Active', date: '2024-01-15' },
    { id: 2, title: 'Waste Management Guidelines', status: 'Draft', date: '2024-01-10' },
    { id: 3, title: 'Traffic Regulation Updates', status: 'Approved', date: '2024-01-05' }
  ];

  const projects = [
    { id: 1, name: 'Barangay Hall Renovation', progress: 75, status: 'In Progress', budget: '₱500,000' },
    { id: 2, name: 'Street Lighting Project', progress: 45, status: 'In Progress', budget: '₱300,000' },
    { id: 3, name: 'Community Garden Initiative', progress: 100, status: 'Completed', budget: '₱150,000' }
  ];

  const constituentRequests = [
    { id: 1, type: 'Barangay Clearance', requester: 'Juan Dela Cruz', status: 'Pending', priority: 'High' },
    { id: 2, type: 'Business Permit', requester: 'Maria Santos', status: 'In Review', priority: 'Medium' },
    { id: 3, type: 'Certificate of Indigency', requester: 'Pedro Reyes', status: 'Approved', priority: 'Low' }
  ];

  const meetings = [
    { id: 1, title: 'Monthly Session', date: '2024-01-20', time: '14:00', type: 'Regular' },
    { id: 2, title: 'Budget Planning', date: '2024-01-25', time: '10:00', type: 'Special' }
  ];

  const staffAssignments = [
    { id: 1, name: 'Officer Reyes', role: 'Patrol Supervisor', status: 'Active' },
    { id: 2, name: 'Clerk Santos', role: 'Document Processor', status: 'Active' },
    { id: 3, name: 'Coordinator Cruz', role: 'Community Liaison', status: 'On Leave' }
  ];

  const getStatusColor = (status) => {
    switch (status.toLowerCase()) {
      case 'active':
      case 'approved':
      case 'completed':
        return 'success';
      case 'pending':
      case 'draft':
      case 'in review':
      case 'in progress':
        return 'warning';
      case 'on leave':
        return 'info';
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
    // Navigate to specific module pages
    switch (type) {
      case 'executive-order':
        navigate(`/departments/captain-office/executive-orders/${id}`);
        break;
      case 'project':
        navigate(`/departments/captain-office/projects/${id}`);
        break;
      case 'constituent-request':
        navigate(`/departments/captain-office/requests/${id}`);
        break;
      case 'meeting':
        navigate(`/departments/captain-office/meetings/${id}`);
        break;
      case 'staff':
        navigate(`/departments/captain-office/staff/${id}`);
        break;
      default:
        console.log(`Navigate to ${type} with id ${id}`);
    }
  };

  const handleAddNew = (type) => {
    switch (type) {
      case 'executive-order':
        navigate('/departments/captain-office/executive-orders/new');
        break;
      case 'project':
        navigate('/departments/captain-office/projects/new');
        break;
      case 'constituent-request':
        navigate('/departments/captain-office/requests/new');
        break;
      case 'meeting':
        navigate('/departments/captain-office/meetings/new');
        break;
      case 'staff':
        navigate('/departments/captain-office/staff/new');
        break;
      default:
        console.log(`Add new ${type}`);
    }
  };

  const handleViewDocuments = () => {
    navigate('/documents?department=captain-office');
  };

  const renderExecutiveOrders = () => (
    <Card>
      <CardContent>
        <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', mb: 2 }}>
          <Typography variant="h6">Executive Orders</Typography>
          <Button 
            startIcon={<AddIcon />} 
            variant="outlined" 
            size="small"
            onClick={() => handleAddNew('executive-order')}
          >
            New Order
          </Button>
        </Box>
        <List>
          {executiveOrders.map((order) => (
            <ListItem key={order.id} divider sx={{ cursor: 'pointer' }} onClick={() => handleCardClick('executive-order', order.id)}>
              <ListItemIcon>
                <ExecutiveIcon color="primary" />
              </ListItemIcon>
              <ListItemText
                primary={order.title}
                secondary={`Issued: ${order.date}`}
              />
              <Chip label={order.status} color={getStatusColor(order.status)} size="small" />
            </ListItem>
          ))}
        </List>
      </CardContent>
    </Card>
  );

  const renderProjects = () => (
    <Card>
      <CardContent>
        <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', mb: 2 }}>
          <Typography variant="h6">Projects</Typography>
          <Button startIcon={<AddIcon />} variant="outlined" size="small">
            New Project
          </Button>
        </Box>
        <Grid container spacing={2}>
          {projects.map((project) => (
            <Grid item xs={12} md={4} key={project.id}>
              <Card variant="outlined" sx={{ cursor: 'pointer', height: '100%' }} onClick={() => handleCardClick('project', project.id)}>
                <CardContent>
                  <Typography variant="subtitle1" gutterBottom>
                    {project.name}
                  </Typography>
                  <Box sx={{ display: 'flex', justifyContent: 'space-between', mb: 1 }}>
                    <Typography variant="body2" color="text.secondary">
                      Progress
                    </Typography>
                    <Typography variant="body2">
                      {project.progress}%
                    </Typography>
                  </Box>
                  <LinearProgress variant="determinate" value={project.progress} sx={{ mb: 1 }} />
                  <Box sx={{ display: 'flex', justifyContent: 'space-between' }}>
                    <Chip label={project.status} color={getStatusColor(project.status)} size="small" />
                    <Typography variant="body2" color="primary">
                      {project.budget}
                    </Typography>
                  </Box>
                </CardContent>
              </Card>
            </Grid>
          ))}
        </Grid>
      </CardContent>
    </Card>
  );

  const renderConstituentRequests = () => (
    <Card>
      <CardContent>
        <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', mb: 2 }}>
          <Typography variant="h6">Constituent Requests</Typography>
          <Button startIcon={<AddIcon />} variant="outlined" size="small">
            New Request
          </Button>
        </Box>
        <List>
          {constituentRequests.map((request) => (
            <ListItem key={request.id} divider sx={{ cursor: 'pointer' }} onClick={() => handleCardClick('constituent-request', request.id)}>
              <ListItemIcon>
                <ConstituentIcon color="primary" />
              </ListItemIcon>
              <ListItemText
                primary={`${request.type} - ${request.requester}`}
                secondary={`Priority: ${request.priority}`}
              />
              <Box sx={{ display: 'flex', gap: 1 }}>
                <Chip label={request.priority} color={getPriorityColor(request.priority)} size="small" />
                <Chip label={request.status} color={getStatusColor(request.status)} size="small" />
              </Box>
            </ListItem>
          ))}
        </List>
      </CardContent>
    </Card>
  );

  const renderMeetings = () => (
    <Card>
      <CardContent>
        <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', mb: 2 }}>
          <Typography variant="h6">Meetings</Typography>
          <Button startIcon={<AddIcon />} variant="outlined" size="small">
            Schedule Meeting
          </Button>
        </Box>
        <List>
          {meetings.map((meeting) => (
            <ListItem key={meeting.id} divider sx={{ cursor: 'pointer' }} onClick={() => handleCardClick('meeting', meeting.id)}>
              <ListItemIcon>
                <MeetingIcon color="primary" />
              </ListItemIcon>
              <ListItemText
                primary={meeting.title}
                secondary={`${meeting.date} at ${meeting.time}`}
              />
              <Chip label={meeting.type} color="primary" size="small" />
            </ListItem>
          ))}
        </List>
      </CardContent>
    </Card>
  );

  const renderStaffAssignments = () => (
    <Card>
      <CardContent>
        <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', mb: 2 }}>
          <Typography variant="h6">Staff Assignments</Typography>
          <Button startIcon={<AddIcon />} variant="outlined" size="small">
            Assign Staff
          </Button>
        </Box>
        <List>
          {staffAssignments.map((staff) => (
            <ListItem key={staff.id} divider sx={{ cursor: 'pointer' }} onClick={() => handleCardClick('staff', staff.id)}>
              <ListItemIcon>
                <Avatar sx={{ bgcolor: theme.palette.primary.main }}>
                  {staff.name.split(' ').map(n => n[0]).join('')}
                </Avatar>
              </ListItemIcon>
              <ListItemText
                primary={staff.name}
                secondary={staff.role}
              />
              <Chip label={staff.status} color={getStatusColor(staff.status)} size="small" />
            </ListItem>
          ))}
        </List>
      </CardContent>
    </Card>
  );

  return (
    <Box sx={{ p: 3 }}>
      {/* Header */}
      <Box sx={{ mb: 4 }}>
        <Typography variant="h4" component="h1" gutterBottom>
          🏢 Barangay Captain Office
        </Typography>
        <Typography variant="body1" color="text.secondary">
          Executive leadership and barangay administration management
        </Typography>
      </Box>

      {/* Navigation Tabs */}
      <Box sx={{ mb: 4 }}>
        <Tabs value={activeTab} onChange={(e, value) => setActiveTab(value)}>
          <Tab label="Dashboard" />
          <Tab label="Documents" />
          <Tab label="Task Management" />
        </Tabs>
      </Box>

      {/* Tab Content */}
      {activeTab === 0 && (
        <Box>
          {/* Quick Stats */}
          <Grid container spacing={3} sx={{ mb: 4 }}>
        <Grid item xs={12} sm={6} md={3}>
          <Card sx={{ background: 'linear-gradient(135deg, #1976d2 0%, #42a5f5 100%)', color: 'white' }}>
            <CardContent>
              <Box sx={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
                <Box>
                  <Typography variant="h4" component="div">
                    {executiveOrders.length}
                  </Typography>
                  <Typography variant="body2" sx={{ opacity: 0.9 }}>
                    Active Orders
                  </Typography>
                </Box>
                <ExecutiveIcon sx={{ fontSize: 40, opacity: 0.8 }} />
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
                    {projects.filter(p => p.status === 'In Progress').length}
                  </Typography>
                  <Typography variant="body2" sx={{ opacity: 0.9 }}>
                    Active Projects
                  </Typography>
                </Box>
                <ProjectIcon sx={{ fontSize: 40, opacity: 0.8 }} />
              </Box>
            </CardContent>
          </Card>
        </Grid>

        <Grid item xs={12} sm={6} md={3}>
          <Card sx={{ background: 'linear-gradient(135deg, #ed6c02 0%, #ff9800 100%)', color: 'white' }}>
            <CardContent>
              <Box sx={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
                <Box>
                  <Typography variant="h4" component="div">
                    {constituentRequests.filter(r => r.status === 'Pending').length}
                  </Typography>
                  <Typography variant="body2" sx={{ opacity: 0.9 }}>
                    Pending Requests
                  </Typography>
                </Box>
                <ConstituentIcon sx={{ fontSize: 40, opacity: 0.8 }} />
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
                    {meetings.length}
                  </Typography>
                  <Typography variant="body2" sx={{ opacity: 0.9 }}>
                    Scheduled Meetings
                  </Typography>
                </Box>
                <MeetingIcon sx={{ fontSize: 40, opacity: 0.8 }} />
              </Box>
            </CardContent>
          </Card>
        </Grid>
      </Grid>

      {/* Department Modules */}
      <Grid container spacing={3}>
        <Grid item xs={12} md={6}>
          {renderExecutiveOrders()}
        </Grid>

        <Grid item xs={12} md={6}>
          {renderProjects()}
        </Grid>

        <Grid item xs={12} md={6}>
          {renderConstituentRequests()}
        </Grid>

        <Grid item xs={12} md={6}>
          {renderMeetings()}
        </Grid>

        <Grid item xs={12}>
          {renderStaffAssignments()}
        </Grid>
      </Grid>
        </Box>
      )}

      {/* Documents Tab */}
      {activeTab === 1 && (
        <Box>
          <DocumentManager department="captain-office" userRole="admin" />
        </Box>
      )}

      {/* Task Management Tab */}
      {activeTab === 2 && (
        <Box>
          {/* Task Management Interface */}
          {user?.role === 'admin' || user?.role === 'department_admin' ? (
            <Box sx={{ mb: 3 }}>
              <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', mb: 3 }}>
                <Typography variant="h6">Task Management</Typography>
                <Button
                  variant="contained"
                  startIcon={<AddIcon />}
                  onClick={() => setTaskAssignmentOpen(true)}
                >
                  Assign New Task
                </Button>
              </Box>

              {/* For managers: Show tasks they created and can monitor staff progress */}
              <StaffTaskInterface currentUser={user} />
            </Box>
          ) : (
            <Box>
              {/* For staff: Show their assigned tasks */}
              <StaffTaskInterface currentUser={user} />
            </Box>
          )}
        </Box>
      )}

      {/* Task Assignment Dialog */}
      <TaskAssignment
        open={taskAssignmentOpen}
        onClose={() => setTaskAssignmentOpen(false)}
        departmentId="captain-office"
        currentUser={user}
      />
    </Box>
  );
};

export default CaptainOffice;