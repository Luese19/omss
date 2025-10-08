import React, { useState, useEffect } from 'react';
import { useDispatch, useSelector } from 'react-redux';
import { useNavigate, useParams, useLocation } from 'react-router-dom';
import {
  Box,
  Typography,
  Button,
  TextField,
  InputAdornment,
  Chip,
  Avatar,
  Menu,
  MenuItem,
  IconButton,
  Dialog,
  DialogTitle,
  DialogContent,
  DialogActions,
  Alert,
  Snackbar,
  FormControl,
  InputLabel,
  Select,
  Grid,
  Card,
  CardContent,
  Table,
  TableBody,
  TableCell,
  TableContainer,
  TableHead,
  TableRow,
  TablePagination,
  Paper,
  Skeleton,
  Tooltip,
  List,
  ListItem,
  ListItemAvatar,
  ListItemText,
  ListItemSecondaryAction,
} from '@mui/material';
import {
  Add as AddIcon,
  Search as SearchIcon,
  FilterList as FilterIcon,
  MoreVert as MoreIcon,
  Edit as EditIcon,
  Delete as DeleteIcon,
  Business as DepartmentIcon,
  Person as PersonIcon,
  Group as GroupIcon,
  Archive as ArchiveIcon,
} from '@mui/icons-material';

// Redux actions and selectors
import {
  fetchDepartments,
  createDepartment,
  updateDepartment,
  deleteDepartment,
  assignUserToDepartment,
  removeUserFromDepartment,
  updateDepartmentStatus,
  clearError,
  setFilters,
  setSorting
} from '../../store/slices/departmentSlice';
import {
  selectDepartments,
  selectIsLoading,
  selectError,
  selectTotalCount,
  selectCurrentPage,
  selectFilters,
  selectSortBy,
  selectSortOrder
} from '../../store/slices/departmentSlice';

// Hooks and context
import { useAuth } from '../../context/AuthContext';

// Utils
import { format } from 'date-fns';

// Constants
import { DEPARTMENT_STATUS, DEPARTMENT_TYPES } from '../../types';

const Departments = () => {
  const dispatch = useDispatch();
  const { hasPermission } = useAuth();
  const navigate = useNavigate();
  const params = useParams();
  const location = useLocation();

  // Redux state
  const departments = useSelector(selectDepartments);
  const isLoading = useSelector(selectIsLoading);
  const error = useSelector(selectError);
  const totalCount = useSelector(selectTotalCount);
  const currentPage = useSelector(selectCurrentPage);
  const filters = useSelector(selectFilters);
  const sortBy = useSelector(selectSortBy);
  const sortOrder = useSelector(selectSortOrder);

  // Local state
  const [searchQuery, setSearchQuery] = useState('');
  const [showFilters, setShowFilters] = useState(false);
  const [departmentDialog, setDepartmentDialog] = useState({ open: false, department: null, mode: 'create' });
  const [deleteDialog, setDeleteDialog] = useState({ open: false, department: null });
  const [statusMenu, setStatusMenu] = useState({ anchorEl: null, department: null });
  const [assignDialog, setAssignDialog] = useState({ open: false, department: null });
  const [snackbar, setSnackbar] = useState({ open: false, message: '', severity: 'success' });

  // Filter state
  const [localFilters, setLocalFilters] = useState({
    status: '',
    type: '',
  });

  // Handle URL parameters to auto-open dialogs
  useEffect(() => {
    const path = location.pathname;
    const departmentId = params.id;

    if (path === '/departments/new') {
      // Open create department dialog
      setDepartmentDialog({ open: true, department: null, mode: 'create' });
    } else if (path.match(/^\/departments\/[^/]+$/) && departmentId && departmentId !== 'new') {
      // View department detail - find department from loaded departments
      const department = departments.find(d => d.id === departmentId);
      if (department) {
        setDepartmentDialog({ open: true, department, mode: 'view' });
      } else {
        // Department not found in current list, try to load it
        loadDepartments();
      }
    }
  }, [location.pathname, params.id, departments]);

  // Load departments on component mount and when filters change
  useEffect(() => {
    loadDepartments();
  }, [currentPage, sortBy, sortOrder, filters]);

  // Debounced search
  useEffect(() => {
    const timer = setTimeout(() => {
      if (searchQuery !== filters.search) {
        dispatch(setFilters({ ...filters, search: searchQuery }));
      }
    }, 500);

    return () => clearTimeout(timer);
  }, [searchQuery, filters, dispatch]);

  const loadDepartments = () => {
    dispatch(fetchDepartments({
      page: currentPage,
      limit: 10,
      filters,
      sortBy,
      sortOrder
    }));
  };

  const handleSearchChange = (event) => {
    setSearchQuery(event.target.value);
  };

  const handleFilterChange = (filterType, value) => {
    const newFilters = { ...localFilters, [filterType]: value };
    setLocalFilters(newFilters);
  };

  const applyFilters = () => {
    dispatch(setFilters(localFilters));
    setShowFilters(false);
  };

  const clearFilters = () => {
    setLocalFilters({ status: '', type: '' });
    dispatch(setFilters({}));
    setShowFilters(false);
  };

  const handleSort = (field) => {
    const newSortOrder = sortBy === field && sortOrder === 'asc' ? 'desc' : 'asc';
    dispatch(setSorting({ sortBy: field, sortOrder: newSortOrder }));
  };

  const handlePageChange = (event, newPage) => {
    dispatch(fetchDepartments({
      page: newPage + 1,
      limit: 10,
      filters,
      sortBy,
      sortOrder
    }));
  };

  const handleCreateDepartment = () => {
    setDepartmentDialog({ open: true, department: null, mode: 'create' });
  };

  const handleEditDepartment = (department) => {
    setDepartmentDialog({ open: true, department, mode: 'edit' });
  };

  const handleDeleteDepartment = (department) => {
    setDeleteDialog({ open: true, department });
  };

  const handleStatusMenuOpen = (event, department) => {
    setStatusMenu({ anchorEl: event.currentTarget, department });
  };

  const handleStatusMenuClose = () => {
    setStatusMenu({ anchorEl: null, department: null });
  };

  const handleStatusChange = async (status) => {
    try {
      await dispatch(updateDepartmentStatus({
        departmentId: statusMenu.department.id,
        status
      })).unwrap();

      setSnackbar({
        open: true,
        message: `Department status updated to ${status}`,
        severity: 'success'
      });
    } catch (error) {
      setSnackbar({
        open: true,
        message: 'Failed to update department status',
        severity: 'error'
      });
    }
    handleStatusMenuClose();
  };

  const handleAssignUsers = (department) => {
    setAssignDialog({ open: true, department });
  };

  const handleDepartmentSubmit = async (departmentData) => {
    try {
      if (departmentDialog.mode === 'create') {
        await dispatch(createDepartment(departmentData)).unwrap();
        setSnackbar({
          open: true,
          message: 'Department created successfully',
          severity: 'success'
        });
      } else {
        await dispatch(updateDepartment({
          departmentId: departmentDialog.department.id,
          departmentData
        })).unwrap();
        setSnackbar({
          open: true,
          message: 'Department updated successfully',
          severity: 'success'
        });
      }
      setDepartmentDialog({ open: false, department: null, mode: 'create' });
      navigate('/departments');
      loadDepartments();
    } catch (error) {
      setSnackbar({
        open: true,
        message: error || 'Failed to save department',
        severity: 'error'
      });
    }
  };

  const handleDeleteConfirm = async () => {
    try {
      await dispatch(deleteDepartment(deleteDialog.department.id)).unwrap();
      setSnackbar({
        open: true,
        message: 'Department deleted successfully',
        severity: 'success'
      });
      setDeleteDialog({ open: false, department: null });
      loadDepartments();
    } catch (error) {
      setSnackbar({
        open: true,
        message: 'Failed to delete department',
        severity: 'error'
      });
    }
  };

  const handleAssignUsersSubmit = async (userIds) => {
    try {
      for (const userId of userIds) {
        await dispatch(assignUserToDepartment({
          departmentId: assignDialog.department.id,
          userId
        })).unwrap();
      }

      setSnackbar({
        open: true,
        message: 'Users assigned to department successfully',
        severity: 'success'
      });
      setAssignDialog({ open: false, department: null });
      loadDepartments();
    } catch (error) {
      setSnackbar({
        open: true,
        message: 'Failed to assign users to department',
        severity: 'error'
      });
    }
  };

  const getStatusColor = (status) => {
    switch (status) {
      case DEPARTMENT_STATUS.ACTIVE:
        return 'success';
      case DEPARTMENT_STATUS.INACTIVE:
        return 'default';
      case DEPARTMENT_STATUS.ARCHIVED:
        return 'error';
      default:
        return 'default';
    }
  };

  return (
    <Box>
      {/* Header */}
      <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', mb: 3 }}>
        <Typography variant="h4" gutterBottom>
          Department Management
        </Typography>
        {hasPermission('department:create') && (
          <Button
            variant="contained"
            startIcon={<AddIcon />}
            onClick={handleCreateDepartment}
          >
            Create Department
          </Button>
        )}
      </Box>

      {/* Error Alert */}
      {error && (
        <Alert severity="error" sx={{ mb: 3 }} onClose={() => dispatch(clearError())}>
          {error}
        </Alert>
      )}

      {/* Search and Filters */}
      <Card sx={{ mb: 3 }}>
        <CardContent>
          <Box sx={{ display: 'flex', gap: 2, mb: 2 }}>
            <TextField
              fullWidth
              placeholder="Search departments by name or description..."
              value={searchQuery}
              onChange={handleSearchChange}
              InputProps={{
                startAdornment: (
                  <InputAdornment position="start">
                    <SearchIcon />
                  </InputAdornment>
                ),
              }}
            />
            <Button
              variant={showFilters ? 'contained' : 'outlined'}
              startIcon={<FilterIcon />}
              onClick={() => setShowFilters(!showFilters)}
            >
              Filters
            </Button>
          </Box>

          {/* Filter Panel */}
          {showFilters && (
            <Box sx={{ display: 'flex', gap: 2, mb: 2, p: 2, bgcolor: 'grey.50', borderRadius: 1 }}>
              <FormControl sx={{ minWidth: 150 }}>
                <InputLabel>Status</InputLabel>
                <Select
                  value={localFilters.status}
                  label="Status"
                  onChange={(e) => handleFilterChange('status', e.target.value)}
                >
                  <MenuItem value="">All Status</MenuItem>
                  {Object.values(DEPARTMENT_STATUS).map(status => (
                    <MenuItem key={status} value={status}>{status}</MenuItem>
                  ))}
                </Select>
              </FormControl>

              <FormControl sx={{ minWidth: 150 }}>
                <InputLabel>Type</InputLabel>
                <Select
                  value={localFilters.type}
                  label="Type"
                  onChange={(e) => handleFilterChange('type', e.target.value)}
                >
                  <MenuItem value="">All Types</MenuItem>
                  {Object.values(DEPARTMENT_TYPES).map(type => (
                    <MenuItem key={type} value={type}>{type}</MenuItem>
                  ))}
                </Select>
              </FormControl>

              <Box sx={{ display: 'flex', gap: 1 }}>
                <Button variant="contained" onClick={applyFilters}>
                  Apply
                </Button>
                <Button variant="outlined" onClick={clearFilters}>
                  Clear
                </Button>
              </Box>
            </Box>
          )}
        </CardContent>
      </Card>

      {/* Departments Table */}
      <TableContainer component={Paper}>
        <Table>
          <TableHead>
            <TableRow>
              <TableCell>Department</TableCell>
              <TableCell>Type</TableCell>
              <TableCell>Admin</TableCell>
              <TableCell>Members</TableCell>
              <TableCell>Status</TableCell>
              <TableCell>Created</TableCell>
              <TableCell align="center">Actions</TableCell>
            </TableRow>
          </TableHead>
          <TableBody>
            {isLoading ? (
              // Loading skeletons
              Array.from({ length: 5 }).map((_, index) => (
                <TableRow key={index}>
                  <TableCell>
                    <Box>
                      <Skeleton variant="text" width="200" height={20} />
                      <Skeleton variant="text" width="300" height={16} />
                    </Box>
                  </TableCell>
                  <TableCell><Skeleton variant="text" width="100" height={20} /></TableCell>
                  <TableCell>
                    <Box sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
                      <Skeleton variant="circular" width={24} height={24} />
                      <Skeleton variant="text" width="120" height={16} />
                    </Box>
                  </TableCell>
                  <TableCell><Skeleton variant="text" width="60" height={20} /></TableCell>
                  <TableCell><Skeleton variant="text" width="80" height={20} /></TableCell>
                  <TableCell><Skeleton variant="text" width="100" height={16} /></TableCell>
                  <TableCell><Skeleton variant="circular" width={32} height={32} /></TableCell>
                </TableRow>
              ))
            ) : departments && departments.length > 0 ? (
              departments.map((department) => (
                <TableRow key={department.id} hover>
                  <TableCell>
                    <Box>
                      <Typography variant="subtitle2" sx={{ fontWeight: 'medium' }}>
                        {department.name}
                      </Typography>
                      <Typography variant="body2" color="text.secondary" sx={{ mt: 0.5 }}>
                        {department.description?.substring(0, 100)}
                        {department.description?.length > 100 ? '...' : ''}
                      </Typography>
                    </Box>
                  </TableCell>
                  <TableCell>
                    <Chip
                      label={department.type || 'department'}
                      size="small"
                      variant="outlined"
                    />
                  </TableCell>
                  <TableCell>
                    {department.adminName ? (
                      <Box sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
                        <Avatar sx={{ width: 24, height: 24, bgcolor: 'primary.main' }}>
                          {department.adminName[0]}
                        </Avatar>
                        <Typography variant="body2">
                          {department.adminName}
                        </Typography>
                      </Box>
                    ) : (
                      <Typography variant="body2" color="text.secondary">
                        No admin assigned
                      </Typography>
                    )}
                  </TableCell>
                  <TableCell>
                    <Box sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
                      <GroupIcon sx={{ fontSize: 16, color: 'text.secondary' }} />
                      <Typography variant="body2">
                        {department.memberCount || 0} members
                      </Typography>
                    </Box>
                  </TableCell>
                  <TableCell>
                    <Chip
                      label={department.status || 'active'}
                      size="small"
                      color={getStatusColor(department.status)}
                    />
                  </TableCell>
                  <TableCell>
                    <Typography variant="body2">
                      {department.createdAt ? format(new Date(department.createdAt), 'MMM dd, yyyy') : 'N/A'}
                    </Typography>
                  </TableCell>
                  <TableCell align="center">
                    <IconButton
                      size="small"
                      onClick={(e) => handleStatusMenuOpen(e, department)}
                    >
                      <MoreIcon />
                    </IconButton>
                  </TableCell>
                </TableRow>
              ))
            ) : (
              <TableRow>
                <TableCell colSpan={7} align="center">
                  <Typography variant="body2" color="text.secondary">
                    No departments found. Create your first department to get started!
                  </Typography>
                </TableCell>
              </TableRow>
            )}
          </TableBody>
        </Table>
        <TablePagination
          rowsPerPageOptions={[10]}
          component="div"
          count={totalCount}
          rowsPerPage={10}
          page={currentPage - 1}
          onPageChange={handlePageChange}
        />
      </TableContainer>

      {/* Status Menu */}
      <Menu
        anchorEl={statusMenu.anchorEl}
        open={Boolean(statusMenu.anchorEl)}
        onClose={handleStatusMenuClose}
      >
        {hasPermission('department:update') && (
          <MenuItem onClick={() => handleEditDepartment(statusMenu.department)}>
            <EditIcon sx={{ mr: 1 }} />
            Edit Department
          </MenuItem>
        )}
        {hasPermission('department:assign') && (
          <MenuItem onClick={() => handleAssignUsers(statusMenu.department)}>
            <GroupIcon sx={{ mr: 1 }} />
            Manage Members
          </MenuItem>
        )}
        <MenuItem onClick={() => handleStatusChange(DEPARTMENT_STATUS.ACTIVE)}>
          Activate
        </MenuItem>
        <MenuItem onClick={() => handleStatusChange(DEPARTMENT_STATUS.INACTIVE)}>
          Deactivate
        </MenuItem>
        <MenuItem onClick={() => handleStatusChange(DEPARTMENT_STATUS.ARCHIVED)}>
          <ArchiveIcon sx={{ mr: 1 }} />
          Archive
        </MenuItem>
        {hasPermission('department:delete') && (
          <MenuItem onClick={() => handleDeleteDepartment(statusMenu.department)} sx={{ color: 'error.main' }}>
            <DeleteIcon sx={{ mr: 1 }} />
            Delete Department
          </MenuItem>
        )}
      </Menu>

      {/* Department Form Dialog */}
      <DepartmentFormDialog
        open={departmentDialog.open}
        department={departmentDialog.department}
        mode={departmentDialog.mode}
        onClose={() => {
          setDepartmentDialog({ open: false, department: null, mode: 'create' });
          navigate('/departments');
        }}
        onSubmit={handleDepartmentSubmit}
      />

      {/* Assign Users Dialog */}
      <AssignUsersDialog
        open={assignDialog.open}
        department={assignDialog.department}
        onClose={() => setAssignDialog({ open: false, department: null })}
        onSubmit={handleAssignUsersSubmit}
      />

      {/* Delete Confirmation Dialog */}
      <Dialog
        open={deleteDialog.open}
        onClose={() => setDeleteDialog({ open: false, department: null })}
      >
        <DialogTitle>Delete Department</DialogTitle>
        <DialogContent>
          <Typography>
            Are you sure you want to delete department "{deleteDialog.department?.name}"?
            This action cannot be undone.
          </Typography>
        </DialogContent>
        <DialogActions>
          <Button onClick={() => setDeleteDialog({ open: false, department: null })}>
            Cancel
          </Button>
          <Button onClick={handleDeleteConfirm} color="error" variant="contained">
            Delete
          </Button>
        </DialogActions>
      </Dialog>

      {/* Snackbar for notifications */}
      <Snackbar
        open={snackbar.open}
        autoHideDuration={4000}
        onClose={() => setSnackbar({ ...snackbar, open: false })}
      >
        <Alert
          onClose={() => setSnackbar({ ...snackbar, open: false })}
          severity={snackbar.severity}
          sx={{ width: '100%' }}
        >
          {snackbar.message}
        </Alert>
      </Snackbar>
    </Box>
  );
};

// Department Form Dialog Component
const DepartmentFormDialog = ({ open, department, mode, onClose, onSubmit }) => {
  const [formData, setFormData] = useState({
    name: '',
    description: '',
    type: 'department',
    status: 'active',
  });

  const [errors, setErrors] = useState({});
  const [isSubmitting, setIsSubmitting] = useState(false);

  useEffect(() => {
    if (department && mode === 'edit') {
      setFormData({
        name: department.name || '',
        description: department.description || '',
        type: department.type || 'department',
        status: department.status || 'active',
      });
    } else {
      setFormData({
        name: '',
        description: '',
        type: 'department',
        status: 'active',
      });
    }
    setErrors({});
  }, [department, mode]);

  const handleChange = (field, value) => {
    setFormData(prev => ({ ...prev, [field]: value }));
    if (errors[field]) {
      setErrors(prev => ({ ...prev, [field]: '' }));
    }
  };

  const validateForm = () => {
    const newErrors = {};

    if (!formData.name.trim()) {
      newErrors.name = 'Department name is required';
    }
    if (!formData.description.trim()) {
      newErrors.description = 'Description is required';
    }

    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  const handleSubmit = async () => {
    if (!validateForm()) return;

    setIsSubmitting(true);
    try {
      await onSubmit(formData);
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <Dialog open={open} onClose={onClose} maxWidth="sm" fullWidth>
      <DialogTitle>
        {mode === 'create' ? 'Create New Department' : 'Edit Department'}
      </DialogTitle>
      <DialogContent>
        <Grid container spacing={2} sx={{ mt: 1 }}>
          <Grid item xs={12}>
            <TextField
              fullWidth
              label="Department Name"
              value={formData.name}
              onChange={(e) => handleChange('name', e.target.value)}
              error={!!errors.name}
              helperText={errors.name}
            />
          </Grid>
          <Grid item xs={12}>
            <TextField
              fullWidth
              multiline
              rows={3}
              label="Description"
              value={formData.description}
              onChange={(e) => handleChange('description', e.target.value)}
              error={!!errors.description}
              helperText={errors.description}
            />
          </Grid>
          <Grid item xs={6}>
            <FormControl fullWidth>
              <InputLabel>Type</InputLabel>
              <Select
                value={formData.type}
                label="Type"
                onChange={(e) => handleChange('type', e.target.value)}
              >
                {Object.values(DEPARTMENT_TYPES).map(type => (
                  <MenuItem key={type} value={type}>{type}</MenuItem>
                ))}
              </Select>
            </FormControl>
          </Grid>
          <Grid item xs={6}>
            <FormControl fullWidth>
              <InputLabel>Status</InputLabel>
              <Select
                value={formData.status}
                label="Status"
                onChange={(e) => handleChange('status', e.target.value)}
              >
                {Object.values(DEPARTMENT_STATUS).map(status => (
                  <MenuItem key={status} value={status}>{status}</MenuItem>
                ))}
              </Select>
            </FormControl>
          </Grid>
        </Grid>
      </DialogContent>
      <DialogActions>
        <Button onClick={onClose}>Cancel</Button>
        <Button
          onClick={handleSubmit}
          variant="contained"
          disabled={isSubmitting}
        >
          {isSubmitting ? 'Saving...' : (mode === 'create' ? 'Create' : 'Update')}
        </Button>
      </DialogActions>
    </Dialog>
  );
};

// Assign Users Dialog Component
const AssignUsersDialog = ({ open, department, onClose, onSubmit }) => {
  const [selectedUsers, setSelectedUsers] = useState([]);

  const availableUsers = [
    { id: 'demo-admin-uid', name: 'Admin User', role: 'super_admin' },
    { id: 'demo-staff-uid', name: 'Staff User', role: 'employee' },
  ];

  const handleUserToggle = (userId) => {
    setSelectedUsers(prev =>
      prev.includes(userId)
        ? prev.filter(id => id !== userId)
        : [...prev, userId]
    );
  };

  const handleSubmit = () => {
    if (selectedUsers.length > 0) {
      onSubmit(selectedUsers);
    }
  };

  return (
    <Dialog open={open} onClose={onClose} maxWidth="sm" fullWidth>
      <DialogTitle>
        Manage Members - {department?.name}
      </DialogTitle>
      <DialogContent>
        <Typography variant="body2" sx={{ mb: 2 }}>
          Select users to assign to this department:
        </Typography>
        <List>
          {availableUsers.map((user) => (
            <ListItem key={user.id} button onClick={() => handleUserToggle(user.id)}>
              <ListItemAvatar>
                <Avatar sx={{ bgcolor: 'primary.main' }}>
                  {user.name[0]}
                </Avatar>
              </ListItemAvatar>
              <ListItemText
                primary={user.name}
                secondary={user.role}
              />
              {selectedUsers.includes(user.id) && (
                <ListItemSecondaryAction>
                  <Chip label="Selected" size="small" color="primary" />
                </ListItemSecondaryAction>
              )}
            </ListItem>
          ))}
        </List>
      </DialogContent>
      <DialogActions>
        <Button onClick={onClose}>Cancel</Button>
        <Button onClick={handleSubmit} variant="contained" disabled={selectedUsers.length === 0}>
          Assign Users
        </Button>
      </DialogActions>
    </Dialog>
  );
};

export default Departments;