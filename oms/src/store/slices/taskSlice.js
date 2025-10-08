import { createSlice, createAsyncThunk } from '@reduxjs/toolkit';
import { taskAPI } from '../../services/api';
import { dbUtils, collections } from '../../services/firebase';

// Helper function to transform Firestore Timestamp objects to serializable values
const transformTaskForRedux = (task) => {
  if (!task) return task;

  const transformedTask = { ...task };

  // Convert Firestore Timestamp objects to ISO strings for Redux serialization
  if (transformedTask.dueDate && typeof transformedTask.dueDate.toDate === 'function') {
    transformedTask.dueDate = transformedTask.dueDate.toDate().toISOString();
  }

  if (transformedTask.createdAt && typeof transformedTask.createdAt.toDate === 'function') {
    transformedTask.createdAt = transformedTask.createdAt.toDate().toISOString();
  }

  if (transformedTask.updatedAt && typeof transformedTask.updatedAt.toDate === 'function') {
    transformedTask.updatedAt = transformedTask.updatedAt.toDate().toISOString();
  }

  if (transformedTask.lastActivity && typeof transformedTask.lastActivity.toDate === 'function') {
    transformedTask.lastActivity = transformedTask.lastActivity.toDate().toISOString();
  }

  // Handle nested objects like assignedUser if they exist
  if (transformedTask.assignedUser) {
    transformedTask.assignedUser = transformTaskForRedux(transformedTask.assignedUser);
  }

  return transformedTask;
};

// Initial state
const initialState = {
  tasks: [],
  currentTask: null,
  myTasks: [], // Tasks assigned to current user
  createdTasks: [], // Tasks created by current user
  isLoading: false,
  error: null,
  totalCount: 0,
  currentPage: 1,
  filters: {},
  sortBy: 'createdAt',
  sortOrder: 'desc',
  // Enhanced task management state
  taskTemplates: [],
  departmentStaff: [],
  taskStats: {
    assigned: 0,
    inProgress: 0,
    submitted: 0,
    approved: 0,
    completed: 0,
    overdue: 0
  }
};

// Async thunks
export const fetchTasks = createAsyncThunk(
  'tasks/fetchTasks',
  async ({ page = 1, limit = 10, filters = {}, sortBy = 'createdAt', sortOrder = 'desc' }, { rejectWithValue, getState }) => {
    try {
      // Get current user from auth state for role-based filtering
      const state = getState();
      const currentUser = state.auth.user;
      
      const response = await taskAPI.getTasks({ page, limit, filters, sortBy, sortOrder, currentUser });
      return {
        tasks: response.data.tasks,
        totalCount: response.data.totalCount,
        currentPage: page,
        filters,
        sortBy,
        sortOrder,
      };
    } catch (error) {
      return rejectWithValue(error.response?.data?.message || 'Failed to fetch tasks');
    }
  }
);

export const fetchTaskById = createAsyncThunk(
  'tasks/fetchTaskById',
  async (taskId, { rejectWithValue }) => {
    try {
      const response = await taskAPI.getTaskById(taskId);
      return response.data;
    } catch (error) {
      return rejectWithValue(error.response?.data?.message || 'Failed to fetch task');
    }
  }
);

export const createTask = createAsyncThunk(
  'tasks/createTask',
  async (taskData, { rejectWithValue }) => {
    try {
      const response = await taskAPI.createTask(taskData);
      return response.data;
    } catch (error) {
      return rejectWithValue(error.response?.data?.message || 'Failed to create task');
    }
  }
);

export const updateTask = createAsyncThunk(
  'tasks/updateTask',
  async ({ taskId, taskData }, { rejectWithValue }) => {
    try {
      const response = await taskAPI.updateTask(taskId, taskData);
      return response.data;
    } catch (error) {
      return rejectWithValue(error.response?.data?.message || 'Failed to update task');
    }
  }
);

export const deleteTask = createAsyncThunk(
  'tasks/deleteTask',
  async (taskId, { rejectWithValue }) => {
    try {
      console.log('🚀 Redux: Dispatching delete task action for:', taskId);
      const result = await taskAPI.deleteTask(taskId);
      console.log('✅ Redux: Delete task successful, returned:', result);
      return result;
    } catch (error) {
      console.error('❌ Redux: Delete task failed:', error);
      return rejectWithValue(error.response?.data?.message || error.message || 'Failed to delete task');
    }
  }
);

export const assignTask = createAsyncThunk(
  'tasks/assignTask',
  async ({ taskId, assigneeId }, { rejectWithValue }) => {
    try {
      const response = await taskAPI.assignTask(taskId, assigneeId);
      return response.data;
    } catch (error) {
      return rejectWithValue(error.response?.data?.message || 'Failed to assign task');
    }
  }
);

export const updateTaskStatus = createAsyncThunk(
  'tasks/updateTaskStatus',
  async ({ taskId, status }, { rejectWithValue }) => {
    try {
      const response = await taskAPI.updateTaskStatus(taskId, status);
      return { taskId, status: response.data.status };
    } catch (error) {
      return rejectWithValue(error.response?.data?.message || 'Failed to update task status');
    }
  }
);

export const addTaskComment = createAsyncThunk(
  'tasks/addTaskComment',
  async ({ taskId, comment }, { rejectWithValue }) => {
    try {
      const response = await taskAPI.addTaskComment(taskId, comment);
      return response.data;
    } catch (error) {
      return rejectWithValue(error.response?.data?.message || 'Failed to add comment');
    }
  }
);

// Enhanced task management features for department managers and staff

// Create task with assignment (for managers)
export const createAndAssignTask = createAsyncThunk(
  'tasks/createAndAssignTask',
  async ({ taskData, assignedTo }, { rejectWithValue }) => {
    try {
      const taskNumber = `TSK-${new Date().getFullYear()}-${String(Date.now()).slice(-6)}`;
      const fullTaskData = {
        ...taskData,
        taskNumber,
        assignedTo,
        status: 'Assigned',
        createdAt: new Date().toISOString(),
        updatedAt: new Date().toISOString()
      };

      const response = await taskAPI.createTask(fullTaskData);
      return { ...response.data, assignedTo };
    } catch (error) {
      return rejectWithValue(error.response?.data?.message || 'Failed to create and assign task');
    }
  }
);

// Submit task for review (for staff)
export const submitTaskForReview = createAsyncThunk(
  'tasks/submitTaskForReview',
  async ({ taskId, submittedFiles, notes }, { rejectWithValue }) => {
    try {
      const response = await taskAPI.updateTask(taskId, {
        status: 'Submitted for Review',
        submittedFiles,
        submittedAt: new Date().toISOString(),
        notes,
        updatedAt: new Date().toISOString()
      });
      return response.data;
    } catch (error) {
      return rejectWithValue(error.response?.data?.message || 'Failed to submit task for review');
    }
  }
);

// Review and approve task (for managers)
export const reviewTask = createAsyncThunk(
  'tasks/reviewTask',
  async ({ taskId, status, reviewNotes, reviewedBy }, { rejectWithValue }) => {
    try {
      const updateData = {
        status,
        reviewNotes,
        reviewedBy,
        reviewedAt: new Date().toISOString(),
        updatedAt: new Date().toISOString()
      };

      if (status === 'Completed') {
        updateData.completedAt = new Date().toISOString();
      }

      const response = await taskAPI.updateTask(taskId, updateData);
      return response.data;
    } catch (error) {
      return rejectWithValue(error.response?.data?.message || 'Failed to review task');
    }
  }
);

// Get tasks assigned to user (for staff)
export const fetchMyTasks = createAsyncThunk(
  'tasks/fetchMyTasks',
  async (userId, { rejectWithValue }) => {
    try {
      const response = await taskAPI.getTasksByAssignee(userId);
      return response.data;
    } catch (error) {
      return rejectWithValue(error.response?.data?.message || 'Failed to fetch my tasks');
    }
  }
);

// Get tasks created by user (for managers)
export const fetchTasksICreated = createAsyncThunk(
  'tasks/fetchTasksICreated',
  async (userId, { rejectWithValue }) => {
    try {
      const response = await taskAPI.getTasksByCreator(userId);
      return response.data;
    } catch (error) {
      return rejectWithValue(error.response?.data?.message || 'Failed to fetch tasks I created');
    }
  }
);

// Update task progress (for staff)
export const updateTaskProgress = createAsyncThunk(
  'tasks/updateTaskProgress',
  async ({ taskId, progress, notes }, { rejectWithValue }) => {
    try {
      const response = await taskAPI.updateTask(taskId, {
        progress,
        notes,
        status: 'In Progress',
        updatedAt: new Date().toISOString()
      });
      return response.data;
    } catch (error) {
      return rejectWithValue(error.response?.data?.message || 'Failed to update task progress');
    }
  }
);

// Task slice
const taskSlice = createSlice({
  name: 'tasks',
  initialState,
  reducers: {
    clearError: (state) => {
      state.error = null;
    },
    clearCurrentTask: (state) => {
      state.currentTask = null;
    },
    setFilters: (state, action) => {
      state.filters = action.payload;
    },
    setSorting: (state, action) => {
      state.sortBy = action.payload.sortBy;
      state.sortOrder = action.payload.sortOrder;
    },
    clearTasks: (state) => {
      state.tasks = [];
      state.totalCount = 0;
      state.currentPage = 1;
    },
    // Enhanced task management reducers
    setTaskTemplates: (state, action) => {
      state.taskTemplates = action.payload;
    },
    setDepartmentStaff: (state, action) => {
      state.departmentStaff = action.payload;
    },
    updateTaskStats: (state, action) => {
      state.taskStats = { ...state.taskStats, ...action.payload };
    },
    clearMyTasks: (state) => {
      state.myTasks = [];
    },
    clearCreatedTasks: (state) => {
      state.createdTasks = [];
    },
  },
  extraReducers: (builder) => {
    builder
      // Fetch tasks
      .addCase(fetchTasks.pending, (state) => {
        state.isLoading = true;
        state.error = null;
      })
      .addCase(fetchTasks.fulfilled, (state, action) => {
        // Transform tasks to ensure all Firestore Timestamp objects are serializable
        state.tasks = action.payload.tasks.map(transformTaskForRedux);
        state.totalCount = action.payload.totalCount;
        state.currentPage = action.payload.currentPage;
        state.filters = action.payload.filters;
        state.sortBy = action.payload.sortBy;
        state.sortOrder = action.payload.sortOrder;
        state.isLoading = false;
        state.error = null;
      })
      .addCase(fetchTasks.rejected, (state, action) => {
        state.isLoading = false;
        state.error = action.payload;
      })

      // Fetch task by ID
      .addCase(fetchTaskById.pending, (state) => {
        state.isLoading = true;
        state.error = null;
      })
      .addCase(fetchTaskById.fulfilled, (state, action) => {
        // Transform the current task to ensure it's serializable
        state.currentTask = transformTaskForRedux(action.payload);
        state.isLoading = false;
        state.error = null;
      })
      .addCase(fetchTaskById.rejected, (state, action) => {
        state.isLoading = false;
        state.error = action.payload;
      })

      // Create task
      .addCase(createTask.pending, (state) => {
        state.isLoading = true;
        state.error = null;
      })
      .addCase(createTask.fulfilled, (state, action) => {
        // Transform the new task to ensure it's serializable
        const transformedTask = transformTaskForRedux(action.payload);
        state.tasks.unshift(transformedTask);
        state.totalCount += 1;
        state.isLoading = false;
        state.error = null;
      })
      .addCase(createTask.rejected, (state, action) => {
        state.isLoading = false;
        state.error = action.payload;
      })

      // Update task
      .addCase(updateTask.pending, (state) => {
        state.isLoading = true;
        state.error = null;
      })
      .addCase(updateTask.fulfilled, (state, action) => {
        // Transform the updated task to ensure it's serializable
        const updatedTask = transformTaskForRedux(action.payload);
        const index = state.tasks.findIndex(task => task.id === updatedTask.id);
        if (index !== -1) {
          state.tasks[index] = updatedTask;
        }
        if (state.currentTask && state.currentTask.id === updatedTask.id) {
          state.currentTask = updatedTask;
        }
        state.isLoading = false;
        state.error = null;
      })
      .addCase(updateTask.rejected, (state, action) => {
        state.isLoading = false;
        state.error = action.payload;
      })

      // Delete task
      .addCase(deleteTask.pending, (state) => {
        console.log('⏳ Redux: Delete task pending');
        state.isLoading = true;
        state.error = null;
      })
      .addCase(deleteTask.fulfilled, (state, action) => {
        console.log('✅ Redux: Delete task fulfilled, removing task:', action.payload);
        const initialCount = state.tasks.length;
        state.tasks = state.tasks.filter(task => task.id !== action.payload);
        state.totalCount -= 1;
        console.log(`📊 Redux: Removed task from state. Tasks before: ${initialCount}, after: ${state.tasks.length}`);
        state.isLoading = false;
        state.error = null;
      })
      .addCase(deleteTask.rejected, (state, action) => {
        console.error('❌ Redux: Delete task rejected:', action.payload);
        state.isLoading = false;
        state.error = action.payload;
      })

      // Assign task
      .addCase(assignTask.fulfilled, (state, action) => {
        // Transform the updated task to ensure it's serializable
        const updatedTask = transformTaskForRedux(action.payload);
        const index = state.tasks.findIndex(task => task.id === updatedTask.id);
        if (index !== -1) {
          state.tasks[index] = updatedTask;
        }
        if (state.currentTask && state.currentTask.id === updatedTask.id) {
          state.currentTask = updatedTask;
        }
      })

      // Update task status
      .addCase(updateTaskStatus.fulfilled, (state, action) => {
        const { taskId, status } = action.payload;
        const task = state.tasks.find(t => t.id === taskId);
        if (task) {
          task.status = status;
        }
        if (state.currentTask && state.currentTask.id === taskId) {
          state.currentTask.status = status;
        }
      })

      // Add comment
      .addCase(addTaskComment.fulfilled, (state, action) => {
        if (state.currentTask && state.currentTask.id === action.payload.taskId) {
          if (!state.currentTask.comments) {
            state.currentTask.comments = [];
          }
          state.currentTask.comments.push(action.payload.comment);
        }
      })

      // Create and assign task
      .addCase(createAndAssignTask.pending, (state) => {
        state.isLoading = true;
        state.error = null;
      })
      .addCase(createAndAssignTask.fulfilled, (state, action) => {
        const transformedTask = transformTaskForRedux(action.payload);
        state.tasks.unshift(transformedTask);
        state.totalCount += 1;
        state.isLoading = false;
        state.error = null;
      })
      .addCase(createAndAssignTask.rejected, (state, action) => {
        state.isLoading = false;
        state.error = action.payload;
      })

      // Submit task for review
      .addCase(submitTaskForReview.fulfilled, (state, action) => {
        const updatedTask = transformTaskForRedux(action.payload);
        const index = state.tasks.findIndex(task => task.id === updatedTask.id);
        if (index !== -1) {
          state.tasks[index] = updatedTask;
        }
        if (state.currentTask && state.currentTask.id === updatedTask.id) {
          state.currentTask = updatedTask;
        }
        // Update my tasks if this task is assigned to current user
        const myTaskIndex = state.myTasks.findIndex(task => task.id === updatedTask.id);
        if (myTaskIndex !== -1) {
          state.myTasks[myTaskIndex] = updatedTask;
        }
      })

      // Review task
      .addCase(reviewTask.fulfilled, (state, action) => {
        const updatedTask = transformTaskForRedux(action.payload);
        const index = state.tasks.findIndex(task => task.id === updatedTask.id);
        if (index !== -1) {
          state.tasks[index] = updatedTask;
        }
        if (state.currentTask && state.currentTask.id === updatedTask.id) {
          state.currentTask = updatedTask;
        }
        // Update created tasks if this task was created by current user
        const createdTaskIndex = state.createdTasks.findIndex(task => task.id === updatedTask.id);
        if (createdTaskIndex !== -1) {
          state.createdTasks[createdTaskIndex] = updatedTask;
        }
      })

      // Fetch my tasks
      .addCase(fetchMyTasks.fulfilled, (state, action) => {
        state.myTasks = action.payload.map(transformTaskForRedux);
      })

      // Fetch tasks I created
      .addCase(fetchTasksICreated.fulfilled, (state, action) => {
        state.createdTasks = action.payload.map(transformTaskForRedux);
      })

      // Update task progress
      .addCase(updateTaskProgress.fulfilled, (state, action) => {
        const updatedTask = transformTaskForRedux(action.payload);
        const index = state.tasks.findIndex(task => task.id === updatedTask.id);
        if (index !== -1) {
          state.tasks[index] = updatedTask;
        }
        if (state.currentTask && state.currentTask.id === updatedTask.id) {
          state.currentTask = updatedTask;
        }
        // Update my tasks if this task is assigned to current user
        const myTaskIndex = state.myTasks.findIndex(task => task.id === updatedTask.id);
        if (myTaskIndex !== -1) {
          state.myTasks[myTaskIndex] = updatedTask;
        }
      });
  },
});


// Actions
export const { clearError, clearCurrentTask, setFilters, setSorting, clearTasks, setTaskTemplates, setDepartmentStaff, updateTaskStats, clearMyTasks, clearCreatedTasks } = taskSlice.actions;

// Selectors
export const selectTasks = (state) => state.tasks.tasks;
export const selectCurrentTask = (state) => state.tasks.currentTask;
export const selectMyTasks = (state) => state.tasks.myTasks;
export const selectCreatedTasks = (state) => state.tasks.createdTasks;
export const selectIsLoading = (state) => state.tasks.isLoading;
export const selectError = (state) => state.tasks.error;
export const selectTotalCount = (state) => state.tasks.totalCount;
export const selectCurrentPage = (state) => state.tasks.currentPage;
export const selectFilters = (state) => state.tasks.filters;
export const selectSortBy = (state) => state.tasks.sortBy;
export const selectSortOrder = (state) => state.tasks.sortOrder;
export const selectTaskTemplates = (state) => state.tasks.taskTemplates;
export const selectDepartmentStaff = (state) => state.tasks.departmentStaff;
export const selectTaskStats = (state) => state.tasks.taskStats;

export default taskSlice.reducer;