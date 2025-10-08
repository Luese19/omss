import React, { useState, useEffect, useCallback } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import {
  Box,
  Typography,
  Grid,
  Card,
  CardContent,
  Button,
  Avatar,
  List,
  ListItem,
  ListItemAvatar,
  ListItemText,
  ListItemSecondaryAction,
  IconButton,
  Chip,
  Dialog,
  DialogTitle,
  DialogContent,
  DialogActions,
  TextField,
  MenuItem,
  Tabs,
  Tab,
  Table,
  TableBody,
  TableCell,
  TableContainer,
  TableHead,
  TableRow,
  Paper,
  LinearProgress,
  Alert,
  Fab,
  Menu,
  FormControl,
  InputLabel,
  Select,
  Tooltip,
  Badge,
  Divider,
} from '@mui/material';
import {
  ArrowBack as BackIcon,
  Add as AddIcon,
  Assignment as TaskIcon,
  Description as DocumentIcon,
  People as PeopleIcon,
  TrendingUp as ProgressIcon,
  MoreVert as MoreIcon,
  Edit as EditIcon,
  Delete as DeleteIcon,
  Send as SendIcon,
  AssignmentInd as AssignIcon,
  CloudUpload as UploadIcon,
  Visibility as ViewIcon,
  CheckCircle as CompletedIcon,
  Schedule as PendingIcon,
  PlayArrow as InProgressIcon,
} from '@mui/icons-material';
import { departmentAPI, userAPI, taskAPI, documentAPI } from '../../services/api';
import { useAuth } from '../../context/AuthContext';
import { format } from 'date-fns';

const DepartmentDetail = () => {
  const { id: departmentId } = useParams();
  const navigate = useNavigate();
  const { user } = useAuth();
  
  const [department, setDepartment] = useState(null);
  const [employees, setEmployees] = useState([]);
  const [tasks, setTasks] = useState([]);
  const [documents, setDocuments] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [selectedTab, setSelectedTab] = useState(0);

  // Dialog states
  const [shareDocumentDialog, setShareDocumentDialog] = useState(false);
  const [createTaskDialog, setCreateTaskDialog] = useState(false);

  // Form states
  const [newTask, setNewTask] = useState({
    title: '',
    description: '',
    assignedTo: '',
    priority: 'medium',
    dueDate: '',
  });

  const [documentToShare, setDocumentToShare] = useState({
    title: '',
    description: '',
    file: null,
  });

  const fetchDepartmentDetails = useCallback(async () => {
    try {
      setLoading(true);
      const [deptResponse, employeesResponse, tasksResponse, documentsResponse] = await Promise.all([
        departmentAPI.getDepartmentById(departmentId),
        userAPI.getUsers({ filters: { departmentId } }),
        taskAPI.getTasks({ filters: { departmentId } }),
        documentAPI.getDocuments({ filters: { departmentId } })
      ]);

      setDepartment(deptResponse.data);
      setEmployees(employeesResponse.data.users || []);
      setTasks(tasksResponse.data.tasks || []);
      setDocuments(documentsResponse.data.documents || []);
    } catch (err) {
      setError('Failed to fetch department details');
      console.error('Error fetching department details:', err);
    } finally {
      setLoading(false);
    }
  }, [departmentId]);

  useEffect(() => {
    if (departmentId) {
      fetchDepartmentDetails();
    }
  }, [departmentId, fetchDepartmentDetails]);

  const handleCreateTask = async () => {
    try {
      await taskAPI.createTask({
        ...newTask,
        departmentId,
        createdBy: user.uid,
      });
      setCreateTaskDialog(false);
      setNewTask({ title: '', description: '', assignedTo: '', priority: 'medium', dueDate: '' });
      fetchDepartmentDetails();
    } catch (err) {
      setError('Failed to create task');
      console.error('Error creating task:', err);
    }
  };

  const handleShareDocument = async () => {
    try {
      const formData = new FormData();
      formData.append('title', documentToShare.title);
      formData.append('description', documentToShare.description);
      formData.append('departmentId', departmentId);
      formData.append('file', documentToShare.file);

      await documentAPI.uploadDocument(formData);
      setShareDocumentDialog(false);
      setDocumentToShare({ title: '', description: '', file: null });
      fetchDepartmentDetails();
    } catch (err) {
      setError('Failed to share document');
      console.error('Error sharing document:', err);
    }
  };

  const getStatusColor = (status) => {
    switch (status) {
      case 'completed': return 'success';
      case 'in_progress': return 'primary';
      case 'pending': return 'warning';
      default: return 'default';
    }
  };

  const getStatusIcon = (status) => {
    switch (status) {
      case 'completed': return <CompletedIcon />;
      case 'in_progress': return <InProgressIcon />;
      case 'pending': return <PendingIcon />;
      default: return <PendingIcon />;
    }
  };

  const getPriorityColor = (priority) => {
    switch (priority) {
      case 'high': return 'error';
      case 'medium': return 'warning';
      case 'low': return 'success';
      default: return 'default';
    }
  };

  const calculateProgress = () => {
    if (tasks.length === 0) return 0;
    const completedTasks = tasks.filter(task => task.status === 'completed').length;
    return Math.round((completedTasks / tasks.length) * 100);
  };

  const DepartmentOverview = () => (
    <Grid container spacing={3}>
      {/* Department Info */}
      <Grid item xs={12} md={8}>
        <Card>
          <CardContent>
            <Typography variant="h6" gutterBottom>
              Department Information
            </Typography>
            <Typography variant="body1" paragraph>
              <strong>Name:</strong> {department?.name}
            </Typography>
            <Typography variant="body1" paragraph>
              <strong>Description:</strong> {department?.description || 'No description available'}
            </Typography>
            <Typography variant="body1" paragraph>
              <strong>Type:</strong> {department?.type}
            </Typography>
            <Typography variant="body1" paragraph>
              <strong>Status:</strong> 
              <Chip 
                label={department?.status || 'active'} 
                color={getStatusColor(department?.status)}
                size="small"
                sx={{ ml: 1 }}
              />
            </Typography>
            {department?.manager && (
              <Box sx={{ display: 'flex', alignItems: 'center', mt: 2 }}>
                <Avatar sx={{ mr: 2 }}>
                  {department.manager.name?.[0] || 'M'}
                </Avatar>
                <Box>
                  <Typography variant="body1">
                    <strong>Manager:</strong> {department.manager.name}
                  </Typography>
                  <Typography variant="body2" color="text.secondary">
                    {department.manager.email}
                  </Typography>
                </Box>
              </Box>
            )}
          </CardContent>
        </Card>
      </Grid>

      {/* Statistics */}
      <Grid item xs={12} md={4}>
        <Grid container spacing={2}>
          <Grid item xs={12}>
            <Card>
              <CardContent sx={{ textAlign: 'center' }}>
                <PeopleIcon color="primary" sx={{ fontSize: 40, mb: 1 }} />
                <Typography variant="h4" color="primary">
                  {employees.length}
                </Typography>
                <Typography variant="body2" color="text.secondary">
                  Employees
                </Typography>
              </CardContent>
            </Card>
          </Grid>
          <Grid item xs={12}>
            <Card>
              <CardContent sx={{ textAlign: 'center' }}>
                <TaskIcon color="secondary" sx={{ fontSize: 40, mb: 1 }} />
                <Typography variant="h4" color="secondary">
                  {tasks.length}
                </Typography>
                <Typography variant="body2" color="text.secondary">
                  Total Tasks
                </Typography>
              </CardContent>
            </Card>
          </Grid>
          <Grid item xs={12}>
            <Card>
              <CardContent>
                <Box sx={{ display: 'flex', alignItems: 'center', mb: 1 }}>
                  <ProgressIcon sx={{ mr: 1 }} />
                  <Typography variant="h6">Progress</Typography>
                </Box>
                <Box sx={{ display: 'flex', alignItems: 'center', mb: 1 }}>
                  <Box sx={{ width: '100%', mr: 1 }}>
                    <LinearProgress 
                      variant="determinate" 
                      value={calculateProgress()} 
                      sx={{ height: 8, borderRadius: 4 }}
                    />
                  </Box>
                  <Typography variant="body2">{calculateProgress()}%</Typography>
                </Box>
                <Typography variant="body2" color="text.secondary">
                  {tasks.filter(task => task.status === 'completed').length} of {tasks.length} tasks completed
                </Typography>
              </CardContent>
            </Card>
          </Grid>
        </Grid>
      </Grid>
    </Grid>
  );

  const EmployeesList = () => (
    <Card>
      <CardContent>
        <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', mb: 2 }}>
          <Typography variant="h6">
            Department Employees ({employees.length})
          </Typography>
          <Button 
            startIcon={<AddIcon />} 
            variant="outlined"
            onClick={() => navigate(`/users/new?departmentId=${departmentId}`)}
          >
            Add Employee
          </Button>
        </Box>
        <List>
          {employees.map((employee) => (
            <ListItem key={employee.id} divider>
              <ListItemAvatar>
                <Avatar>
                  {employee.firstName?.[0] || employee.name?.[0] || 'E'}
                </Avatar>
              </ListItemAvatar>
              <ListItemText
                primary={`${employee.firstName || ''} ${employee.lastName || ''}`.trim() || employee.name || employee.email}
                secondary={
                  <Box>
                    <Typography variant="body2">
                      {employee.role} • {employee.email}
                    </Typography>
                    <Chip 
                      label={employee.status} 
                      size="small" 
                      color={getStatusColor(employee.status)}
                      sx={{ mt: 0.5 }}
                    />
                  </Box>
                }
              />
              <ListItemSecondaryAction>
                <IconButton onClick={() => navigate(`/users/${employee.id}`)}>
                  <ViewIcon />
                </IconButton>
              </ListItemSecondaryAction>
            </ListItem>
          ))}
        </List>
      </CardContent>
    </Card>
  );

  const TasksList = () => (
    <Card>
      <CardContent>
        <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', mb: 2 }}>
          <Typography variant="h6">
            Department Tasks ({tasks.length})
          </Typography>
          <Button 
            startIcon={<AddIcon />} 
            variant="outlined"
            onClick={() => setCreateTaskDialog(true)}
          >
            Create Task
          </Button>
        </Box>
        <TableContainer>
          <Table>
            <TableHead>
              <TableRow>
                <TableCell>Task</TableCell>
                <TableCell>Assigned To</TableCell>
                <TableCell>Status</TableCell>
                <TableCell>Priority</TableCell>
                <TableCell>Due Date</TableCell>
                <TableCell>Actions</TableCell>
              </TableRow>
            </TableHead>
            <TableBody>
              {tasks.map((task) => (
                <TableRow key={task.id}>
                  <TableCell>
                    <Typography variant="subtitle2">
                      {task.title}
                    </Typography>
                    <Typography variant="body2" color="text.secondary">
                      {task.description}
                    </Typography>
                  </TableCell>
                  <TableCell>
                    <Box sx={{ display: 'flex', alignItems: 'center' }}>
                      <Avatar sx={{ width: 24, height: 24, mr: 1 }}>
                        {task.assignedTo?.name?.[0] || 'U'}
                      </Avatar>
                      {task.assignedTo?.name || 'Unassigned'}
                    </Box>
                  </TableCell>
                  <TableCell>
                    <Chip
                      icon={getStatusIcon(task.status)}
                      label={task.status}
                      color={getStatusColor(task.status)}
                      size="small"
                    />
                  </TableCell>
                  <TableCell>
                    <Chip
                      label={task.priority}
                      color={getPriorityColor(task.priority)}
                      size="small"
                    />
                  </TableCell>
                  <TableCell>
                    {task.dueDate ? format(new Date(task.dueDate), 'MMM dd, yyyy') : 'No due date'}
                  </TableCell>
                  <TableCell>
                    <IconButton size="small" onClick={() => navigate(`/tasks/${task.id}`)}>
                      <ViewIcon />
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

  const DocumentsList = () => (
    <Card>
      <CardContent>
        <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', mb: 2 }}>
          <Typography variant="h6">
            Department Documents ({documents.length})
          </Typography>
          <Button 
            startIcon={<UploadIcon />} 
            variant="outlined"
            onClick={() => setShareDocumentDialog(true)}
          >
            Share Document
          </Button>
        </Box>
        <List>
          {documents.map((document) => (
            <ListItem key={document.id} divider>
              <ListItemAvatar>
                <Avatar sx={{ bgcolor: 'primary.main' }}>
                  <DocumentIcon />
                </Avatar>
              </ListItemAvatar>
              <ListItemText
                primary={document.title}
                secondary={
                  <Box>
                    <Typography variant="body2">
                      {document.description}
                    </Typography>
                    <Typography variant="caption" color="text.secondary">
                      Uploaded by {document.uploadedBy?.name} • 
                      {document.uploadedAt ? format(new Date(document.uploadedAt), 'MMM dd, yyyy') : 'Unknown date'}
                    </Typography>
                  </Box>
                }
              />
              <ListItemSecondaryAction>
                <IconButton onClick={() => navigate(`/documents/${document.id}`)}>
                  <ViewIcon />
                </IconButton>
              </ListItemSecondaryAction>
            </ListItem>
          ))}
        </List>
      </CardContent>
    </Card>
  );

  if (loading) {
    return (
      <Box sx={{ p: 3 }}>
        <LinearProgress />
        <Typography>Loading department details...</Typography>
      </Box>
    );
  }

  if (error || !department) {
    return (
      <Box sx={{ p: 3 }}>
        <Alert severity="error">
          {error || 'Department not found'}
        </Alert>
      </Box>
    );
  }

  return (
    <Box sx={{ p: 3 }}>
      {/* Header */}
      <Box sx={{ mb: 3 }}>
        <Box sx={{ display: 'flex', alignItems: 'center', mb: 2 }}>
          <IconButton onClick={() => navigate('/departments/manage')} sx={{ mr: 1 }}>
            <BackIcon />
          </IconButton>
          <Typography variant="h4" sx={{ fontWeight: 'bold' }}>
            {department.name}
          </Typography>
        </Box>
        <Typography variant="body1" color="text.secondary">
          Department management and progress tracking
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
          <Tab label="Overview" />
          <Tab label={`Employees (${employees.length})`} />
          <Tab label={`Tasks (${tasks.length})`} />
          <Tab label={`Documents (${documents.length})`} />
        </Tabs>
      </Box>

      {/* Tab Content */}
      {selectedTab === 0 && <DepartmentOverview />}
      {selectedTab === 1 && <EmployeesList />}
      {selectedTab === 2 && <TasksList />}
      {selectedTab === 3 && <DocumentsList />}

      {/* Create Task Dialog */}
      <Dialog 
        open={createTaskDialog} 
        onClose={() => setCreateTaskDialog(false)}
        maxWidth="sm"
        fullWidth
      >
        <DialogTitle>Create New Task</DialogTitle>
        <DialogContent>
          <TextField
            fullWidth
            label="Task Title"
            value={newTask.title}
            onChange={(e) => setNewTask({ ...newTask, title: e.target.value })}
            margin="normal"
          />
          <TextField
            fullWidth
            label="Description"
            value={newTask.description}
            onChange={(e) => setNewTask({ ...newTask, description: e.target.value })}
            margin="normal"
            multiline
            rows={3}
          />
          <FormControl fullWidth margin="normal">
            <InputLabel>Assign To</InputLabel>
            <Select
              value={newTask.assignedTo}
              onChange={(e) => setNewTask({ ...newTask, assignedTo: e.target.value })}
              label="Assign To"
            >
              {employees.map((employee) => (
                <MenuItem key={employee.id} value={employee.id}>
                  {employee.firstName} {employee.lastName} ({employee.role})
                </MenuItem>
              ))}
            </Select>
          </FormControl>
          <FormControl fullWidth margin="normal">
            <InputLabel>Priority</InputLabel>
            <Select
              value={newTask.priority}
              onChange={(e) => setNewTask({ ...newTask, priority: e.target.value })}
              label="Priority"
            >
              <MenuItem value="low">Low</MenuItem>
              <MenuItem value="medium">Medium</MenuItem>
              <MenuItem value="high">High</MenuItem>
            </Select>
          </FormControl>
          <TextField
            fullWidth
            label="Due Date"
            type="date"
            value={newTask.dueDate}
            onChange={(e) => setNewTask({ ...newTask, dueDate: e.target.value })}
            margin="normal"
            InputLabelProps={{ shrink: true }}
          />
        </DialogContent>
        <DialogActions>
          <Button onClick={() => setCreateTaskDialog(false)}>Cancel</Button>
          <Button onClick={handleCreateTask} variant="contained">
            Create Task
          </Button>
        </DialogActions>
      </Dialog>

      {/* Share Document Dialog */}
      <Dialog 
        open={shareDocumentDialog} 
        onClose={() => setShareDocumentDialog(false)}
        maxWidth="sm"
        fullWidth
      >
        <DialogTitle>Share Document with Department</DialogTitle>
        <DialogContent>
          <TextField
            fullWidth
            label="Document Title"
            value={documentToShare.title}
            onChange={(e) => setDocumentToShare({ ...documentToShare, title: e.target.value })}
            margin="normal"
          />
          <TextField
            fullWidth
            label="Description"
            value={documentToShare.description}
            onChange={(e) => setDocumentToShare({ ...documentToShare, description: e.target.value })}
            margin="normal"
            multiline
            rows={3}
          />
          <Button
            variant="outlined"
            component="label"
            fullWidth
            sx={{ mt: 2 }}
          >
            Choose File
            <input
              type="file"
              hidden
              onChange={(e) => setDocumentToShare({ ...documentToShare, file: e.target.files[0] })}
            />
          </Button>
          {documentToShare.file && (
            <Typography variant="body2" sx={{ mt: 1 }}>
              Selected: {documentToShare.file.name}
            </Typography>
          )}
        </DialogContent>
        <DialogActions>
          <Button onClick={() => setShareDocumentDialog(false)}>Cancel</Button>
          <Button onClick={handleShareDocument} variant="contained">
            Share Document
          </Button>
        </DialogActions>
      </Dialog>
    </Box>
  );
};

export default DepartmentDetail;