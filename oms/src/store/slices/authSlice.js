import { createSlice, createAsyncThunk } from '@reduxjs/toolkit';
import { authAPI } from '../../services/api';
import { STORAGE_KEYS } from '../../constants';
import { serializeFirebaseData } from '../../services/firebase';

// Initial state
const initialState = {
  user: null,
  token: localStorage.getItem(STORAGE_KEYS.TOKEN) || null,
  isAuthenticated: false,
  isLoading: false,
  error: null,
  permissions: [], // Always ensure this is an array
  role: null,
};

// Async thunks
export const loginUser = createAsyncThunk(
  'auth/loginUser',
  async ({ email, password }, { rejectWithValue }) => {
    try {
      const response = await authAPI.login(email, password);
      const { user, token } = response;

      // Extract permissions and role from user object
      const permissions = user.permissions || [];
      const role = user.role || 'user';

      // Store token in localStorage
      localStorage.setItem(STORAGE_KEYS.TOKEN, token);
      localStorage.setItem(STORAGE_KEYS.USER, JSON.stringify(user));

      return { user, token, permissions, role };
    } catch (error) {
      return rejectWithValue(error.message || 'Login failed');
    }
  }
);

export const logoutUser = createAsyncThunk(
  'auth/logoutUser',
  async (_, { rejectWithValue }) => {
    try {
      await authAPI.logout();
      // Clear local storage
      localStorage.removeItem(STORAGE_KEYS.TOKEN);
      localStorage.removeItem(STORAGE_KEYS.USER);
    } catch (error) {
      // Even if API call fails, we should logout locally
      console.error('Logout API error:', error);
      // Clear local storage anyway
      localStorage.removeItem(STORAGE_KEYS.TOKEN);
      localStorage.removeItem(STORAGE_KEYS.USER);
    }
  }
);

export const refreshToken = createAsyncThunk(
  'auth/refreshToken',
  async (_, { rejectWithValue, getState }) => {
    try {
      // For demo mode, just return the current stored token and user
      const token = localStorage.getItem(STORAGE_KEYS.TOKEN);
      const userStr = localStorage.getItem(STORAGE_KEYS.USER);

      if (!token || !userStr) {
        throw new Error('No stored credentials');
      }

      const user = JSON.parse(userStr);

      return { token, user };
    } catch (error) {
      localStorage.removeItem(STORAGE_KEYS.TOKEN);
      localStorage.removeItem(STORAGE_KEYS.USER);
      return rejectWithValue('Token refresh failed');
    }
  }
);

export const loadUserFromStorage = createAsyncThunk(
  'auth/loadUserFromStorage',
  async (_, { rejectWithValue }) => {
    try {
      const token = localStorage.getItem(STORAGE_KEYS.TOKEN);
      const userStr = localStorage.getItem(STORAGE_KEYS.USER);

      if (!token || !userStr) {
        throw new Error('No stored credentials');
      }

      const user = JSON.parse(userStr);

      // For demo mode, just return the stored user data
      // For Firebase mode, we could verify the token here if needed
      const permissions = user.permissions || [];
      const role = user.role || 'user';

      return { user, token, permissions, role };
    } catch (error) {
      localStorage.removeItem(STORAGE_KEYS.TOKEN);
      localStorage.removeItem(STORAGE_KEYS.USER);
      return rejectWithValue('Session expired');
    }
  }
);

// Auth slice
const authSlice = createSlice({
  name: 'auth',
  initialState,
  reducers: {
    clearError: (state) => {
      state.error = null;
    },
    setCredentials: (state, action) => {
      const { user, token, permissions, role } = action.payload;
      state.user = user;
      state.token = token;
      state.permissions = Array.isArray(permissions) ? permissions : [];
      state.role = role;
      state.isAuthenticated = true;
      state.error = null;
    },
    updateUserProfile: (state, action) => {
      state.user = { ...state.user, ...action.payload };
      localStorage.setItem(STORAGE_KEYS.USER, JSON.stringify(state.user));
    },
  },
  extraReducers: (builder) => {
    builder
      // Login
      .addCase(loginUser.pending, (state) => {
        state.isLoading = true;
        state.error = null;
      })
      .addCase(loginUser.fulfilled, (state, action) => {
        const { user, token, permissions, role } = action.payload;
        state.user = serializeFirebaseData(user);
        state.token = token;
        state.permissions = Array.isArray(permissions) ? permissions : [];
        state.role = role;
        state.isAuthenticated = true;
        state.isLoading = false;
        state.error = null;
      })
      .addCase(loginUser.rejected, (state, action) => {
        state.isLoading = false;
        state.error = action.payload;
        state.isAuthenticated = false;
        state.user = null;
        state.token = null;
        state.permissions = [];
        state.role = null;
      })

      // Logout
      .addCase(logoutUser.fulfilled, (state) => {
        state.user = null;
        state.token = null;
        state.permissions = [];
        state.role = null;
        state.isAuthenticated = false;
        state.error = null;
      })

      // Refresh token
     .addCase(refreshToken.fulfilled, (state, action) => {
       const { token, user } = action.payload;
       state.token = token;
       state.user = serializeFirebaseData(user);
       state.permissions = Array.isArray(user.permissions) ? user.permissions : [];
       state.role = user.role;
       state.isAuthenticated = true;
     })
      .addCase(refreshToken.rejected, (state) => {
        state.user = null;
        state.token = null;
        state.permissions = [];
        state.role = null;
        state.isAuthenticated = false;
      })

      // Load user from storage
     .addCase(loadUserFromStorage.fulfilled, (state, action) => {
       const { user, token, permissions, role } = action.payload;
       state.user = serializeFirebaseData(user);
       state.token = token;
       state.permissions = Array.isArray(permissions) ? permissions : [];
       state.role = role;
       state.isAuthenticated = true;
     })
      .addCase(loadUserFromStorage.rejected, (state) => {
        state.user = null;
        state.token = null;
        state.permissions = [];
        state.role = null;
        state.isAuthenticated = false;
      });
  },
});

// Actions
export const { clearError, setCredentials, updateUserProfile } = authSlice.actions;

// Selectors
export const selectUser = (state) => state.auth.user;
export const selectToken = (state) => state.auth.token;
export const selectIsAuthenticated = (state) => state.auth.isAuthenticated;
export const selectIsLoading = (state) => state.auth.isLoading;
export const selectError = (state) => state.auth.error;
export const selectPermissions = (state) => state.auth.permissions;
export const selectRole = (state) => state.auth.role;
export const selectHasPermission = (state, permission) =>
  state.auth.permissions.includes(permission);

export default authSlice.reducer;