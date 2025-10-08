import React, { useState, useEffect } from 'react';
import { useDispatch, useSelector } from 'react-redux';
import { useParams, useNavigate, useLocation } from 'react-router-dom';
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
} from '@mui/material';
import {
  Add as AddIcon,
  Search as SearchIcon,
  FilterList as FilterIcon,
  MoreVert as MoreIcon,
  Edit as EditIcon,
  Delete as DeleteIcon,
  Person as PersonIcon,
  Email as EmailIcon,
  Phone as PhoneIcon,
  Business as DepartmentIcon,
  Work as PositionIcon,
  Visibility as VisibilityIcon,
  VisibilityOff as VisibilityOffIcon,
  VpnKey as PasswordIcon,
  Refresh as RefreshIcon,
} from '@mui/icons-material';

// Redux actions and selectors
import {
  fetchUsers,
  createUser,
  updateUser,
  deleteUser,
  updateUserStatus,
  clearError,
  setFilters,
  setSorting
} from '../../store/slices/userSlice';
import {
  selectUsers,
  selectIsLoading,
  selectError,
  selectTotalCount,
  selectCurrentPage,
  selectFilters,
  selectSortBy,
  selectSortOrder
} from '../../store/slices/userSlice';

// Import department actions
import { fetchDepartments } from '../../store/slices/departmentSlice';
import { selectDepartments } from '../../store/slices/departmentSlice';

// Hooks and context
import { useAuth } from '../../context/AuthContext';

// Utils
import { format } from 'date-fns';

// Constants
import { USER_ROLES, USER_STATUS } from '../../types';

const Users = () => {
  const dispatch = useDispatch();
  const { hasPermission } = useAuth();
  const navigate = useNavigate();
  const location = useLocation();
  const params = useParams();

  // Redux state
  const users = useSelector(selectUsers);
  const isLoading = useSelector(selectIsLoading);
  const error = useSelector(selectError);
  const totalCount = useSelector(selectTotalCount);
  const currentPage = useSelector(selectCurrentPage);
  const filters = useSelector(selectFilters);
  const sortBy = useSelector(selectSortBy);
  const sortOrder = useSelector(selectSortOrder);
  const departments = useSelector(selectDepartments);

  // Local state
  const [searchQuery, setSearchQuery] = useState('');
  const [showFilters, setShowFilters] = useState(false);
  const [userDialog, setUserDialog] = useState({ open: false, user: null, mode: 'create' });
  const [deleteDialog, setDeleteDialog] = useState({ open: false, user: null });
  const [statusMenu, setStatusMenu] = useState({ anchorEl: null, user: null });
  const [snackbar, setSnackbar] = useState({ open: false, message: '', severity: 'success' });

  // Filter state
  const [localFilters, setLocalFilters] = useState({
    role: '',
    status: '',
    department: '',
  });

  // Handle URL-based dialog opening
  useEffect(() => {
    if (location.pathname === '/users/new') {
      setUserDialog({ open: true, user: null, mode: 'create' });
    } else if (location.pathname.startsWith('/users/edit/') && params.id) {
      // Find user by ID and open edit dialog
      const user = users.find(u => u.id === params.id);
      if (user) {
        setUserDialog({ open: true, user, mode: 'edit' });
      }
    }
  }, [location.pathname, params.id, users]);

  // Load users on component mount and when filters change
  useEffect(() => {
    loadUsers();
    // Also load departments for filter dropdown (without filters to avoid index requirement)
    dispatch(fetchDepartments({ 
      page: 1, 
      limit: 100
    }));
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

  const loadUsers = () => {
    dispatch(fetchUsers({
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
    setLocalFilters({ role: '', status: '', department: '' });
    dispatch(setFilters({}));
    setShowFilters(false);
  };

  const handleSort = (field) => {
    const newSortOrder = sortBy === field && sortOrder === 'asc' ? 'desc' : 'asc';
    dispatch(setSorting({ sortBy: field, sortOrder: newSortOrder }));
  };

  const handlePageChange = (event, newPage) => {
    dispatch(fetchUsers({
      page: newPage + 1,
      limit: 10,
      filters,
      sortBy,
      sortOrder
    }));
  };

  const handleCreateUser = () => {
    setUserDialog({ open: true, user: null, mode: 'create' });
  };

  const handleEditUser = (user) => {
    setUserDialog({ open: true, user, mode: 'edit' });
  };

  const handleDeleteUser = (user) => {
    setDeleteDialog({ open: true, user });
  };

  const handleCloseUserDialog = () => {
    setUserDialog({ open: false, user: null, mode: 'create' });
    // Navigate back to /users if we're on a nested route
    if (location.pathname !== '/users') {
      navigate('/users');
    }
  };

  const handleStatusMenuOpen = (event, user) => {
    setStatusMenu({ anchorEl: event.currentTarget, user });
  };

  const handleStatusMenuClose = () => {
    setStatusMenu({ anchorEl: null, user: null });
  };

  const handleStatusChange = async (status) => {
    try {
      await dispatch(updateUserStatus({
        userId: statusMenu.user.id,
        status
      })).unwrap();

      setSnackbar({
        open: true,
        message: `User status updated to ${status}`,
        severity: 'success'
      });
    } catch (error) {
      setSnackbar({
        open: true,
        message: 'Failed to update user status',
        severity: 'error'
      });
    }
    handleStatusMenuClose();
  };

  const handleUserSubmit = async (userData) => {
    try {
      if (userDialog.mode === 'create') {
        await dispatch(createUser(userData)).unwrap();
        setSnackbar({
          open: true,
          message: 'User created successfully',
          severity: 'success'
        });
      } else {
        await dispatch(updateUser({
          userId: userDialog.user.id,
          userData
        })).unwrap();
        setSnackbar({
          open: true,
          message: 'User updated successfully',
          severity: 'success'
        });
      }
      handleCloseUserDialog();
      loadUsers();
    } catch (error) {
      console.error('User creation/update error:', error);
      
      let errorMessage = 'Failed to save user';
      if (typeof error === 'string') {
        errorMessage = error;
      } else if (error?.message) {
        errorMessage = error.message;
      }
      
      setSnackbar({
        open: true,
        message: errorMessage,
        severity: 'error'
      });
    }
  };

  const handleDeleteConfirm = async () => {
    try {
      await dispatch(deleteUser(deleteDialog.user.id)).unwrap();
      setSnackbar({
        open: true,
        message: 'User deleted successfully',
        severity: 'success'
      });
      setDeleteDialog({ open: false, user: null });
      loadUsers();
    } catch (error) {
      setSnackbar({
        open: true,
        message: 'Failed to delete user',
        severity: 'error'
      });
    }
  };

  const getRoleColor = (role) => {
    switch (role) {
      case USER_ROLES.SUPER_ADMIN:
        return 'error';
      case USER_ROLES.ADMIN:
        return 'warning';
      case USER_ROLES.MANAGER:
        return 'info';
      case USER_ROLES.STAFF:
        return 'primary';
      default:
        return 'default';
    }
  };

  const getStatusColor = (status) => {
    switch (status) {
      case USER_STATUS.ACTIVE:
        return 'success';
      case USER_STATUS.INACTIVE:
        return 'default';
      case USER_STATUS.SUSPENDED:
        return 'error';
      case USER_STATUS.PENDING:
        return 'warning';
      default:
        return 'default';
    }
  };

  return (
    <Box>
      {/* Header */}
      <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', mb: 4 }}>
        <Box>
          <Typography
            variant="h4"
            gutterBottom
            sx={{
              fontWeight: 600,
              color: 'text.primary',
              mb: 1,
            }}
          >
            User Management
          </Typography>
          <Typography variant="body1" color="text.secondary" sx={{ fontSize: '1rem', fontWeight: 400 }}>
            Manage barangay staff and user accounts efficiently
          </Typography>
        </Box>
        {hasPermission('user:create') && (
          <Button
            variant="contained"
            startIcon={<AddIcon />}
            onClick={handleCreateUser}
            sx={{
              borderRadius: '8px',
              px: 3,
              py: 1.5,
              fontSize: '0.875rem',
              fontWeight: 500,
              textTransform: 'none',
              backgroundColor: 'primary.main',
              boxShadow: '0 2px 8px rgba(33, 150, 243, 0.2)',
              '&:hover': {
                backgroundColor: 'primary.dark',
                boxShadow: '0 4px 12px rgba(33, 150, 243, 0.3)',
                transform: 'translateY(-1px)',
              },
            }}
          >
            Add New User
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
      <Card
        sx={{
          mb: 3,
          borderRadius: '12px',
          border: '1px solid',
          borderColor: 'divider',
          boxShadow: '0 1px 3px rgba(0, 0, 0, 0.1)',
        }}
      >
        <CardContent sx={{ p: 3 }}>
          <Box sx={{ display: 'flex', gap: 2, mb: 2 }}>
            <TextField
              fullWidth
              placeholder="Search users by name, email, or department..."
              value={searchQuery}
              onChange={handleSearchChange}
              sx={{
                '& .MuiOutlinedInput-root': {
                  borderRadius: '8px',
                  backgroundColor: 'background.paper',
                },
              }}
              InputProps={{
                startAdornment: (
                  <InputAdornment position="start">
                    <SearchIcon sx={{ color: 'text.secondary' }} />
                  </InputAdornment>
                ),
              }}
            />
            <Button
              variant={showFilters ? 'contained' : 'outlined'}
              startIcon={<FilterIcon />}
              onClick={() => setShowFilters(!showFilters)}
              sx={{
                borderRadius: '8px',
                px: 3,
                textTransform: 'none',
                fontWeight: 500,
                minWidth: '120px',
              }}
            >
              {showFilters ? 'Hide Filters' : 'Show Filters'}
            </Button>
          </Box>

          {/* Filter Panel */}
          {showFilters && (
            <Box sx={{ display: 'flex', gap: 2, mb: 2, p: 2, backgroundColor: 'action.hover', borderRadius: '8px' }}>
              <FormControl sx={{ minWidth: 150 }}>
                <InputLabel>Role</InputLabel>
                <Select
                  value={localFilters.role}
                  label="Role"
                  onChange={(e) => handleFilterChange('role', e.target.value)}
                  sx={{ borderRadius: '8px' }}
                >
                  <MenuItem value="">All Roles</MenuItem>
                  {Object.values(USER_ROLES).map(role => (
                    <MenuItem key={role} value={role}>{role}</MenuItem>
                  ))}
                </Select>
              </FormControl>

              <FormControl sx={{ minWidth: 150 }}>
                <InputLabel>Status</InputLabel>
                <Select
                  value={localFilters.status}
                  label="Status"
                  onChange={(e) => handleFilterChange('status', e.target.value)}
                  sx={{ borderRadius: '8px' }}
                >
                  <MenuItem value="">All Status</MenuItem>
                  {Object.values(USER_STATUS).map(status => (
                    <MenuItem key={status} value={status}>{status}</MenuItem>
                  ))}
                </Select>
              </FormControl>

              <FormControl sx={{ minWidth: 150 }}>
                <InputLabel>Department</InputLabel>
                <Select
                  value={localFilters.department}
                  label="Department"
                  onChange={(e) => handleFilterChange('department', e.target.value)}
                  sx={{ borderRadius: '8px' }}
                >
                  <MenuItem value="">All Departments</MenuItem>
                  {departments && departments.length > 0 ? (
                    departments
                      .filter(dept => dept.status === 'active')
                      .map(dept => (
                        <MenuItem key={dept.id} value={dept.id}>
                          {dept.name}
                        </MenuItem>
                      ))
                  ) : (
                    <MenuItem disabled>
                      <em>No departments</em>
                    </MenuItem>
                  )}
                </Select>
              </FormControl>

              <Box sx={{ display: 'flex', gap: 1 }}>
                <Button variant="contained" onClick={applyFilters} sx={{ borderRadius: '6px' }}>
                  Apply
                </Button>
                <Button variant="outlined" onClick={clearFilters} sx={{ borderRadius: '6px' }}>
                  Clear
                </Button>
              </Box>
            </Box>
          )}
        </CardContent>
      </Card>

      {/* Users Table */}
      <TableContainer component={Paper}>
        <Table>
          <TableHead>
            <TableRow>
              <TableCell>User</TableCell>
              <TableCell>Contact</TableCell>
              <TableCell>Role</TableCell>
              <TableCell>Department</TableCell>
              <TableCell>Position</TableCell>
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
                    <Box sx={{ display: 'flex', alignItems: 'center', gap: 2 }}>
                      <Skeleton variant="circular" width={40} height={40} />
                      <Box>
                        <Skeleton variant="text" width={150} height={20} />
                        <Skeleton variant="text" width={200} height={16} />
                      </Box>
                    </Box>
                  </TableCell>
                  <TableCell>
                    <Skeleton variant="text" width={200} height={16} />
                    <Skeleton variant="text" width={150} height={16} />
                  </TableCell>
                  <TableCell><Skeleton variant="text" width={100} height={20} /></TableCell>
                  <TableCell><Skeleton variant="text" width={120} height={20} /></TableCell>
                  <TableCell><Skeleton variant="text" width={100} height={20} /></TableCell>
                  <TableCell><Skeleton variant="text" width={80} height={20} /></TableCell>
                  <TableCell><Skeleton variant="text" width={100} height={16} /></TableCell>
                  <TableCell><Skeleton variant="circular" width={32} height={32} /></TableCell>
                </TableRow>
              ))
            ) : users && users.length > 0 ? (
              users.map((user) => (
                <TableRow key={user.id} hover>
                  <TableCell>
                    <Box sx={{ display: 'flex', alignItems: 'center', gap: 2 }}>
                      <Avatar src={user.avatar} sx={{ bgcolor: 'primary.main' }}>
                        {user.firstName?.[0]}{user.lastName?.[0]}
                      </Avatar>
                      <Box>
                        <Typography variant="subtitle2">
                          {user.firstName} {user.lastName}
                        </Typography>
                        <Typography variant="body2" color="text.secondary">
                          {user.email}
                        </Typography>
                      </Box>
                    </Box>
                  </TableCell>
                  <TableCell>
                    <Box>
                      <Box sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
                        <EmailIcon sx={{ fontSize: 16, color: 'text.secondary' }} />
                        <Typography variant="body2">{user.email}</Typography>
                      </Box>
                      {user.phone && (
                        <Box sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
                          <PhoneIcon sx={{ fontSize: 16, color: 'text.secondary' }} />
                          <Typography variant="body2">{user.phone}</Typography>
                        </Box>
                      )}
                    </Box>
                  </TableCell>
                  <TableCell>
                    <Chip
                      label={user.role || 'user'}
                      size="small"
                      color={getRoleColor(user.role)}
                    />
                  </TableCell>
                  <TableCell>
                    <Box sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
                      <DepartmentIcon sx={{ fontSize: 16, color: 'text.secondary' }} />
                      <Typography variant="body2">
                        {user.department || 'Not assigned'}
                      </Typography>
                    </Box>
                  </TableCell>
                  <TableCell>
                    <Typography variant="body2" sx={{ fontStyle: user.position ? 'normal' : 'italic' }}>
                      {user.position || 'Not specified'}
                    </Typography>
                  </TableCell>
                  <TableCell>
                    <Chip
                      label={user.status || 'active'}
                      size="small"
                      color={getStatusColor(user.status)}
                    />
                  </TableCell>
                  <TableCell>
                    <Typography variant="body2">
                      {user.createdAt ? format(new Date(user.createdAt), 'MMM dd, yyyy') : 'N/A'}
                    </Typography>
                  </TableCell>
                  <TableCell align="center">
                    <IconButton
                      size="small"
                      onClick={(e) => handleStatusMenuOpen(e, user)}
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
                    No users found. Create your first user to get started!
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
        {hasPermission('user:update') && (
          <MenuItem onClick={() => handleEditUser(statusMenu.user)}>
            <EditIcon sx={{ mr: 1 }} />
            Edit User
          </MenuItem>
        )}
        <MenuItem onClick={() => handleStatusChange(USER_STATUS.ACTIVE)}>
          Activate
        </MenuItem>
        <MenuItem onClick={() => handleStatusChange(USER_STATUS.SUSPENDED)}>
          Suspend
        </MenuItem>
        {hasPermission('user:delete') && (
          <MenuItem onClick={() => handleDeleteUser(statusMenu.user)} sx={{ color: 'error.main' }}>
            <DeleteIcon sx={{ mr: 1 }} />
            Delete User
          </MenuItem>
        )}
      </Menu>

      {/* User Form Dialog */}
      <UserFormDialog
        open={userDialog.open}
        user={userDialog.user}
        mode={userDialog.mode}
        onClose={handleCloseUserDialog}
        onSubmit={handleUserSubmit}
      />

      {/* Delete Confirmation Dialog */}
      <Dialog
        open={deleteDialog.open}
        onClose={() => setDeleteDialog({ open: false, user: null })}
      >
        <DialogTitle>Delete User</DialogTitle>
        <DialogContent>
          <Typography>
            Are you sure you want to delete user "{deleteDialog.user?.firstName} {deleteDialog.user?.lastName}"?
            This action cannot be undone.
          </Typography>
        </DialogContent>
        <DialogActions>
          <Button onClick={() => setDeleteDialog({ open: false, user: null })}>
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

// User Form Dialog Component
const UserFormDialog = ({ open, user, mode, onClose, onSubmit }) => {
  const dispatch = useDispatch();
  const departments = useSelector(selectDepartments);
  const users = useSelector(selectUsers); // Add users selector for duplicate email check
  const [loadingDepartments, setLoadingDepartments] = useState(true);
  const [availablePositions, setAvailablePositions] = useState([]);

  const [formData, setFormData] = useState({
    firstName: '',
    lastName: '',
    email: '',
    phone: '',
    password: '',
    role: '',
    department: '',
    position: '',
    status: 'active',
  });

  const [errors, setErrors] = useState({});
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [showPassword, setShowPassword] = useState(false);

  // Fetch departments on mount (filter client-side to avoid index requirement)
  useEffect(() => {
    const fetchActiveDepartments = async () => {
      setLoadingDepartments(true);
      try {
        await dispatch(fetchDepartments({ 
          page: 1, 
          limit: 100
        })).unwrap();
      } catch (error) {
        console.error('Failed to fetch departments:', error);
      } finally {
        setLoadingDepartments(false);
      }
    };

    if (open) {
      fetchActiveDepartments();
    }
  }, [dispatch, open]);

  useEffect(() => {
    // Only reset form when dialog opens, not when it's already open
    if (open) {
      if (user && mode === 'edit') {
        setFormData({
          firstName: user.firstName || '',
          lastName: user.lastName || '',
          email: user.email || '',
          phone: user.phone || '',
          password: '', // Don't populate password on edit
          role: user.role || '',
          department: user.department || '',
          position: user.position || '',
          status: user.status || 'active',
        });
        
        // Load positions for the user's department
        if (user.department && departments.length > 0) {
          const selectedDepartment = departments.find(dept => dept.id === user.department);
          if (selectedDepartment && selectedDepartment.positions) {
            setAvailablePositions(selectedDepartment.positions);
          } else {
            setAvailablePositions([]);
          }
        }
      } else {
        setFormData({
          firstName: '',
          lastName: '',
          email: '',
          phone: '',
          password: '',
          role: '',
          department: '',
          position: '',
          status: 'active',
        });
        setAvailablePositions([]);
      }
      setErrors({});
      setShowPassword(false);
    }
  }, [open, user, mode]); // Remove departments from dependencies to prevent continuous resets

  // Separate useEffect to handle position loading when departments are loaded
  useEffect(() => {
    if (open && user && mode === 'edit' && user.department && departments.length > 0) {
      const selectedDepartment = departments.find(dept => dept.id === user.department);
      if (selectedDepartment && selectedDepartment.positions) {
        setAvailablePositions(selectedDepartment.positions);
      }
    }
  }, [departments, open, user, mode]);

  const handleChange = (field, value) => {
    setFormData(prev => ({ 
      ...prev, 
      [field]: value,
      // Clear position when department changes
      ...(field === 'department' ? { position: '' } : {})
    }));
    
    // Update available positions when department changes
    if (field === 'department' && value) {
      const selectedDepartment = departments.find(dept => dept.id === value);
      if (selectedDepartment && selectedDepartment.positions) {
        setAvailablePositions(selectedDepartment.positions);
      } else {
        setAvailablePositions([]);
      }
    } else if (field === 'department' && !value) {
      setAvailablePositions([]);
    }
    
    if (errors[field]) {
      setErrors(prev => ({ ...prev, [field]: '' }));
    }
  };

  const generatePassword = () => {
    const length = 12;
    const charset = 'abcdefghijklmnopqrstuvwxyzABCDEFGHIJKLMNOPQRSTUVWXYZ0123456789!@#$%^&*';
    let password = '';
    for (let i = 0; i < length; i++) {
      password += charset.charAt(Math.floor(Math.random() * charset.length));
    }
    handleChange('password', password);
    setShowPassword(true);
  };

  const validateForm = () => {
    const newErrors = {};

    if (!formData.firstName.trim()) {
      newErrors.firstName = 'First name is required';
    }
    if (!formData.lastName.trim()) {
      newErrors.lastName = 'Last name is required';
    }
    if (!formData.email.trim()) {
      newErrors.email = 'Email is required';
    } else if (!/\S+@\S+\.\S+/.test(formData.email)) {
      newErrors.email = 'Email is invalid';
    } else if (mode === 'create') {
      // Check for duplicate email only when creating new user
      const existingUser = users?.find(u => u.email?.toLowerCase() === formData.email.toLowerCase());
      if (existingUser) {
        newErrors.email = 'An account with this email already exists';
      }
    } else if (mode === 'edit' && user) {
      // Check for duplicate email when editing (excluding current user)
      const existingUser = users?.find(u => 
        u.email?.toLowerCase() === formData.email.toLowerCase() && 
        u.id !== user.id
      );
      if (existingUser) {
        newErrors.email = 'An account with this email already exists';
      }
    }
    if (!formData.role) {
      newErrors.role = 'Role is required';
    }
    if (!formData.department) {
      newErrors.department = 'Department is required';
    }
    if (!formData.position) {
      newErrors.position = 'Position is required';
    }
    
    // Password validation only for new users
    if (mode === 'create') {
      if (!formData.password) {
        newErrors.password = 'Password is required';
      } else if (formData.password.length < 6) {
        newErrors.password = 'Password must be at least 6 characters';
      }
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
    <Dialog open={open} onClose={onClose} maxWidth="md" fullWidth>
      <DialogTitle>
        {mode === 'create' ? '👤 Create New Employee Account' : '✏️ Edit User'}
      </DialogTitle>
      <DialogContent>
        <Box sx={{ mt: 2 }}>
          <Typography variant="subtitle2" color="text.secondary" gutterBottom>
            Personal Information
          </Typography>
          <Grid container spacing={2} sx={{ mb: 3 }}>
            <Grid item xs={12} sm={6}>
              <TextField
                fullWidth
                label="First Name"
                value={formData.firstName}
                onChange={(e) => handleChange('firstName', e.target.value)}
                error={!!errors.firstName}
                helperText={errors.firstName}
                required
                InputProps={{
                  startAdornment: (
                    <InputAdornment position="start">
                      <PersonIcon />
                    </InputAdornment>
                  ),
                }}
              />
            </Grid>
            <Grid item xs={12} sm={6}>
              <TextField
                fullWidth
                label="Last Name"
                value={formData.lastName}
                onChange={(e) => handleChange('lastName', e.target.value)}
                error={!!errors.lastName}
                helperText={errors.lastName}
                required
              />
            </Grid>
            <Grid item xs={12} sm={6}>
              <TextField
                fullWidth
                label="Email Address"
                type="email"
                value={formData.email}
                onChange={(e) => handleChange('email', e.target.value)}
                error={!!errors.email}
                helperText={errors.email || (mode === 'create' ? 'This email will be used for login' : 'Email cannot be changed after creation')}
                required
                disabled={mode === 'edit'}
                InputProps={{
                  startAdornment: (
                    <InputAdornment position="start">
                      <EmailIcon />
                    </InputAdornment>
                  ),
                }}
              />
            </Grid>
            <Grid item xs={12} sm={6}>
              <TextField
                fullWidth
                label="Phone Number"
                value={formData.phone}
                onChange={(e) => handleChange('phone', e.target.value)}
                placeholder="09XX-XXX-XXXX"
                InputProps={{
                  startAdornment: (
                    <InputAdornment position="start">
                      <PhoneIcon />
                    </InputAdornment>
                  ),
                }}
              />
            </Grid>
          </Grid>

          {mode === 'create' && (
            <>
              <Typography variant="subtitle2" color="text.secondary" gutterBottom>
                Account Security
              </Typography>
              <Grid container spacing={2} sx={{ mb: 3 }}>
                <Grid item xs={12}>
                  <TextField
                    fullWidth
                    label="Password"
                    type={showPassword ? 'text' : 'password'}
                    value={formData.password}
                    onChange={(e) => handleChange('password', e.target.value)}
                    error={!!errors.password}
                    helperText={errors.password || 'Minimum 6 characters'}
                    required
                    InputProps={{
                      startAdornment: (
                        <InputAdornment position="start">
                          <PasswordIcon />
                        </InputAdornment>
                      ),
                      endAdornment: (
                        <InputAdornment position="end">
                          <IconButton
                            onClick={() => setShowPassword(!showPassword)}
                            edge="end"
                          >
                            {showPassword ? <VisibilityOffIcon /> : <VisibilityIcon />}
                          </IconButton>
                        </InputAdornment>
                      ),
                    }}
                  />
                </Grid>
                <Grid item xs={12}>
                  <Button
                    variant="outlined"
                    size="small"
                    startIcon={<RefreshIcon />}
                    onClick={generatePassword}
                    fullWidth
                  >
                    Generate Strong Password
                  </Button>
                </Grid>
              </Grid>
            </>
          )}

          <Typography variant="subtitle2" color="text.secondary" gutterBottom>
            Employment Details
          </Typography>
          <Grid container spacing={2}>
            <Grid item xs={12} sm={6}>
              <FormControl fullWidth error={!!errors.department} required>
                <InputLabel>Department</InputLabel>
                <Select
                  value={formData.department}
                  label="Department"
                  onChange={(e) => handleChange('department', e.target.value)}
                  disabled={loadingDepartments}
                  startAdornment={
                    <InputAdornment position="start">
                      <DepartmentIcon />
                    </InputAdornment>
                  }
                >
                  <MenuItem value="">
                    <em>Select Department</em>
                  </MenuItem>
                  {loadingDepartments ? (
                    <MenuItem disabled>
                      <em>Loading departments...</em>
                    </MenuItem>
                  ) : departments && departments.length > 0 ? (
                    departments
                      .filter(dept => dept.status === 'active')
                      .map(dept => (
                        <MenuItem key={dept.id} value={dept.id}>
                          {dept.name}
                        </MenuItem>
                      ))
                  ) : (
                    <MenuItem disabled>
                      <em>No active departments available</em>
                    </MenuItem>
                  )}
                </Select>
                {errors.department && (
                  <Typography variant="caption" color="error" sx={{ mt: 0.5, ml: 2 }}>
                    {errors.department}
                  </Typography>
                )}
              </FormControl>
            </Grid>
            <Grid item xs={12} sm={6}>
              <FormControl fullWidth error={!!errors.role} required>
                <InputLabel>Role</InputLabel>
                <Select
                  value={formData.role}
                  label="Role"
                  onChange={(e) => handleChange('role', e.target.value)}
                >
                  {Object.values(USER_ROLES).map(role => (
                    <MenuItem key={role} value={role}>
                      {role.charAt(0).toUpperCase() + role.slice(1).replace('_', ' ')}
                    </MenuItem>
                  ))}
                </Select>
              </FormControl>
            </Grid>
            <Grid item xs={12} sm={6}>
              <FormControl fullWidth error={!!errors.position}>
                <InputLabel>Position</InputLabel>
                <Select
                  value={formData.position}
                  onChange={(e) => handleChange('position', e.target.value)}
                  label="Position"
                  disabled={!formData.department}
                >
                  <MenuItem value="">
                    <em>Select Position</em>
                  </MenuItem>
                  {availablePositions.map((position, index) => (
                    <MenuItem key={index} value={position}>
                      {position}
                    </MenuItem>
                  ))}
                </Select>
                {errors.position && (
                  <Typography variant="caption" color="error" sx={{ mt: 0.5, ml: 2 }}>
                    {errors.position}
                  </Typography>
                )}
                {!formData.department && (
                  <Typography variant="caption" color="textSecondary" sx={{ mt: 0.5, ml: 2 }}>
                    Select a department first to see available positions
                  </Typography>
                )}
              </FormControl>
            </Grid>
            <Grid item xs={12}>
              <FormControl fullWidth>
                <InputLabel>Status</InputLabel>
                <Select
                  value={formData.status}
                  label="Status"
                  onChange={(e) => handleChange('status', e.target.value)}
                >
                  {Object.values(USER_STATUS).map(status => (
                    <MenuItem key={status} value={status}>
                      <Chip
                        label={status.charAt(0).toUpperCase() + status.slice(1)}
                        size="small"
                        color={
                          status === 'active' ? 'success' :
                          status === 'inactive' ? 'default' :
                          status === 'suspended' ? 'error' : 'warning'
                        }
                      />
                    </MenuItem>
                  ))}
                </Select>
              </FormControl>
            </Grid>
          </Grid>

          {mode === 'create' && (
            <Alert severity="info" sx={{ mt: 2 }}>
              <Typography variant="body2">
                <strong>Note:</strong> The employee will receive login credentials via email.
                Make sure the email address is correct.
              </Typography>
            </Alert>
          )}
        </Box>
      </DialogContent>
      <DialogActions sx={{ px: 3, pb: 2 }}>
        <Button onClick={onClose} disabled={isSubmitting}>
          Cancel
        </Button>
        <Button
          onClick={handleSubmit}
          variant="contained"
          disabled={isSubmitting}
          startIcon={isSubmitting ? null : (mode === 'create' ? <AddIcon /> : <EditIcon />)}
        >
          {isSubmitting ? 'Saving...' : (mode === 'create' ? 'Create Employee Account' : 'Update User')}
        </Button>
      </DialogActions>
    </Dialog>
  );
};

export default Users;