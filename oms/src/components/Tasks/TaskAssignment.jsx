import React, { useState, useEffect } from 'react';
import {
  Dialog,
  DialogTitle,
  DialogContent,
  DialogActions,
  Button,
  TextField,
  FormControl,
  InputLabel,
  Select,
  MenuItem,
  Grid,
  Box,
  Typography,
  Chip,
  Autocomplete,
  Alert,
  CircularProgress
} from '@mui/material';
import { useDispatch, useSelector } from 'react-redux';
import { createAndAssignTask, fetchTasks } from '../../store/slices/taskSlice';
import { fetchUsers } from '../../store/slices/userSlice';

const TASK_TEMPLATES = {
  'captain-office': [
    { name: 'Process Barangay Clearance', description: 'Handle resident barangay clearance application', priority: 'Medium', estimatedHours: 2 },
    { name: 'Review Business Permit', description: 'Review and approve business permit applications', priority: 'High', estimatedHours: 4 },
    { name: 'Prepare Meeting Minutes', description: 'Document barangay council meeting minutes', priority: 'Medium', estimatedHours: 3 },
    { name: 'Community Event Coordination', description: 'Coordinate barangay community events and activities', priority: 'Low', estimatedHours: 8 }
  ],
  'health-station': [
    { name: 'Patient Consultation', description: 'Conduct patient health consultation and assessment', priority: 'High', estimatedHours: 1 },
    { name: 'Vaccination Program', description: 'Administer vaccines and update records', priority: 'High', estimatedHours: 2 },
    { name: 'Medical Inventory Check', description: 'Check and update medical supplies inventory', priority: 'Medium', estimatedHours: 2 },
    { name: 'Health Seminar Preparation', description: 'Prepare materials for health education seminars', priority: 'Low', estimatedHours: 4 }
  ],
  'treasurer-office': [
    { name: 'Process Payment', description: 'Process barangay fee payments and issue receipts', priority: 'Medium', estimatedHours: 1 },
    { name: 'Budget Review', description: 'Review monthly budget expenditures and allocations', priority: 'High', estimatedHours: 3 },
    { name: 'Financial Report Preparation', description: 'Prepare monthly financial reports for submission', priority: 'High', estimatedHours: 4 },
    { name: 'Tax Collection', description: 'Collect barangay taxes and update records', priority: 'Medium', estimatedHours: 6 }
  ],
  'tanod-office': [
    { name: 'Patrol Report Filing', description: 'File daily patrol reports and incident logs', priority: 'Medium', estimatedHours: 1 },
    { name: 'Incident Investigation', description: 'Investigate reported incidents and file reports', priority: 'High', estimatedHours: 3 },
    { name: 'Equipment Maintenance', description: 'Check and maintain security equipment', priority: 'Low', estimatedHours: 2 },
    { name: 'Security Briefing', description: 'Conduct security briefings for barangay personnel', priority: 'Medium', estimatedHours: 2 }
  ]
};

const TaskAssignment = ({ open, onClose, departmentId, currentUser }) => {
  const dispatch = useDispatch();
  const { users } = useSelector(state => state.users);
  const { isLoading } = useSelector(state => state.tasks);

  const [formData, setFormData] = useState({
    title: '',
    description: '',
    priority: 'Medium',
    dueDate: '',
    assignedTo: '',
    taskType: '',
    estimatedHours: ''
  });

  const [errors, setErrors] = useState({});

  // Get department staff (users in the same department)
  const departmentStaff = users.filter(user =>
    user.departmentId === departmentId &&
    user.role !== 'super_admin' &&
    user.role !== 'admin' &&
    user.isActive
  );

  // Get task templates for current department
  const taskTemplates = TASK_TEMPLATES[departmentId] || [];

  useEffect(() => {
    if (open) {
      dispatch(fetchUsers());
    }
  }, [open, dispatch]);

  const handleTemplateSelect = (template) => {
    setFormData(prev => ({
      ...prev,
      title: template.name,
      description: template.description,
      priority: template.priority,
      estimatedHours: template.estimatedHours.toString()
    }));
  };

  const handleInputChange = (field, value) => {
    setFormData(prev => ({
      ...prev,
      [field]: value
    }));
    // Clear error when user starts typing
    if (errors[field]) {
      setErrors(prev => ({
        ...prev,
        [field]: ''
      }));
    }
  };

  const validateForm = () => {
    const newErrors = {};

    if (!formData.title.trim()) newErrors.title = 'Task title is required';
    if (!formData.description.trim()) newErrors.description = 'Task description is required';
    if (!formData.assignedTo) newErrors.assignedTo = 'Please assign the task to a staff member';
    if (!formData.dueDate) newErrors.dueDate = 'Due date is required';
    if (!formData.priority) newErrors.priority = 'Priority is required';

    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  const handleSubmit = async () => {
    if (!validateForm()) return;

    try {
      await dispatch(createAndAssignTask({
        taskData: {
          title: formData.title,
          description: formData.description,
          priority: formData.priority,
          dueDate: formData.dueDate,
          departmentId: departmentId,
          createdBy: currentUser.uid,
          status: 'Assigned'
        },
        assignedTo: formData.assignedTo
      })).unwrap();

      // Refresh tasks list
      dispatch(fetchTasks({ departmentId }));

      // Reset form and close dialog
      setFormData({
        title: '',
        description: '',
        priority: 'Medium',
        dueDate: '',
        assignedTo: '',
        taskType: '',
        estimatedHours: ''
      });
      onClose();
    } catch (error) {
      console.error('Failed to create task:', error);
    }
  };

  const handleClose = () => {
    setFormData({
      title: '',
      description: '',
      priority: 'Medium',
      dueDate: '',
      assignedTo: '',
      taskType: '',
      estimatedHours: ''
    });
    setErrors({});
    onClose();
  };

  return (
    <Dialog open={open} onClose={handleClose} maxWidth="md" fullWidth>
      <DialogTitle>
        <Typography variant="h5" component="div">
          Assign New Task
        </Typography>
        <Typography variant="body2" color="text.secondary">
          Create and assign a task to department staff
        </Typography>
      </DialogTitle>

      <DialogContent>
        <Grid container spacing={3} sx={{ mt: 1 }}>
          {/* Task Templates */}
          {taskTemplates.length > 0 && (
            <Grid item xs={12}>
              <Typography variant="subtitle2" gutterBottom>
                Quick Templates
              </Typography>
              <Box sx={{ display: 'flex', gap: 1, flexWrap: 'wrap', mb: 2 }}>
                {taskTemplates.map((template, index) => (
                  <Chip
                    key={index}
                    label={template.name}
                    onClick={() => handleTemplateSelect(template)}
                    variant="outlined"
                    sx={{ cursor: 'pointer' }}
                  />
                ))}
              </Box>
            </Grid>
          )}

          {/* Task Title */}
          <Grid item xs={12}>
            <TextField
              fullWidth
              label="Task Title"
              value={formData.title}
              onChange={(e) => handleInputChange('title', e.target.value)}
              error={!!errors.title}
              helperText={errors.title}
              required
            />
          </Grid>

          {/* Task Description */}
          <Grid item xs={12}>
            <TextField
              fullWidth
              multiline
              rows={3}
              label="Task Description"
              value={formData.description}
              onChange={(e) => handleInputChange('description', e.target.value)}
              error={!!errors.description}
              helperText={errors.description}
              required
            />
          </Grid>

          {/* Priority and Due Date */}
          <Grid item xs={12} md={6}>
            <FormControl fullWidth required error={!!errors.priority}>
              <InputLabel>Priority</InputLabel>
              <Select
                value={formData.priority}
                onChange={(e) => handleInputChange('priority', e.target.value)}
                label="Priority"
              >
                <MenuItem value="Low">Low</MenuItem>
                <MenuItem value="Medium">Medium</MenuItem>
                <MenuItem value="High">High</MenuItem>
                <MenuItem value="Urgent">Urgent</MenuItem>
              </Select>
            </FormControl>
          </Grid>

          <Grid item xs={12} md={6}>
            <TextField
              fullWidth
              type="date"
              label="Due Date"
              value={formData.dueDate}
              onChange={(e) => handleInputChange('dueDate', e.target.value)}
              error={!!errors.dueDate}
              helperText={errors.dueDate}
              required
              InputLabelProps={{ shrink: true }}
            />
          </Grid>

          {/* Assign To */}
          <Grid item xs={12}>
            <Autocomplete
              options={departmentStaff}
              getOptionLabel={(user) => `${user.firstName} ${user.lastName} (${user.role})`}
              value={departmentStaff.find(user => user.uid === formData.assignedTo) || null}
              onChange={(event, user) => handleInputChange('assignedTo', user?.uid || '')}
              renderInput={(params) => (
                <TextField
                  {...params}
                  label="Assign To"
                  error={!!errors.assignedTo}
                  helperText={errors.assignedTo}
                  required
                />
              )}
            />
          </Grid>

          {/* Estimated Hours */}
          <Grid item xs={12} md={6}>
            <TextField
              fullWidth
              type="number"
              label="Estimated Hours"
              value={formData.estimatedHours}
              onChange={(e) => handleInputChange('estimatedHours', e.target.value)}
              InputProps={{ inputProps: { min: 0.5, step: 0.5 } }}
            />
          </Grid>
        </Grid>
      </DialogContent>

      <DialogActions>
        <Button onClick={handleClose}>Cancel</Button>
        <Button
          onClick={handleSubmit}
          variant="contained"
          disabled={isLoading}
          startIcon={isLoading ? <CircularProgress size={16} /> : null}
        >
          {isLoading ? 'Creating...' : 'Create & Assign Task'}
        </Button>
      </DialogActions>
    </Dialog>
  );
};

export default TaskAssignment;