import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import {
  Box,
  Typography,
  Grid,
  Card,
  CardContent,
  CardActions,
  Button,
  Chip,
  Avatar,
  List,
  ListItem,
  ListItemAvatar,
  ListItemText,
  IconButton,
  Tooltip,
  Dialog,
  DialogTitle,
  DialogContent,
  DialogActions,
  TextField,
  MenuItem,
  Fab,
  Menu,
  Alert,
  LinearProgress,
  Divider,
  Tab,
  Tabs,
  Badge,
} from '@mui/material';
import {
  Add as AddIcon,
  MoreVert as MoreIcon,
  People as PeopleIcon,
  Business as BusinessIcon,
  Assignment as TaskIcon,
  Description as DocumentIcon,
  TrendingUp as ProgressIcon,
  PersonAdd as PersonAddIcon,
  Edit as EditIcon,
  Visibility as ViewIcon,
  Assignment as AssignIcon,
  Send as SendIcon,
  Analytics as AnalyticsIcon,
  ManageAccounts as ManageIcon,
} from '@mui/icons-material';
import { departmentAPI, userAPI, taskAPI } from '../../services/api';
import { useAuth } from '../../context/AuthContext';

const DepartmentManagement = () => {
  const navigate = useNavigate();
  const { user } = useAuth();
  const [departments, setDepartments] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [selectedTab, setSelectedTab] = useState(0);
  
  // Dialog states
  const [assignManagerDialog, setAssignManagerDialog] = useState({ open: false, department: null });
  const [createDeptDialog, setCreateDeptDialog] = useState(false);
  const [availableUsers, setAvailableUsers] = useState([]);
  
  // Menu states
  const [menuAnchor, setMenuAnchor] = useState(null);
  const [selectedDepartment, setSelectedDepartment] = useState(null);

  // Form states
  const [newDepartment, setNewDepartment] = useState({
    name: '',
    description: '',
    type: 'operational',
    managerId: '',
  });

  useEffect(() => {
    fetchDepartments();
    fetchAvailableUsers();
  }, []);

  const fetchDepartments = async () => {
    try {
      setLoading(true);
      const response = await departmentAPI.getDepartments();
      setDepartments(response.data.departments || []);
    } catch (err) {
      setError('Failed to fetch departments');
      console.error('Error fetching departments:', err);
    } finally {
      setLoading(false);
    }
  };

  const fetchAvailableUsers = async () => {
    try {
      const response = await userAPI.getUsers({ 
        filters: { status: 'active' },
        limit: 100 
      });
      setAvailableUsers(response.data.users || []);
    } catch (err) {
      console.error('Error fetching users:', err);
    }
  };

  const handleCreateDepartment = async () => {
    try {
      await departmentAPI.createDepartment(newDepartment);
      setCreateDeptDialog(false);
      setNewDepartment({ name: '', description: '', type: 'operational', managerId: '' });
      fetchDepartments();
    } catch (err) {
      setError('Failed to create department');
      console.error('Error creating department:', err);
    }
  };

  const handleAssignManager = async (departmentId, managerId) => {
    try {
      await departmentAPI.assignUserToDepartment(departmentId, managerId);
      setAssignManagerDialog({ open: false, department: null });
      fetchDepartments();
    } catch (err) {
      setError('Failed to assign manager');
      console.error('Error assigning manager:', err);
    }
  };

  const handleMenuOpen = (event, department) => {
    setMenuAnchor(event.currentTarget);
    setSelectedDepartment(department);
  };

  const handleMenuClose = () => {
    setMenuAnchor(null);
    setSelectedDepartment(null);
  };

  const handleViewDepartment = () => {
    if (selectedDepartment) {
      navigate(`/departments/manage/${selectedDepartment.id}`);
    }
    handleMenuClose();
  };

  const handleEditDepartment = () => {
    if (selectedDepartment) {
      navigate(`/departments/edit/${selectedDepartment.id}`);
    }
    handleMenuClose();
  };

  const getStatusColor = (status) => {
    switch (status) {
      case 'active': return 'success';
      case 'inactive': return 'error';
      case 'archived': return 'default';
      default: return 'primary';
    }
  };

  const getDepartmentStats = (department) => {
    return {
      employees: department.memberCount || 0,
      tasks: department.taskCount || 0,
      completedTasks: department.completedTaskCount || 0,
      documents: department.documentCount || 0,
    };
  };

  const calculateProgress = (completed, total) => {
    if (total === 0) return 0;
    return Math.round((completed / total) * 100);
  };

  const DepartmentCard = ({ department }) => {
    const stats = getDepartmentStats(department);
    const progress = calculateProgress(stats.completedTasks, stats.tasks);

    return (
      <Card sx={{ height: '100%', display: 'flex', flexDirection: 'column' }}>
        <CardContent sx={{ flexGrow: 1 }}>
          <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', mb: 2 }}>
            <Box sx={{ flexGrow: 1 }}>
              <Typography variant="h6" gutterBottom>
                {department.name}
              </Typography>
              <Chip 
                label={department.status || 'active'} 
                color={getStatusColor(department.status)}
                size="small"
                sx={{ mb: 1 }}
              />
            </Box>
            <IconButton 
              size="small" 
              onClick={(e) => handleMenuOpen(e, department)}
            >
              <MoreIcon />
            </IconButton>
          </Box>

          <Typography 
            variant="body2" 
            color="text.secondary" 
            sx={{ mb: 2, height: 40, overflow: 'hidden' }}
          >
            {department.description || 'No description available'}
          </Typography>

          {/* Manager Info */}
          {department.manager ? (
            <Box sx={{ display: 'flex', alignItems: 'center', mb: 2 }}>
              <Avatar sx={{ width: 24, height: 24, mr: 1 }}>
                {department.manager.name?.[0] || 'M'}
              </Avatar>
              <Typography variant="body2">
                Manager: {department.manager.name || 'Unassigned'}
              </Typography>
            </Box>
          ) : (
            <Box sx={{ mb: 2 }}>
              <Typography variant="body2" color="text.secondary">
                No manager assigned
              </Typography>
            </Box>
          )}

          {/* Department Stats */}
          <Grid container spacing={2} sx={{ mb: 2 }}>
            <Grid item xs={6}>
              <Box sx={{ textAlign: 'center' }}>
                <Typography variant="h6" color="primary">
                  {stats.employees}
                </Typography>
                <Typography variant="caption" color="text.secondary">
                  Employees
                </Typography>
              </Box>
            </Grid>
            <Grid item xs={6}>
              <Box sx={{ textAlign: 'center' }}>
                <Typography variant="h6" color="primary">
                  {stats.tasks}
                </Typography>
                <Typography variant="caption" color="text.secondary">
                  Tasks
                </Typography>
              </Box>
            </Grid>
          </Grid>

          {/* Progress Bar */}
          <Box sx={{ mb: 1 }}>
            <Box sx={{ display: 'flex', justifyContent: 'space-between', mb: 1 }}>
              <Typography variant="body2">Progress</Typography>
              <Typography variant="body2">{progress}%</Typography>
            </Box>
            <LinearProgress 
              variant="determinate" 
              value={progress} 
              sx={{ height: 8, borderRadius: 4 }}
            />
          </Box>
        </CardContent>

        <CardActions>
          <Button 
            size="small" 
            onClick={() => navigate(`/departments/manage/${department.id}`)}
            startIcon={<ViewIcon />}
          >
            View Details
          </Button>
          <Button 
            size="small" 
            onClick={() => setAssignManagerDialog({ open: true, department })}
            startIcon={<PersonAddIcon />}
          >
            Assign Manager
          </Button>
        </CardActions>
      </Card>
    );
  };

  return (
    <Box sx={{ p: 3 }}>
      {/* Header */}
      <Box sx={{ mb: 4 }}>
        <Typography variant="h4" gutterBottom sx={{ fontWeight: 'bold' }}>
          Department Management
        </Typography>
        <Typography variant="body1" color="text.secondary">
          Manage departments, assign managers, and track progress
        </Typography>
      </Box>

      {/* Error Alert */}
      {error && (
        <Alert severity="error" sx={{ mb: 3 }} onClose={() => setError(null)}>
          {error}
        </Alert>
      )}

      {/* Tabs */}
      <Box sx={{ mb: 3 }}>
        <Tabs value={selectedTab} onChange={(e, newValue) => setSelectedTab(newValue)}>
          <Tab label="All Departments" />
          <Tab label="Active Departments" />
          <Tab label="Department Analytics" />
        </Tabs>
      </Box>

      {/* Loading */}
      {loading && <LinearProgress sx={{ mb: 3 }} />}

      {/* Department Grid */}
      {selectedTab === 0 && (
        <Grid container spacing={3}>
          {departments.map((department) => (
            <Grid item xs={12} sm={6} md={4} key={department.id}>
              <DepartmentCard department={department} />
            </Grid>
          ))}
        </Grid>
      )}

      {/* Active Departments Only */}
      {selectedTab === 1 && (
        <Grid container spacing={3}>
          {departments
            .filter(dept => dept.status === 'active')
            .map((department) => (
              <Grid item xs={12} sm={6} md={4} key={department.id}>
                <DepartmentCard department={department} />
              </Grid>
            ))}
        </Grid>
      )}

      {/* Analytics Tab */}
      {selectedTab === 2 && (
        <Grid container spacing={3}>
          <Grid item xs={12} md={6}>
            <Card>
              <CardContent>
                <Typography variant="h6" gutterBottom>
                  Department Overview
                </Typography>
                <Typography variant="body2">
                  Total Departments: {departments.length}
                </Typography>
                <Typography variant="body2">
                  Active Departments: {departments.filter(d => d.status === 'active').length}
                </Typography>
              </CardContent>
            </Card>
          </Grid>
        </Grid>
      )}

      {/* Floating Action Button */}
      <Fab
        color="primary"
        aria-label="add department"
        sx={{ position: 'fixed', bottom: 16, right: 16 }}
        onClick={() => setCreateDeptDialog(true)}
      >
        <AddIcon />
      </Fab>

      {/* Menu */}
      <Menu
        anchorEl={menuAnchor}
        open={Boolean(menuAnchor)}
        onClose={handleMenuClose}
      >
        <MenuItem onClick={handleViewDepartment}>
          <ViewIcon sx={{ mr: 1 }} /> View Details
        </MenuItem>
        <MenuItem onClick={handleEditDepartment}>
          <EditIcon sx={{ mr: 1 }} /> Edit Department
        </MenuItem>
        <MenuItem onClick={() => setAssignManagerDialog({ open: true, department: selectedDepartment })}>
          <PersonAddIcon sx={{ mr: 1 }} /> Assign Manager
        </MenuItem>
      </Menu>

      {/* Create Department Dialog */}
      <Dialog 
        open={createDeptDialog} 
        onClose={() => setCreateDeptDialog(false)}
        maxWidth="sm"
        fullWidth
      >
        <DialogTitle>Create New Department</DialogTitle>
        <DialogContent>
          <TextField
            fullWidth
            label="Department Name"
            value={newDepartment.name}
            onChange={(e) => setNewDepartment({ ...newDepartment, name: e.target.value })}
            margin="normal"
          />
          <TextField
            fullWidth
            label="Description"
            value={newDepartment.description}
            onChange={(e) => setNewDepartment({ ...newDepartment, description: e.target.value })}
            margin="normal"
            multiline
            rows={3}
          />
          <TextField
            select
            fullWidth
            label="Department Type"
            value={newDepartment.type}
            onChange={(e) => setNewDepartment({ ...newDepartment, type: e.target.value })}
            margin="normal"
          >
            <MenuItem value="operational">Operational</MenuItem>
            <MenuItem value="administrative">Administrative</MenuItem>
            <MenuItem value="technical">Technical</MenuItem>
            <MenuItem value="finance">Finance</MenuItem>
          </TextField>
        </DialogContent>
        <DialogActions>
          <Button onClick={() => setCreateDeptDialog(false)}>Cancel</Button>
          <Button onClick={handleCreateDepartment} variant="contained">
            Create Department
          </Button>
        </DialogActions>
      </Dialog>

      {/* Assign Manager Dialog */}
      <Dialog 
        open={assignManagerDialog.open} 
        onClose={() => setAssignManagerDialog({ open: false, department: null })}
        maxWidth="sm"
        fullWidth
      >
        <DialogTitle>
          Assign Manager to {assignManagerDialog.department?.name}
        </DialogTitle>
        <DialogContent>
          <List>
            {availableUsers.map((user) => (
              <ListItem 
                key={user.id}
                button
                onClick={() => handleAssignManager(assignManagerDialog.department?.id, user.id)}
              >
                <ListItemAvatar>
                  <Avatar>{user.firstName?.[0] || user.name?.[0] || 'U'}</Avatar>
                </ListItemAvatar>
                <ListItemText 
                  primary={`${user.firstName || ''} ${user.lastName || ''}`.trim() || user.name || user.email}
                  secondary={`${user.role} - ${user.email}`}
                />
              </ListItem>
            ))}
          </List>
        </DialogContent>
        <DialogActions>
          <Button onClick={() => setAssignManagerDialog({ open: false, department: null })}>
            Cancel
          </Button>
        </DialogActions>
      </Dialog>
    </Box>
  );
};

export default DepartmentManagement;