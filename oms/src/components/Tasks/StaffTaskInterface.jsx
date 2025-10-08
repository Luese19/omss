import React, { useState, useEffect } from 'react';
import {
  Card,
  CardContent,
  Typography,
  Box,
  Button,
  Chip,
  Table,
  TableBody,
  TableCell,
  TableContainer,
  TableHead,
  TableRow,
  Paper,
  Dialog,
  DialogTitle,
  DialogContent,
  DialogActions,
  TextField,
  LinearProgress,
  IconButton,
  Tooltip,
  Alert,
  Grid,
  FormControl,
  InputLabel,
  Select,
  MenuItem
} from '@mui/material';
import {
  Assignment as TaskIcon,
  PlayArrow as StartIcon,
  Send as SubmitIcon,
  CheckCircle as CompleteIcon,
  Schedule as ScheduleIcon,
  AttachFile as AttachIcon,
  Edit as EditIcon,
  Visibility as ViewIcon,
  CloudUpload as UploadIcon,
  Error as AlertIcon
} from '@mui/icons-material';
import { useDispatch, useSelector } from 'react-redux';
import { fetchMyTasks, updateTaskProgress, submitTaskForReview } from '../../store/slices/taskSlice';

const StaffTaskInterface = ({ currentUser }) => {
  const dispatch = useDispatch();
  const { myTasks, isLoading } = useSelector(state => state.tasks);

  const [selectedTask, setSelectedTask] = useState(null);
  const [progressDialog, setProgressDialog] = useState(false);
  const [submitDialog, setSubmitDialog] = useState(false);
  const [progressData, setProgressData] = useState({
    progress: 0,
    notes: ''
  });
  const [submitData, setSubmitData] = useState({
    files: [],
    notes: ''
  });

  useEffect(() => {
    if (currentUser?.uid) {
      dispatch(fetchMyTasks(currentUser.uid));
    }
  }, [currentUser, dispatch]);

  const getStatusColor = (status) => {
    switch (status?.toLowerCase()) {
      case 'assigned':
        return 'warning';
      case 'in progress':
      case 'in_progress':
        return 'info';
      case 'submitted for review':
      case 'submitted_for_review':
        return 'secondary';
      case 'approved':
        return 'success';
      case 'completed':
        return 'success';
      case 'rejected':
        return 'error';
      default:
        return 'default';
    }
  };

  const getPriorityColor = (priority) => {
    switch (priority?.toLowerCase()) {
      case 'urgent':
        return 'error';
      case 'high':
        return 'warning';
      case 'medium':
        return 'info';
      case 'low':
        return 'success';
      default:
        return 'default';
    }
  };

  const handleStartTask = (task) => {
    dispatch(updateTaskProgress({
      taskId: task.id,
      progress: 10,
      notes: 'Task started'
    }));
  };

  const handleUpdateProgress = (task) => {
    setSelectedTask(task);
    setProgressData({
      progress: task.progress || 0,
      notes: ''
    });
    setProgressDialog(true);
  };

  const handleSubmitForReview = (task) => {
    setSelectedTask(task);
    setSubmitData({
      files: task.submittedFiles || [],
      notes: ''
    });
    setSubmitDialog(true);
  };

  const handleProgressSubmit = () => {
    if (selectedTask) {
      dispatch(updateTaskProgress({
        taskId: selectedTask.id,
        progress: progressData.progress,
        notes: progressData.notes
      }));
    }
    setProgressDialog(false);
    setSelectedTask(null);
  };

  const handleSubmitForReviewConfirm = () => {
    if (selectedTask) {
      dispatch(submitTaskForReview({
        taskId: selectedTask.id,
        submittedFiles: submitData.files,
        notes: submitData.notes
      }));
    }
    setSubmitDialog(false);
    setSelectedTask(null);
  };

  const formatDate = (dateString) => {
    if (!dateString) return 'Not set';
    return new Date(dateString).toLocaleDateString('en-US', {
      year: 'numeric',
      month: 'short',
      day: 'numeric'
    });
  };

  const isOverdue = (dueDate) => {
    if (!dueDate) return false;
    return new Date(dueDate) < new Date();
  };

  return (
    <Box>
      {/* Task Statistics */}
      <Grid container spacing={3} sx={{ mb: 4 }}>
        <Grid item xs={12} sm={6} md={3}>
          <Card sx={{ background: 'linear-gradient(135deg, #667eea 0%, #764ba2 100%)', color: 'white' }}>
            <CardContent>
              <Box sx={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
                <Box>
                  <Typography variant="h4" component="div">
                    {myTasks.filter(task => task.status === 'Assigned').length}
                  </Typography>
                  <Typography variant="body2" sx={{ opacity: 0.9 }}>
                    Assigned Tasks
                  </Typography>
                </Box>
                <TaskIcon sx={{ fontSize: 40, opacity: 0.8 }} />
              </Box>
            </CardContent>
          </Card>
        </Grid>

        <Grid item xs={12} sm={6} md={3}>
          <Card sx={{ background: 'linear-gradient(135deg, #f093fb 0%, #f5576c 100%)', color: 'white' }}>
            <CardContent>
              <Box sx={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
                <Box>
                  <Typography variant="h4" component="div">
                    {myTasks.filter(task => task.status === 'In Progress' || task.status === 'In_Progress').length}
                  </Typography>
                  <Typography variant="body2" sx={{ opacity: 0.9 }}>
                    In Progress
                  </Typography>
                </Box>
                <ScheduleIcon sx={{ fontSize: 40, opacity: 0.8 }} />
              </Box>
            </CardContent>
          </Card>
        </Grid>

        <Grid item xs={12} sm={6} md={3}>
          <Card sx={{ background: 'linear-gradient(135deg, #4facfe 0%, #00f2fe 100%)', color: 'white' }}>
            <CardContent>
              <Box sx={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
                <Box>
                  <Typography variant="h4" component="div">
                    {myTasks.filter(task => task.status === 'Submitted for Review' || task.status === 'Submitted_for_Review').length}
                  </Typography>
                  <Typography variant="body2" sx={{ opacity: 0.9 }}>
                    Under Review
                  </Typography>
                </Box>
                <ViewIcon sx={{ fontSize: 40, opacity: 0.8 }} />
              </Box>
            </CardContent>
          </Card>
        </Grid>

        <Grid item xs={12} sm={6} md={3}>
          <Card sx={{ background: 'linear-gradient(135deg, #43e97b 0%, #38f9d7 100%)', color: 'white' }}>
            <CardContent>
              <Box sx={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
                <Box>
                  <Typography variant="h4" component="div">
                    {myTasks.filter(task => isOverdue(task.dueDate) && task.status !== 'Completed').length}
                  </Typography>
                  <Typography variant="body2" sx={{ opacity: 0.9 }}>
                    Overdue Tasks
                  </Typography>
                </Box>
                <AlertIcon sx={{ fontSize: 40, opacity: 0.8 }} />
              </Box>
            </CardContent>
          </Card>
        </Grid>
      </Grid>

      {/* My Tasks Table */}
      <Card>
        <CardContent>
          <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', mb: 2 }}>
            <Typography variant="h6">My Assigned Tasks</Typography>
            <Chip label={`${myTasks.length} tasks`} color="primary" variant="outlined" />
          </Box>

          {myTasks.length === 0 ? (
            <Alert severity="info">
              No tasks assigned to you yet. Tasks assigned by your department manager will appear here.
            </Alert>
          ) : (
            <TableContainer>
              <Table>
                <TableHead>
                  <TableRow>
                    <TableCell>Task</TableCell>
                    <TableCell>Priority</TableCell>
                    <TableCell>Status</TableCell>
                    <TableCell>Progress</TableCell>
                    <TableCell>Due Date</TableCell>
                    <TableCell>Actions</TableCell>
                  </TableRow>
                </TableHead>
                <TableBody>
                  {myTasks.map((task) => (
                    <TableRow key={task.id} sx={{ '&:hover': { backgroundColor: 'grey.50' } }}>
                      <TableCell>
                        <Box>
                          <Typography variant="subtitle2">{task.title}</Typography>
                          <Typography variant="caption" color="text.secondary">
                            {task.taskNumber}
                          </Typography>
                        </Box>
                      </TableCell>
                      <TableCell>
                        <Chip
                          label={task.priority || 'Medium'}
                          color={getPriorityColor(task.priority)}
                          size="small"
                        />
                      </TableCell>
                      <TableCell>
                        <Chip
                          label={task.status?.replace('_', ' ') || 'Assigned'}
                          color={getStatusColor(task.status)}
                          size="small"
                        />
                      </TableCell>
                      <TableCell>
                        <Box sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
                          <Box sx={{ width: 60 }}>
                            <LinearProgress
                              variant="determinate"
                              value={task.progress || 0}
                              sx={{
                                height: 6,
                                borderRadius: 3,
                                backgroundColor: 'grey.200'
                              }}
                            />
                          </Box>
                          <Typography variant="body2">{task.progress || 0}%</Typography>
                        </Box>
                      </TableCell>
                      <TableCell>
                        <Typography variant="body2">
                          {formatDate(task.dueDate)}
                        </Typography>
                        {isOverdue(task.dueDate) && task.status !== 'Completed' && (
                          <Typography variant="caption" color="error">
                            Overdue
                          </Typography>
                        )}
                      </TableCell>
                      <TableCell>
                        <Box sx={{ display: 'flex', gap: 0.5 }}>
                          {task.status === 'Assigned' && (
                            <Tooltip title="Start Task">
                              <IconButton
                                size="small"
                                color="primary"
                                onClick={() => handleStartTask(task)}
                              >
                                <StartIcon />
                              </IconButton>
                            </Tooltip>
                          )}

                          {(task.status === 'In Progress' || task.status === 'In_Progress') && (
                            <Tooltip title="Update Progress">
                              <IconButton
                                size="small"
                                color="info"
                                onClick={() => handleUpdateProgress(task)}
                              >
                                <EditIcon />
                              </IconButton>
                            </Tooltip>
                          )}

                          {task.status === 'In Progress' && task.progress >= 80 && (
                            <Tooltip title="Submit for Review">
                              <IconButton
                                size="small"
                                color="success"
                                onClick={() => handleSubmitForReview(task)}
                              >
                                <SubmitIcon />
                              </IconButton>
                            </Tooltip>
                          )}

                          <Tooltip title="View Details">
                            <IconButton size="small">
                              <ViewIcon />
                            </IconButton>
                          </Tooltip>
                        </Box>
                      </TableCell>
                    </TableRow>
                  ))}
                </TableBody>
              </Table>
            </TableContainer>
          )}
        </CardContent>
      </Card>

      {/* Progress Update Dialog */}
      <Dialog open={progressDialog} onClose={() => setProgressDialog(false)} maxWidth="sm" fullWidth>
        <DialogTitle>Update Task Progress</DialogTitle>
        <DialogContent>
          <Box sx={{ pt: 2 }}>
            <Typography variant="body2" gutterBottom>
              Task: {selectedTask?.title}
            </Typography>

            <FormControl fullWidth sx={{ mt: 2 }}>
              <InputLabel>Progress (%)</InputLabel>
              <Select
                value={progressData.progress}
                onChange={(e) => setProgressData(prev => ({ ...prev, progress: e.target.value }))}
                label="Progress (%)"
              >
                <MenuItem value={10}>10% - Just Started</MenuItem>
                <MenuItem value={25}>25% - Initial Work Done</MenuItem>
                <MenuItem value={50}>50% - Halfway Complete</MenuItem>
                <MenuItem value={75}>75% - Almost Done</MenuItem>
                <MenuItem value={90}>90% - Final Touches</MenuItem>
              </Select>
            </FormControl>

            <TextField
              fullWidth
              multiline
              rows={3}
              label="Progress Notes"
              value={progressData.notes}
              onChange={(e) => setProgressData(prev => ({ ...prev, notes: e.target.value }))}
              sx={{ mt: 2 }}
              placeholder="Describe what you've accomplished..."
            />
          </Box>
        </DialogContent>
        <DialogActions>
          <Button onClick={() => setProgressDialog(false)}>Cancel</Button>
          <Button onClick={handleProgressSubmit} variant="contained">
            Update Progress
          </Button>
        </DialogActions>
      </Dialog>

      {/* Submit for Review Dialog */}
      <Dialog open={submitDialog} onClose={() => setSubmitDialog(false)} maxWidth="md" fullWidth>
        <DialogTitle>Submit Task for Review</DialogTitle>
        <DialogContent>
          <Box sx={{ pt: 2 }}>
            <Typography variant="body2" gutterBottom>
              Task: {selectedTask?.title}
            </Typography>

            <Alert severity="info" sx={{ mt: 2, mb: 2 }}>
              Make sure all required work is completed before submitting for review.
            </Alert>

            <TextField
              fullWidth
              multiline
              rows={3}
              label="Submission Notes"
              value={submitData.notes}
              onChange={(e) => setSubmitData(prev => ({ ...prev, notes: e.target.value }))}
              placeholder="Add any notes for your supervisor..."
              sx={{ mt: 2 }}
            />

            <Box sx={{ mt: 2 }}>
              <Typography variant="subtitle2" gutterBottom>
                Attached Files:
              </Typography>
              {submitData.files.length === 0 ? (
                <Typography variant="body2" color="text.secondary">
                  No files attached yet
                </Typography>
              ) : (
                <Box sx={{ display: 'flex', gap: 1, flexWrap: 'wrap' }}>
                  {submitData.files.map((file, index) => (
                    <Chip key={index} label={file.name} variant="outlined" />
                  ))}
                </Box>
              )}
            </Box>
          </Box>
        </DialogContent>
        <DialogActions>
          <Button onClick={() => setSubmitDialog(false)}>Cancel</Button>
          <Button onClick={handleSubmitForReviewConfirm} variant="contained" color="success">
            Submit for Review
          </Button>
        </DialogActions>
      </Dialog>
    </Box>
  );
};

export default StaffTaskInterface;