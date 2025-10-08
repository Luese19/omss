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
  Badge,
  Tooltip,
} from '@mui/material';
import {
  Add as AddIcon,
  Search as SearchIcon,
  FilterList as FilterIcon,
  MoreVert as MoreIcon,
  Edit as EditIcon,
  Delete as DeleteIcon,
  Person as PersonIcon,
  Schedule as ScheduleIcon,
  Flag as PriorityIcon,
  Comment as CommentIcon,
  Assignment as AssignmentIcon,
} from '@mui/icons-material';

// Redux actions and selectors
import {
  fetchTasks,
  createTask,
  updateTask,
  deleteTask,
  assignTask,
  updateTaskStatus,
  addTaskComment,
  clearError,
  setFilters,
  setSorting
} from '../../store/slices/taskSlice';
import {
  selectTasks,
  selectIsLoading,
  selectError,
  selectTotalCount,
  selectCurrentPage,
  selectFilters,
  selectSortBy,
  selectSortOrder
} from '../../store/slices/taskSlice';

// Hooks and context
import { useAuth } from '../../context/AuthContext';

// Utils
import { format } from 'date-fns';

// Debug component (temporary) - remove after fixing

// Constants
import { TASK_STATUS, TASK_PRIORITY, USER_ROLES } from '../../types';

const Tasks = () => {
  const dispatch = useDispatch();
  const { user, hasPermission } = useAuth();
  const navigate = useNavigate();
  const params = useParams();
  const location = useLocation();

  // Redux state
  const tasks = useSelector(selectTasks);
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
  const [taskDialog, setTaskDialog] = useState({ open: false, task: null, mode: 'create' });
  const [deleteDialog, setDeleteDialog] = useState({ open: false, task: null });
  const [statusMenu, setStatusMenu] = useState({ anchorEl: null, task: null });
  const [assignDialog, setAssignDialog] = useState({ open: false, task: null });
  const [commentDialog, setCommentDialog] = useState({ open: false, task: null });
  const [snackbar, setSnackbar] = useState({ open: false, message: '', severity: 'success' });

  // Filter state
  const [localFilters, setLocalFilters] = useState({
    status: '',
    priority: '',
    assignedTo: '',
  });

  // Handle URL parameters to auto-open dialogs
  useEffect(() => {
    const path = location.pathname;
    const taskId = params.id;

    if (path === '/tasks/new') {
      // Open create task dialog
      setTaskDialog({ open: true, task: null, mode: 'create' });
    } else if (path.includes('/tasks/edit/') && taskId) {
      // Open edit task dialog - find task from loaded tasks
      const task = tasks.find(t => t.id === taskId);
      if (task) {
        setTaskDialog({ open: true, task, mode: 'edit' });
      } else {
        // Task not found in current list, try to load it
        loadTasks();
      }
    } else if (path.match(/^\/tasks\/[^/]+$/) && taskId && taskId !== 'new') {
      // View task detail - find task from loaded tasks
      const task = tasks.find(t => t.id === taskId);
      if (task) {
        setTaskDialog({ open: true, task, mode: 'view' });
      }
    }
  }, [location.pathname, params.id, tasks]);

  // Load tasks on component mount and when filters change
  useEffect(() => {
    loadTasks();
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

  const loadTasks = () => {
    dispatch(fetchTasks({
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
    setLocalFilters({ status: '', priority: '', assignedTo: '' });
    dispatch(setFilters({}));
    setShowFilters(false);
  };

  const handleSort = (field) => {
    const newSortOrder = sortBy === field && sortOrder === 'asc' ? 'desc' : 'asc';
    dispatch(setSorting({ sortBy: field, sortOrder: newSortOrder }));
  };

  const handlePageChange = (event, newPage) => {
    dispatch(fetchTasks({
      page: newPage + 1,
      limit: 10,
      filters,
      sortBy,
      sortOrder
    }));
  };

  const handleCreateTask = () => {
    setTaskDialog({ open: true, task: null, mode: 'create' });
  };

  const handleEditTask = (task) => {
    setTaskDialog({ open: true, task, mode: 'edit' });
  };

  const handleDeleteTask = (task) => {
    setDeleteDialog({ open: true, task });
  };

  const handleStatusMenuOpen = (event, task) => {
    setStatusMenu({ anchorEl: event.currentTarget, task });
  };

  const handleStatusMenuClose = () => {
    setStatusMenu({ anchorEl: null, task: null });
  };

  const handleStatusChange = async (status) => {
    try {
      await dispatch(updateTaskStatus({
        taskId: statusMenu.task.id,
        status
      })).unwrap();

      setSnackbar({
        open: true,
        message: `Task status updated to ${status}`,
        severity: 'success'
      });
    } catch (error) {
      setSnackbar({
        open: true,
        message: 'Failed to update task status',
        severity: 'error'
      });
    }
    handleStatusMenuClose();
  };

  const handleAssignTask = (task) => {
    setAssignDialog({ open: true, task });
  };

  const handleAddComment = (task) => {
    setCommentDialog({ open: true, task });
  };

  const handleTaskSubmit = async (taskData) => {
    try {
      if (taskDialog.mode === 'create') {
        await dispatch(createTask(taskData)).unwrap();
        setSnackbar({
          open: true,
          message: 'Task created successfully',
          severity: 'success'
        });
      } else {
        await dispatch(updateTask({
          taskId: taskDialog.task.id,
          taskData
        })).unwrap();
        setSnackbar({
          open: true,
          message: 'Task updated successfully',
          severity: 'success'
        });
      }
      setTaskDialog({ open: false, task: null, mode: 'create' });
      navigate('/tasks');
      loadTasks();
    } catch (error) {
      setSnackbar({
        open: true,
        message: error || 'Failed to save task',
        severity: 'error'
      });
    }
  };

  const handleDeleteConfirm = async () => {
    try {
      console.log('🖱️ UI: Delete confirmation clicked for task:', deleteDialog.task.id);
      await dispatch(deleteTask(deleteDialog.task.id)).unwrap();
      console.log('✅ UI: Delete task dispatch successful');
      setSnackbar({
        open: true,
        message: 'Task deleted successfully',
        severity: 'success'
      });
      setDeleteDialog({ open: false, task: null });
      loadTasks();
    } catch (error) {
      console.error('❌ UI: Delete task failed:', error);
      setSnackbar({
        open: true,
        message: 'Failed to delete task',
        severity: 'error'
      });
    }
  };

  const handleAssignSubmit = async (assigneeId) => {
    try {
      await dispatch(assignTask({
        taskId: assignDialog.task.id,
        assigneeId
      })).unwrap();

      setSnackbar({
        open: true,
        message: 'Task assigned successfully',
        severity: 'success'
      });
      setAssignDialog({ open: false, task: null });
      loadTasks();
    } catch (error) {
      setSnackbar({
        open: true,
        message: 'Failed to assign task',
        severity: 'error'
      });
    }
  };

  const handleCommentSubmit = async (comment) => {
    try {
      await dispatch(addTaskComment({
        taskId: commentDialog.task.id,
        comment
      })).unwrap();

      setSnackbar({
        open: true,
        message: 'Comment added successfully',
        severity: 'success'
      });
      setCommentDialog({ open: false, task: null });
    } catch (error) {
      setSnackbar({
        open: true,
        message: 'Failed to add comment',
        severity: 'error'
      });
    }
  };

  const getPriorityColor = (priority) => {
    switch (priority) {
      case TASK_PRIORITY.URGENT:
        return 'error';
      case TASK_PRIORITY.HIGH:
        return 'warning';
      case TASK_PRIORITY.MEDIUM:
        return 'info';
      case TASK_PRIORITY.LOW:
        return 'success';
      default:
        return 'default';
    }
  };

  const getStatusColor = (status) => {
    switch (status) {
      case TASK_STATUS.COMPLETED:
        return 'success';
      case TASK_STATUS.IN_PROGRESS:
        return 'primary';
      case TASK_STATUS.PENDING:
        return 'warning';
      case TASK_STATUS.CANCELLED:
        return 'error';
      case TASK_STATUS.OVERDUE:
        return 'error';
      default:
        return 'default';
    }
  };

  const isOverdue = (dueDate) => {
    if (!dueDate) return false;
    return new Date(dueDate) < new Date();
  };

  return (
    <Box>
      {/* Header */}
      <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', mb: 4 }}>
        <Box>
          <Typography
            variant="h3"
            gutterBottom
            sx={{
              fontWeight: 700,
              background: 'linear-gradient(45deg, #4CAF50 30%, #81C784 90%)',
              WebkitBackgroundClip: 'text',
              WebkitTextFillColor: 'transparent',
              mb: 1,
            }}
          >
            Task Management
          </Typography>
          <Typography variant="body1" color="text.secondary" sx={{ fontSize: '1.1rem', fontWeight: 400 }}>
            Organize and track your barangay tasks efficiently
          </Typography>
        </Box>
        {hasPermission('task:create') && (
          <Button
            variant="contained"
            startIcon={<AddIcon />}
            onClick={handleCreateTask}
            sx={{
              borderRadius: '12px',
              px: 3,
              py: 1.5,
              fontSize: '0.875rem',
              fontWeight: 600,
              textTransform: 'none',
              boxShadow: '0 4px 12px rgba(76, 175, 80, 0.3)',
              '&:hover': {
                boxShadow: '0 6px 16px rgba(76, 175, 80, 0.4)',
                transform: 'translateY(-1px)',
              },
            }}
          >
            Create New Task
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
          borderRadius: '16px',
          border: '1px solid rgba(0, 0, 0, 0.08)',
          boxShadow: '0 2px 8px rgba(0, 0, 0, 0.04)',
        }}
      >
        <CardContent sx={{ p: 3 }}>
          <Box sx={{ display: 'flex', gap: 2, mb: 2 }}>
            <TextField
              fullWidth
              placeholder="Search tasks by title, description, or assignee..."
              value={searchQuery}
              onChange={handleSearchChange}
              sx={{
                '& .MuiOutlinedInput-root': {
                  borderRadius: '12px',
                  backgroundColor: 'rgba(0, 0, 0, 0.02)',
                  '&:hover': {
                    backgroundColor: 'rgba(0, 0, 0, 0.04)',
                  },
                  '&.Mui-focused': {
                    backgroundColor: 'rgba(0, 0, 0, 0.05)',
                  },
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
                borderRadius: '12px',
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
            <Box
              sx={{
                display: 'flex',
                gap: 2,
                mb: 2,
                p: 3,
                background: 'linear-gradient(135deg, #f8fafc 0%, #e2e8f0 100%)',
                borderRadius: '12px',
                border: '1px solid rgba(0, 0, 0, 0.06)',
              }}
            >
              <FormControl sx={{ minWidth: 150 }}>
                <InputLabel sx={{ fontWeight: 500 }}>Status</InputLabel>
                <Select
                  value={localFilters.status}
                  label="Status"
                  onChange={(e) => handleFilterChange('status', e.target.value)}
                  sx={{
                    borderRadius: '8px',
                    backgroundColor: 'rgba(255, 255, 255, 0.8)',
                  }}
                >
                  <MenuItem value="">All Status</MenuItem>
                  {Object.values(TASK_STATUS).map(status => (
                    <MenuItem key={status} value={status}>{status}</MenuItem>
                  ))}
                </Select>
              </FormControl>

              <FormControl sx={{ minWidth: 150 }}>
                <InputLabel sx={{ fontWeight: 500 }}>Priority</InputLabel>
                <Select
                  value={localFilters.priority}
                  label="Priority"
                  onChange={(e) => handleFilterChange('priority', e.target.value)}
                  sx={{
                    borderRadius: '8px',
                    backgroundColor: 'rgba(255, 255, 255, 0.8)',
                  }}
                >
                  <MenuItem value="">All Priorities</MenuItem>
                  {Object.values(TASK_PRIORITY).map(priority => (
                    <MenuItem key={priority} value={priority}>{priority}</MenuItem>
                  ))}
                </Select>
              </FormControl>

              <Box sx={{ display: 'flex', gap: 1, ml: 'auto' }}>
                <Button
                  variant="outlined"
                  onClick={clearFilters}
                  sx={{
                    borderRadius: '8px',
                    textTransform: 'none',
                    fontWeight: 500,
                  }}
                >
                  Clear
                </Button>
                <Button
                  variant="contained"
                  onClick={applyFilters}
                  sx={{
                    borderRadius: '8px',
                    textTransform: 'none',
                    fontWeight: 500,
                    background: 'linear-gradient(45deg, #4CAF50 30%, #81C784 90%)',
                    boxShadow: '0 4px 12px rgba(76, 175, 80, 0.3)',
                    '&:hover': {
                      background: 'linear-gradient(45deg, #45a049 30%, #66bb6a 90%)',
                      boxShadow: '0 6px 16px rgba(76, 175, 80, 0.4)',
                    },
                  }}
                >
                  Apply Filters
                </Button>
              </Box>
            </Box>
          )}
        </CardContent>
      </Card>

      {/* Tasks Table */}
      <TableContainer
        component={Paper}
        sx={{
          borderRadius: '16px',
          border: '1px solid rgba(0, 0, 0, 0.08)',
          boxShadow: '0 2px 8px rgba(0, 0, 0, 0.04)',
          overflow: 'hidden',
        }}
      >
        <Table>
          <TableHead>
            <TableRow sx={{ background: 'linear-gradient(135deg, #f8fafc 0%, #e2e8f0 100%)' }}>
              <TableCell sx={{ fontWeight: 600, fontSize: '0.875rem', color: 'text.primary', py: 2 }}>Task</TableCell>
              <TableCell sx={{ fontWeight: 600, fontSize: '0.875rem', color: 'text.primary', py: 2 }}>Assignee</TableCell>
              <TableCell sx={{ fontWeight: 600, fontSize: '0.875rem', color: 'text.primary', py: 2 }}>Priority</TableCell>
              <TableCell sx={{ fontWeight: 600, fontSize: '0.875rem', color: 'text.primary', py: 2 }}>Status</TableCell>
              <TableCell sx={{ fontWeight: 600, fontSize: '0.875rem', color: 'text.primary', py: 2 }}>Due Date</TableCell>
              <TableCell sx={{ fontWeight: 600, fontSize: '0.875rem', color: 'text.primary', py: 2 }}>Comments</TableCell>
              <TableCell align="center" sx={{ fontWeight: 600, fontSize: '0.875rem', color: 'text.primary', py: 2 }}>Actions</TableCell>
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
                  <TableCell>
                    <Box sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
                      <Skeleton variant="circular" width={24} height={24} />
                      <Skeleton variant="text" width={100} height={16} />
                    </Box>
                  </TableCell>
                  <TableCell><Skeleton variant="text" width={80} height={20} /></TableCell>
                  <TableCell><Skeleton variant="text" width={80} height={20} /></TableCell>
                  <TableCell><Skeleton variant="text" width={100} height={16} /></TableCell>
                  <TableCell><Skeleton variant="circular" width={20} height={20} /></TableCell>
                  <TableCell><Skeleton variant="circular" width={32} height={32} /></TableCell>
                </TableRow>
              ))
            ) : tasks && tasks.length > 0 ? (
              tasks.map((task) => (
                <TableRow
                  key={task.id}
                  hover
                  sx={{
                    '&:hover': {
                      backgroundColor: 'rgba(76, 175, 80, 0.04)',
                    },
                    transition: 'background-color 0.2s ease-in-out',
                  }}
                >
                  <TableCell>
                    <Box>
                      <Typography variant="subtitle2" sx={{ fontWeight: 600, color: 'text.primary' }}>
                        {task.title}
                      </Typography>
                      <Typography variant="body2" color="text.secondary" sx={{ mt: 0.5, fontSize: '0.8rem' }}>
                        {task.description?.substring(0, 100)}
                        {task.description?.length > 100 ? '...' : ''}
                      </Typography>
                    </Box>
                  </TableCell>
                  <TableCell>
                    {task.assignedTo ? (
                      <Box sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
                        <Avatar
                          sx={{
                            width: 28,
                            height: 28,
                            bgcolor: 'linear-gradient(45deg, #2196F3 30%, #21CBF3 90%)',
                            fontSize: '0.75rem',
                            fontWeight: 'medium',
                          }}
                        >
                          {task.assignedUser?.firstName?.[0]}{task.assignedUser?.lastName?.[0]}
                        </Avatar>
                        <Box>
                          <Typography variant="body2" sx={{ fontWeight: 500 }}>
                            {task.assignedUser?.firstName} {task.assignedUser?.lastName}
                          </Typography>
                          <Typography variant="caption" color="text.secondary">
                            Assigned
                          </Typography>
                        </Box>
                      </Box>
                    ) : (
                      <Chip
                        label="Unassigned"
                        size="small"
                        variant="outlined"
                        sx={{
                          borderRadius: '6px',
                          fontSize: '0.75rem',
                        }}
                      />
                    )}
                  </TableCell>
                  <TableCell>
                    <Chip
                      label={task.priority || 'medium'}
                      size="small"
                      color={getPriorityColor(task.priority)}
                      icon={<PriorityIcon />}
                      sx={{
                        borderRadius: '6px',
                        fontSize: '0.75rem',
                        fontWeight: 500,
                      }}
                    />
                  </TableCell>
                  <TableCell>
                    <Chip
                      label={task.status || 'pending'}
                      size="small"
                      color={getStatusColor(task.status)}
                      sx={{
                        borderRadius: '6px',
                        fontSize: '0.75rem',
                        fontWeight: 500,
                      }}
                    />
                  </TableCell>
                  <TableCell>
                    <Box sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
                      <ScheduleIcon sx={{ fontSize: 16, color: 'text.secondary' }} />
                      <Box>
                        <Typography variant="body2" sx={{ fontWeight: 500 }}>
                          {task.dueDate ? format(new Date(task.dueDate), 'MMM dd, yyyy') : 'No due date'}
                        </Typography>
                        {isOverdue(task.dueDate) && task.status !== TASK_STATUS.COMPLETED && (
                          <Typography variant="caption" color="error.main" sx={{ fontWeight: 500 }}>
                            Overdue
                          </Typography>
                        )}
                      </Box>
                    </Box>
                  </TableCell>
                  <TableCell>
                    <Box sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
                      <Badge
                        badgeContent={task.commentCount || 0}
                        color="primary"
                        sx={{
                          '& .MuiBadge-badge': {
                            fontSize: '0.75rem',
                            minWidth: '18px',
                            height: '18px',
                          },
                        }}
                      >
                        <CommentIcon sx={{ color: 'text.secondary' }} />
                      </Badge>
                      <Typography variant="caption" color="text.secondary">
                        Comments
                      </Typography>
                    </Box>
                  </TableCell>
                  <TableCell align="center">
                    <IconButton
                      size="small"
                      onClick={(e) => handleStatusMenuOpen(e, task)}
                      sx={{
                        borderRadius: '8px',
                        p: 1,
                        backgroundColor: 'rgba(0, 0, 0, 0.04)',
                        '&:hover': {
                          backgroundColor: 'rgba(33, 150, 243, 0.08)',
                        },
                      }}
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
                    No tasks found. Create your first task to get started!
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
          sx={{
            borderTop: '1px solid rgba(0, 0, 0, 0.08)',
            background: 'linear-gradient(135deg, #f8fafc 0%, #e2e8f0 100%)',
            '& .MuiTablePagination-toolbar': {
              px: 3,
              py: 2,
            },
            '& .MuiTablePagination-selectLabel, & .MuiTablePagination-displayedRows': {
              fontSize: '0.875rem',
              fontWeight: 500,
            },
          }}
        />
      </TableContainer>

      {/* Status Menu */}
      <Menu
        anchorEl={statusMenu.anchorEl}
        open={Boolean(statusMenu.anchorEl)}
        onClose={handleStatusMenuClose}
      >
        {hasPermission('task:update') && (
          <MenuItem onClick={() => handleEditTask(statusMenu.task)}>
            <EditIcon sx={{ mr: 1 }} />
            Edit Task
          </MenuItem>
        )}
        {hasPermission('task:assign') && (
          <MenuItem onClick={() => handleAssignTask(statusMenu.task)}>
            <AssignmentIcon sx={{ mr: 1 }} />
            Assign Task
          </MenuItem>
        )}
        <MenuItem onClick={() => handleAddComment(statusMenu.task)}>
          <CommentIcon sx={{ mr: 1 }} />
          Add Comment
        </MenuItem>
        <MenuItem onClick={() => handleStatusChange(TASK_STATUS.IN_PROGRESS)}>
          Mark In Progress
        </MenuItem>
        <MenuItem onClick={() => handleStatusChange(TASK_STATUS.COMPLETED)}>
          Mark Completed
        </MenuItem>
        {hasPermission('task:delete') && (
          <MenuItem onClick={() => handleDeleteTask(statusMenu.task)} sx={{ color: 'error.main' }}>
            <DeleteIcon sx={{ mr: 1 }} />
            Delete Task
          </MenuItem>
        )}
      </Menu>

      {/* Task Form Dialog */}
      <TaskFormDialog
        open={taskDialog.open}
        task={taskDialog.task}
        mode={taskDialog.mode}
        onClose={() => {
          setTaskDialog({ open: false, task: null, mode: 'create' });
          navigate('/tasks');
        }}
        onSubmit={handleTaskSubmit}
      />

      {/* Assign Task Dialog */}
      <AssignTaskDialog
        open={assignDialog.open}
        task={assignDialog.task}
        onClose={() => setAssignDialog({ open: false, task: null })}
        onSubmit={handleAssignSubmit}
      />

      {/* Comment Dialog */}
      <CommentDialog
        open={commentDialog.open}
        task={commentDialog.task}
        onClose={() => setCommentDialog({ open: false, task: null })}
        onSubmit={handleCommentSubmit}
      />

      {/* Delete Confirmation Dialog */}
      <Dialog
        open={deleteDialog.open}
        onClose={() => setDeleteDialog({ open: false, task: null })}
      >
        <DialogTitle>Delete Task</DialogTitle>
        <DialogContent>
          <Typography>
            Are you sure you want to delete task "{deleteDialog.task?.title}"?
            This action cannot be undone.
          </Typography>
        </DialogContent>
        <DialogActions>
          <Button onClick={() => setDeleteDialog({ open: false, task: null })}>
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

// Task Form Dialog Component
const TaskFormDialog = ({ open, task, mode, onClose, onSubmit }) => {
  const [formData, setFormData] = useState({
    title: '',
    description: '',
    priority: 'medium',
    status: 'pending',
    dueDate: '',
    assignedTo: '',
  });

  const [errors, setErrors] = useState({});
  const [isSubmitting, setIsSubmitting] = useState(false);

  useEffect(() => {
    if (task && mode === 'edit') {
      setFormData({
        title: task.title || '',
        description: task.description || '',
        priority: task.priority || 'medium',
        status: task.status || 'pending',
        dueDate: task.dueDate ? format(new Date(task.dueDate), 'yyyy-MM-dd') : '',
        assignedTo: task.assignedTo || '',
      });
    } else {
      setFormData({
        title: '',
        description: '',
        priority: 'medium',
        status: 'pending',
        dueDate: '',
        assignedTo: '',
      });
    }
    setErrors({});
  }, [task, mode]);

  const handleChange = (field, value) => {
    setFormData(prev => ({ ...prev, [field]: value }));
    if (errors[field]) {
      setErrors(prev => ({ ...prev, [field]: '' }));
    }
  };

  const validateForm = () => {
    const newErrors = {};

    if (!formData.title.trim()) {
      newErrors.title = 'Title is required';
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
      const submitData = {
        ...formData,
        dueDate: formData.dueDate ? new Date(formData.dueDate) : null,
      };
      await onSubmit(submitData);
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <Dialog open={open} onClose={onClose} maxWidth="sm" fullWidth>
      <DialogTitle>
        {mode === 'create' ? 'Create New Task' : 'Edit Task'}
      </DialogTitle>
      <DialogContent>
        <Grid container spacing={2} sx={{ mt: 1 }}>
          <Grid item xs={12}>
            <TextField
              fullWidth
              label="Title"
              value={formData.title}
              onChange={(e) => handleChange('title', e.target.value)}
              error={!!errors.title}
              helperText={errors.title}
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
            <FormControl fullWidth error={!!errors.priority}>
              <InputLabel>Priority</InputLabel>
              <Select
                value={formData.priority}
                label="Priority"
                onChange={(e) => handleChange('priority', e.target.value)}
              >
                {Object.values(TASK_PRIORITY).map(priority => (
                  <MenuItem key={priority} value={priority}>{priority}</MenuItem>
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
                {Object.values(TASK_STATUS).map(status => (
                  <MenuItem key={status} value={status}>{status}</MenuItem>
                ))}
              </Select>
            </FormControl>
          </Grid>
          <Grid item xs={12}>
            <TextField
              fullWidth
              type="date"
              label="Due Date"
              value={formData.dueDate}
              onChange={(e) => handleChange('dueDate', e.target.value)}
              InputLabelProps={{ shrink: true }}
            />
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

// Assign Task Dialog Component
const AssignTaskDialog = ({ open, task, onClose, onSubmit }) => {
  const [selectedUser, setSelectedUser] = useState('');

  const handleSubmit = () => {
    if (selectedUser) {
      onSubmit(selectedUser);
    }
  };

  return (
    <Dialog open={open} onClose={onClose}>
      <DialogTitle>Assign Task</DialogTitle>
      <DialogContent>
        <Typography variant="body2" sx={{ mb: 2 }}>
          Assign "{task?.title}" to:
        </Typography>
        <FormControl fullWidth>
          <InputLabel>Select User</InputLabel>
          <Select
            value={selectedUser}
            label="Select User"
            onChange={(e) => setSelectedUser(e.target.value)}
          >
            <MenuItem value="">Select a user...</MenuItem>
            <MenuItem value="user1">John Doe</MenuItem>
            <MenuItem value="user2">Jane Smith</MenuItem>
            <MenuItem value="user3">Mike Johnson</MenuItem>
          </Select>
        </FormControl>
      </DialogContent>
      <DialogActions>
        <Button onClick={onClose}>Cancel</Button>
        <Button onClick={handleSubmit} variant="contained" disabled={!selectedUser}>
          Assign
        </Button>
      </DialogActions>
    </Dialog>
  );
};

// Comment Dialog Component
const CommentDialog = ({ open, task, onClose, onSubmit }) => {
  const [comment, setComment] = useState('');

  const handleSubmit = () => {
    if (comment.trim()) {
      onSubmit(comment.trim());
      setComment('');
    }
  };

  return (
    <Dialog open={open} onClose={onClose}>
      <DialogTitle>Add Comment</DialogTitle>
      <DialogContent>
        <Typography variant="body2" sx={{ mb: 2 }}>
          Add a comment to "{task?.title}":
        </Typography>
        <TextField
          fullWidth
          multiline
          rows={3}
          placeholder="Enter your comment..."
          value={comment}
          onChange={(e) => setComment(e.target.value)}
        />
      </DialogContent>
      <DialogActions>
        <Button onClick={onClose}>Cancel</Button>
        <Button onClick={handleSubmit} variant="contained" disabled={!comment.trim()}>
          Add Comment
        </Button>
      </DialogActions>
    </Dialog>
  );
};

export default Tasks;