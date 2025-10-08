import { createSlice, createAsyncThunk } from '@reduxjs/toolkit';
import { departmentAPI } from '../../services/api';

// Helper function to transform Firestore Timestamp objects to serializable values
const transformDepartmentForRedux = (department) => {
  if (!department) return department;

  const transformedDepartment = { ...department };

  // Convert Firestore Timestamp objects to ISO strings for Redux serialization
  if (transformedDepartment.createdAt && typeof transformedDepartment.createdAt.toDate === 'function') {
    transformedDepartment.createdAt = transformedDepartment.createdAt.toDate().toISOString();
  }

  if (transformedDepartment.updatedAt && typeof transformedDepartment.updatedAt.toDate === 'function') {
    transformedDepartment.updatedAt = transformedDepartment.updatedAt.toDate().toISOString();
  }

  if (transformedDepartment.archivedAt && typeof transformedDepartment.archivedAt.toDate === 'function') {
    transformedDepartment.archivedAt = transformedDepartment.archivedAt.toDate().toISOString();
  }

  return transformedDepartment;
};

// Initial state
const initialState = {
  departments: [],
  currentDepartment: null,
  isLoading: false,
  error: null,
  totalCount: 0,
  currentPage: 1,
  filters: {},
  sortBy: 'createdAt',
  sortOrder: 'desc',
};

// Async thunks
export const fetchDepartments = createAsyncThunk(
  'departments/fetchDepartments',
  async ({ page = 1, limit = 10, filters = {}, sortBy = 'createdAt', sortOrder = 'desc' } = {}, { rejectWithValue }) => {
    try {
      const response = await departmentAPI.getDepartments({ page, limit, filters, sortBy, sortOrder });
      // Transform all departments to ensure Firestore Timestamps are converted
      const transformedDepartments = response.data.departments.map(transformDepartmentForRedux);
      return {
        departments: transformedDepartments,
        totalCount: response.data.totalCount,
        currentPage: page,
        filters,
        sortBy,
        sortOrder,
      };
    } catch (error) {
      // Ensure error message is a plain string
      return rejectWithValue(typeof error === 'string' ? error : error.message || 'Failed to fetch departments');
    }
  }
);

export const fetchDepartmentById = createAsyncThunk(
  'departments/fetchDepartmentById',
  async (departmentId, { rejectWithValue }) => {
    try {
      const response = await departmentAPI.getDepartmentById(departmentId);
      return transformDepartmentForRedux(response.data);
    } catch (error) {
      return rejectWithValue(typeof error === 'string' ? error : error.message || 'Failed to fetch department');
    }
  }
);

export const createDepartment = createAsyncThunk(
  'departments/createDepartment',
  async (departmentData, { rejectWithValue }) => {
    try {
      const response = await departmentAPI.createDepartment(departmentData);
      return transformDepartmentForRedux(response.data);
    } catch (error) {
      return rejectWithValue(typeof error === 'string' ? error : error.message || 'Failed to create department');
    }
  }
);

export const updateDepartment = createAsyncThunk(
  'departments/updateDepartment',
  async ({ departmentId, departmentData }, { rejectWithValue }) => {
    try {
      const response = await departmentAPI.updateDepartment(departmentId, departmentData);
      return transformDepartmentForRedux(response.data);
    } catch (error) {
      return rejectWithValue(typeof error === 'string' ? error : error.message || 'Failed to update department');
    }
  }
);

export const deleteDepartment = createAsyncThunk(
  'departments/deleteDepartment',
  async (departmentId, { rejectWithValue }) => {
    try {
      await departmentAPI.deleteDepartment(departmentId);
      return departmentId;
    } catch (error) {
      return rejectWithValue(typeof error === 'string' ? error : error.message || 'Failed to delete department');
    }
  }
);

export const assignUserToDepartment = createAsyncThunk(
  'departments/assignUserToDepartment',
  async ({ departmentId, userId }, { rejectWithValue }) => {
    try {
      const response = await departmentAPI.assignUserToDepartment(departmentId, userId);
      // This returns { departmentId, userId }, not a full department object
      return response.data;
    } catch (error) {
      return rejectWithValue(typeof error === 'string' ? error : error.message || 'Failed to assign user to department');
    }
  }
);

export const removeUserFromDepartment = createAsyncThunk(
  'departments/removeUserFromDepartment',
  async ({ departmentId, userId }, { rejectWithValue }) => {
    try {
      await departmentAPI.removeUserFromDepartment(departmentId, userId);
      return { departmentId, userId };
    } catch (error) {
      return rejectWithValue(typeof error === 'string' ? error : error.message || 'Failed to remove user from department');
    }
  }
);

export const updateDepartmentStatus = createAsyncThunk(
  'departments/updateDepartmentStatus',
  async ({ departmentId, status }, { rejectWithValue }) => {
    try {
      const response = await departmentAPI.updateDepartmentStatus(departmentId, status);
      return { departmentId, status: response.data.status };
    } catch (error) {
      return rejectWithValue(typeof error === 'string' ? error : error.message || 'Failed to update department status');
    }
  }
);

// Department slice
const departmentSlice = createSlice({
  name: 'departments',
  initialState,
  reducers: {
    clearError: (state) => {
      state.error = null;
    },
    clearCurrentDepartment: (state) => {
      state.currentDepartment = null;
    },
    setFilters: (state, action) => {
      state.filters = action.payload;
    },
    setSorting: (state, action) => {
      state.sortBy = action.payload.sortBy;
      state.sortOrder = action.payload.sortOrder;
    },
    clearDepartments: (state) => {
      state.departments = [];
      state.totalCount = 0;
      state.currentPage = 1;
    },
  },
  extraReducers: (builder) => {
    builder
      // Fetch departments
      .addCase(fetchDepartments.pending, (state) => {
        state.isLoading = true;
        state.error = null;
      })
      .addCase(fetchDepartments.fulfilled, (state, action) => {
        // Departments are already transformed in the thunk
        state.departments = action.payload.departments;
        state.totalCount = action.payload.totalCount;
        state.currentPage = action.payload.currentPage;
        state.filters = action.payload.filters;
        state.sortBy = action.payload.sortBy;
        state.sortOrder = action.payload.sortOrder;
        state.isLoading = false;
        state.error = null;
      })
      .addCase(fetchDepartments.rejected, (state, action) => {
        state.isLoading = false;
        state.error = action.payload;
      })

      // Fetch department by ID
      .addCase(fetchDepartmentById.pending, (state) => {
        state.isLoading = true;
        state.error = null;
      })
      .addCase(fetchDepartmentById.fulfilled, (state, action) => {
        // Department is already transformed in the thunk
        state.currentDepartment = action.payload;
        state.isLoading = false;
        state.error = null;
      })
      .addCase(fetchDepartmentById.rejected, (state, action) => {
        state.isLoading = false;
        state.error = action.payload;
      })

      // Create department
      .addCase(createDepartment.pending, (state) => {
        state.isLoading = true;
        state.error = null;
      })
      .addCase(createDepartment.fulfilled, (state, action) => {
        // Department is already transformed in the thunk
        state.departments.unshift(action.payload);
        state.totalCount += 1;
        state.isLoading = false;
        state.error = null;
      })
      .addCase(createDepartment.rejected, (state, action) => {
        state.isLoading = false;
        state.error = action.payload;
      })

      // Update department
      .addCase(updateDepartment.pending, (state) => {
        state.isLoading = true;
        state.error = null;
      })
      .addCase(updateDepartment.fulfilled, (state, action) => {
        // Department is already transformed in the thunk
        const updatedDepartment = action.payload;
        const index = state.departments.findIndex(dept => dept.id === updatedDepartment.id);
        if (index !== -1) {
          state.departments[index] = updatedDepartment;
        }
        if (state.currentDepartment && state.currentDepartment.id === updatedDepartment.id) {
          state.currentDepartment = updatedDepartment;
        }
        state.isLoading = false;
        state.error = null;
      })
      .addCase(updateDepartment.rejected, (state, action) => {
        state.isLoading = false;
        state.error = action.payload;
      })

      // Delete department
      .addCase(deleteDepartment.pending, (state) => {
        state.isLoading = true;
        state.error = null;
      })
      .addCase(deleteDepartment.fulfilled, (state, action) => {
        state.departments = state.departments.filter(dept => dept.id !== action.payload);
        state.totalCount -= 1;
        state.isLoading = false;
        state.error = null;
      })
      .addCase(deleteDepartment.rejected, (state, action) => {
        state.isLoading = false;
        state.error = action.payload;
      })

      // Assign user to department
      .addCase(assignUserToDepartment.fulfilled, (state, action) => {
        const { departmentId, userId } = action.payload;
        const department = state.departments.find(dept => dept.id === departmentId);
        if (department) {
          if (!department.userIds) department.userIds = [];
          department.userIds.push(userId);
          department.memberCount = (department.memberCount || 0) + 1;
        }
      })

      // Remove user from department
      .addCase(removeUserFromDepartment.fulfilled, (state, action) => {
        const { departmentId, userId } = action.payload;
        const department = state.departments.find(dept => dept.id === departmentId);
        if (department && department.userIds) {
          department.userIds = department.userIds.filter(id => id !== userId);
          department.memberCount = Math.max((department.memberCount || 0) - 1, 0);
        }
      })

      // Update department status
      .addCase(updateDepartmentStatus.fulfilled, (state, action) => {
        const { departmentId, status } = action.payload;
        const department = state.departments.find(dept => dept.id === departmentId);
        if (department) {
          department.status = status;
        }
        if (state.currentDepartment && state.currentDepartment.id === departmentId) {
          state.currentDepartment.status = status;
        }
      });
  },
});

// Actions
export const { clearError, clearCurrentDepartment, setFilters, setSorting, clearDepartments } = departmentSlice.actions;

// Selectors
export const selectDepartments = (state) => state.departments.departments;
export const selectCurrentDepartment = (state) => state.departments.currentDepartment;
export const selectIsLoading = (state) => state.departments.isLoading;
export const selectError = (state) => state.departments.error;
export const selectTotalCount = (state) => state.departments.totalCount;
export const selectCurrentPage = (state) => state.departments.currentPage;
export const selectFilters = (state) => state.departments.filters;
export const selectSortBy = (state) => state.departments.sortBy;
export const selectSortOrder = (state) => state.departments.sortOrder;

export default departmentSlice.reducer;