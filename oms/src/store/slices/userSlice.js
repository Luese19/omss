import { createSlice, createAsyncThunk } from '@reduxjs/toolkit';
import { userAPI } from '../../services/api';

// Helper function to transform Firestore Timestamp objects to serializable values
const transformUserForRedux = (user) => {
  if (!user) return user;

  const transformedUser = { ...user };

  // Convert Firestore Timestamp objects to ISO strings for Redux serialization
  if (transformedUser.createdAt && typeof transformedUser.createdAt.toDate === 'function') {
    transformedUser.createdAt = transformedUser.createdAt.toDate().toISOString();
  }

  if (transformedUser.updatedAt && typeof transformedUser.updatedAt.toDate === 'function') {
    transformedUser.updatedAt = transformedUser.updatedAt.toDate().toISOString();
  }

  if (transformedUser.lastLogin && typeof transformedUser.lastLogin.toDate === 'function') {
    transformedUser.lastLogin = transformedUser.lastLogin.toDate().toISOString();
  }

  if (transformedUser.deletedAt && typeof transformedUser.deletedAt.toDate === 'function') {
    transformedUser.deletedAt = transformedUser.deletedAt.toDate().toISOString();
  }

  return transformedUser;
};

// Initial state
const initialState = {
  users: [],
  currentUser: null,
  isLoading: false,
  error: null,
  totalCount: 0,
  currentPage: 1,
  filters: {},
  sortBy: 'createdAt',
  sortOrder: 'desc',
};

// Async thunks
export const fetchUsers = createAsyncThunk(
  'users/fetchUsers',
  async ({ page = 1, limit = 10, filters = {}, sortBy = 'createdAt', sortOrder = 'desc' }, { rejectWithValue }) => {
    try {
      const response = await userAPI.getUsers({ page, limit, filters, sortBy, sortOrder });
      // Transform users to ensure Firestore Timestamps are converted before Redux
      const transformedUsers = response.data.users.map(transformUserForRedux);
      return {
        users: transformedUsers,
        totalCount: response.data.totalCount,
        currentPage: page,
        filters,
        sortBy,
        sortOrder,
      };
    } catch (error) {
      return rejectWithValue(error.response?.data?.message || 'Failed to fetch users');
    }
  }
);

export const fetchUserById = createAsyncThunk(
  'users/fetchUserById',
  async (userId, { rejectWithValue }) => {
    try {
      const response = await userAPI.getUserById(userId);
      // Transform user to ensure Firestore Timestamps are converted before Redux
      return transformUserForRedux(response.data);
    } catch (error) {
      return rejectWithValue(error.response?.data?.message || 'Failed to fetch user');
    }
  }
);

export const createUser = createAsyncThunk(
  'users/createUser',
  async (userData, { rejectWithValue }) => {
    try {
      const response = await userAPI.createUser(userData);
      // Transform user to ensure Firestore Timestamps are converted before Redux
      return transformUserForRedux(response.data);
    } catch (error) {
      // Extract meaningful error message from Firebase or API
      let errorMessage = 'Failed to create user';
      
      if (error.message) {
        // Handle Firebase authentication errors
        if (error.message.includes('email-already-in-use')) {
          errorMessage = 'An account with this email address already exists. Please use a different email or contact the administrator.';
        } else if (error.message.includes('weak-password')) {
          errorMessage = 'Password is too weak. Please choose a stronger password with at least 6 characters.';
        } else if (error.message.includes('invalid-email')) {
          errorMessage = 'Invalid email address. Please enter a valid email address.';
        } else if (error.message.includes('operation-not-allowed')) {
          errorMessage = 'Email/password accounts are not enabled. Please contact the system administrator.';
        } else {
          errorMessage = error.message;
        }
      } else if (error.response?.data?.message) {
        errorMessage = error.response.data.message;
      }
      
      return rejectWithValue(errorMessage);
    }
  }
);

export const updateUser = createAsyncThunk(
  'users/updateUser',
  async ({ userId, userData }, { rejectWithValue }) => {
    try {
      const response = await userAPI.updateUser(userId, userData);
      // Transform user to ensure Firestore Timestamps are converted before Redux
      return transformUserForRedux(response.data);
    } catch (error) {
      // Extract meaningful error message
      let errorMessage = 'Failed to update user';
      
      if (error.message) {
        errorMessage = error.message;
      } else if (error.response?.data?.message) {
        errorMessage = error.response.data.message;
      }
      
      return rejectWithValue(errorMessage);
    }
  }
);

export const deleteUser = createAsyncThunk(
  'users/deleteUser',
  async (userId, { rejectWithValue }) => {
    try {
      await userAPI.deleteUser(userId);
      return userId;
    } catch (error) {
      return rejectWithValue(error.response?.data?.message || 'Failed to delete user');
    }
  }
);

export const updateUserStatus = createAsyncThunk(
  'users/updateUserStatus',
  async ({ userId, status }, { rejectWithValue }) => {
    try {
      const response = await userAPI.updateUserStatus(userId, status);
      return { userId, status: response.data.status };
    } catch (error) {
      return rejectWithValue(error.response?.data?.message || 'Failed to update user status');
    }
  }
);

export const resetUserPassword = createAsyncThunk(
  'users/resetUserPassword',
  async ({ userId, newPassword }, { rejectWithValue }) => {
    try {
      await userAPI.resetUserPassword(userId, newPassword);
      return userId;
    } catch (error) {
      return rejectWithValue(error.response?.data?.message || 'Failed to reset password');
    }
  }
);

// User slice
const userSlice = createSlice({
  name: 'users',
  initialState,
  reducers: {
    clearError: (state) => {
      state.error = null;
    },
    clearCurrentUser: (state) => {
      state.currentUser = null;
    },
    setFilters: (state, action) => {
      state.filters = action.payload;
    },
    setSorting: (state, action) => {
      state.sortBy = action.payload.sortBy;
      state.sortOrder = action.payload.sortOrder;
    },
    clearUsers: (state) => {
      state.users = [];
      state.totalCount = 0;
      state.currentPage = 1;
    },
  },
  extraReducers: (builder) => {
    builder
      // Fetch users
      .addCase(fetchUsers.pending, (state) => {
        state.isLoading = true;
        state.error = null;
      })
      .addCase(fetchUsers.fulfilled, (state, action) => {
        state.users = action.payload.users;
        state.totalCount = action.payload.totalCount;
        state.currentPage = action.payload.currentPage;
        state.filters = action.payload.filters;
        state.sortBy = action.payload.sortBy;
        state.sortOrder = action.payload.sortOrder;
        state.isLoading = false;
        state.error = null;
      })
      .addCase(fetchUsers.rejected, (state, action) => {
        state.isLoading = false;
        state.error = action.payload;
      })

      // Fetch user by ID
      .addCase(fetchUserById.pending, (state) => {
        state.isLoading = true;
        state.error = null;
      })
      .addCase(fetchUserById.fulfilled, (state, action) => {
        state.currentUser = action.payload;
        state.isLoading = false;
        state.error = null;
      })
      .addCase(fetchUserById.rejected, (state, action) => {
        state.isLoading = false;
        state.error = action.payload;
      })

      // Create user
      .addCase(createUser.pending, (state) => {
        state.isLoading = true;
        state.error = null;
      })
      .addCase(createUser.fulfilled, (state, action) => {
        state.users.unshift(action.payload);
        state.totalCount += 1;
        state.isLoading = false;
        state.error = null;
      })
      .addCase(createUser.rejected, (state, action) => {
        state.isLoading = false;
        state.error = action.payload;
      })

      // Update user
      .addCase(updateUser.pending, (state) => {
        state.isLoading = true;
        state.error = null;
      })
      .addCase(updateUser.fulfilled, (state, action) => {
        const updatedUser = action.payload;
        const index = state.users.findIndex(user => user.id === updatedUser.id);
        if (index !== -1) {
          state.users[index] = updatedUser;
        }
        if (state.currentUser && state.currentUser.id === updatedUser.id) {
          state.currentUser = updatedUser;
        }
        state.isLoading = false;
        state.error = null;
      })
      .addCase(updateUser.rejected, (state, action) => {
        state.isLoading = false;
        state.error = action.payload;
      })

      // Delete user
      .addCase(deleteUser.pending, (state) => {
        state.isLoading = true;
        state.error = null;
      })
      .addCase(deleteUser.fulfilled, (state, action) => {
        state.users = state.users.filter(user => user.id !== action.payload);
        state.totalCount -= 1;
        state.isLoading = false;
        state.error = null;
      })
      .addCase(deleteUser.rejected, (state, action) => {
        state.isLoading = false;
        state.error = action.payload;
      })

      // Update user status
      .addCase(updateUserStatus.fulfilled, (state, action) => {
        const { userId, status } = action.payload;
        const user = state.users.find(u => u.id === userId);
        if (user) {
          user.status = status;
        }
        if (state.currentUser && state.currentUser.id === userId) {
          state.currentUser.status = status;
        }
      })

      // Reset password
      .addCase(resetUserPassword.fulfilled, (state) => {
        state.error = null;
      })
      .addCase(resetUserPassword.rejected, (state, action) => {
        state.error = action.payload;
      });
  },
});

// Actions
export const { clearError, clearCurrentUser, setFilters, setSorting, clearUsers } = userSlice.actions;

// Selectors
export const selectUsers = (state) => state.users.users;
export const selectCurrentUser = (state) => state.users.currentUser;
export const selectIsLoading = (state) => state.users.isLoading;
export const selectError = (state) => state.users.error;
export const selectTotalCount = (state) => state.users.totalCount;
export const selectCurrentPage = (state) => state.users.currentPage;
export const selectFilters = (state) => state.users.filters;
export const selectSortBy = (state) => state.users.sortBy;
export const selectSortOrder = (state) => state.users.sortOrder;

export default userSlice.reducer;