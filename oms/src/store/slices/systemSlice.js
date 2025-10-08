import { createSlice, createAsyncThunk } from '@reduxjs/toolkit';
import { systemAPI } from '../../services/api';

// Initial state
const initialState = {
  systemStatus: null,
  systemHealth: null,
  systemLogs: [],
  systemMetrics: null,
  systemInfo: null,
  settings: {},
  isLoading: false,
  error: null,
  backupStatus: null,
  maintenanceMode: false,
};

// Async thunks
export const fetchSystemStatus = createAsyncThunk(
  'system/fetchSystemStatus',
  async (_, { rejectWithValue }) => {
    try {
      const response = await systemAPI.getSystemStatus();
      return response.data;
    } catch (error) {
      return rejectWithValue(error.response?.data?.message || 'Failed to fetch system status');
    }
  }
);

export const fetchSystemHealth = createAsyncThunk(
  'system/fetchSystemHealth',
  async (_, { rejectWithValue }) => {
    try {
      const response = await systemAPI.getSystemHealth();
      return response.data;
    } catch (error) {
      return rejectWithValue(error.response?.data?.message || 'Failed to fetch system health');
    }
  }
);

export const fetchSystemLogs = createAsyncThunk(
  'system/fetchSystemLogs',
  async (params = {}, { rejectWithValue }) => {
    try {
      const response = await systemAPI.getSystemLogs(params);
      return response.data;
    } catch (error) {
      return rejectWithValue(error.response?.data?.message || 'Failed to fetch system logs');
    }
  }
);

export const fetchSystemMetrics = createAsyncThunk(
  'system/fetchSystemMetrics',
  async (_, { rejectWithValue }) => {
    try {
      const response = await systemAPI.getSystemMetrics();
      return response.data;
    } catch (error) {
      return rejectWithValue(error.response?.data?.message || 'Failed to fetch system metrics');
    }
  }
);

export const fetchSystemInfo = createAsyncThunk(
  'system/fetchSystemInfo',
  async (_, { rejectWithValue }) => {
    try {
      const response = await systemAPI.getSystemInfo();
      return response.data;
    } catch (error) {
      return rejectWithValue(error.response?.data?.message || 'Failed to fetch system info');
    }
  }
);

export const updateSystemSettings = createAsyncThunk(
  'system/updateSystemSettings',
  async (settings, { rejectWithValue }) => {
    try {
      const response = await systemAPI.updateSystemSettings(settings);
      return response.data;
    } catch (error) {
      return rejectWithValue(error.response?.data?.message || 'Failed to update system settings');
    }
  }
);

export const createSystemBackup = createAsyncThunk(
  'system/createSystemBackup',
  async (_, { rejectWithValue }) => {
    try {
      const response = await systemAPI.backupSystem();
      return response.data;
    } catch (error) {
      return rejectWithValue(error.response?.data?.message || 'Failed to create system backup');
    }
  }
);

export const restoreSystem = createAsyncThunk(
  'system/restoreSystem',
  async (backupId, { rejectWithValue }) => {
    try {
      const response = await systemAPI.restoreSystem(backupId);
      return response.data;
    } catch (error) {
      return rejectWithValue(error.response?.data?.message || 'Failed to restore system');
    }
  }
);

export const clearSystemCache = createAsyncThunk(
  'system/clearSystemCache',
  async (_, { rejectWithValue }) => {
    try {
      await systemAPI.clearCache();
      return true;
    } catch (error) {
      return rejectWithValue(error.response?.data?.message || 'Failed to clear system cache');
    }
  }
);

export const toggleMaintenanceMode = createAsyncThunk(
  'system/toggleMaintenanceMode',
  async (enabled, { rejectWithValue }) => {
    try {
      // This would typically call an API endpoint to toggle maintenance mode
      // For now, we'll just return the desired state
      return enabled;
    } catch (error) {
      return rejectWithValue(error.response?.data?.message || 'Failed to toggle maintenance mode');
    }
  }
);

// System slice
const systemSlice = createSlice({
  name: 'system',
  initialState,
  reducers: {
    clearError: (state) => {
      state.error = null;
    },
    clearBackupStatus: (state) => {
      state.backupStatus = null;
    },
    setMaintenanceMode: (state, action) => {
      state.maintenanceMode = action.payload;
    },
    updateSystemStatus: (state, action) => {
      state.systemStatus = { ...state.systemStatus, ...action.payload };
    },
  },
  extraReducers: (builder) => {
    builder
      // Fetch system status
      .addCase(fetchSystemStatus.pending, (state) => {
        state.isLoading = true;
        state.error = null;
      })
      .addCase(fetchSystemStatus.fulfilled, (state, action) => {
        state.systemStatus = action.payload;
        state.isLoading = false;
        state.error = null;
      })
      .addCase(fetchSystemStatus.rejected, (state, action) => {
        state.isLoading = false;
        state.error = action.payload;
      })

      // Fetch system health
      .addCase(fetchSystemHealth.pending, (state) => {
        state.isLoading = true;
        state.error = null;
      })
      .addCase(fetchSystemHealth.fulfilled, (state, action) => {
        state.systemHealth = action.payload;
        state.isLoading = false;
        state.error = null;
      })
      .addCase(fetchSystemHealth.rejected, (state, action) => {
        state.isLoading = false;
        state.error = action.payload;
      })

      // Fetch system logs
      .addCase(fetchSystemLogs.pending, (state) => {
        state.isLoading = true;
        state.error = null;
      })
      .addCase(fetchSystemLogs.fulfilled, (state, action) => {
        state.systemLogs = action.payload.logs;
        state.isLoading = false;
        state.error = null;
      })
      .addCase(fetchSystemLogs.rejected, (state, action) => {
        state.isLoading = false;
        state.error = action.payload;
      })

      // Fetch system metrics
      .addCase(fetchSystemMetrics.pending, (state) => {
        state.isLoading = true;
        state.error = null;
      })
      .addCase(fetchSystemMetrics.fulfilled, (state, action) => {
        state.systemMetrics = action.payload;
        state.isLoading = false;
        state.error = null;
      })
      .addCase(fetchSystemMetrics.rejected, (state, action) => {
        state.isLoading = false;
        state.error = action.payload;
      })

      // Fetch system info
      .addCase(fetchSystemInfo.pending, (state) => {
        state.isLoading = true;
        state.error = null;
      })
      .addCase(fetchSystemInfo.fulfilled, (state, action) => {
        state.systemInfo = action.payload;
        state.isLoading = false;
        state.error = null;
      })
      .addCase(fetchSystemInfo.rejected, (state, action) => {
        state.isLoading = false;
        state.error = action.payload;
      })

      // Update system settings
      .addCase(updateSystemSettings.pending, (state) => {
        state.isLoading = true;
        state.error = null;
      })
      .addCase(updateSystemSettings.fulfilled, (state, action) => {
        state.settings = { ...state.settings, ...action.payload };
        state.isLoading = false;
        state.error = null;
      })
      .addCase(updateSystemSettings.rejected, (state, action) => {
        state.isLoading = false;
        state.error = action.payload;
      })

      // Create system backup
      .addCase(createSystemBackup.pending, (state) => {
        state.isLoading = true;
        state.error = null;
        state.backupStatus = 'creating';
      })
      .addCase(createSystemBackup.fulfilled, (state, action) => {
        state.backupStatus = 'completed';
        state.isLoading = false;
        state.error = null;
      })
      .addCase(createSystemBackup.rejected, (state, action) => {
        state.isLoading = false;
        state.error = action.payload;
        state.backupStatus = 'failed';
      })

      // Restore system
      .addCase(restoreSystem.pending, (state) => {
        state.isLoading = true;
        state.error = null;
        state.backupStatus = 'restoring';
      })
      .addCase(restoreSystem.fulfilled, (state) => {
        state.backupStatus = 'completed';
        state.isLoading = false;
        state.error = null;
      })
      .addCase(restoreSystem.rejected, (state, action) => {
        state.isLoading = false;
        state.error = action.payload;
        state.backupStatus = 'failed';
      })

      // Clear system cache
      .addCase(clearSystemCache.pending, (state) => {
        state.isLoading = true;
        state.error = null;
      })
      .addCase(clearSystemCache.fulfilled, (state) => {
        state.isLoading = false;
        state.error = null;
      })
      .addCase(clearSystemCache.rejected, (state, action) => {
        state.isLoading = false;
        state.error = action.payload;
      })

      // Toggle maintenance mode
      .addCase(toggleMaintenanceMode.fulfilled, (state, action) => {
        state.maintenanceMode = action.payload;
      });
  },
});

// Actions
export const { clearError, clearBackupStatus, setMaintenanceMode, updateSystemStatus } = systemSlice.actions;

// Selectors
export const selectSystemStatus = (state) => state.system.systemStatus;
export const selectSystemHealth = (state) => state.system.systemHealth;
export const selectSystemLogs = (state) => state.system.systemLogs;
export const selectSystemMetrics = (state) => state.system.systemMetrics;
export const selectSystemInfo = (state) => state.system.systemInfo;
export const selectSystemSettings = (state) => state.system.settings;
export const selectIsLoading = (state) => state.system.isLoading;
export const selectError = (state) => state.system.error;
export const selectBackupStatus = (state) => state.system.backupStatus;
export const selectMaintenanceMode = (state) => state.system.maintenanceMode;

export default systemSlice.reducer;