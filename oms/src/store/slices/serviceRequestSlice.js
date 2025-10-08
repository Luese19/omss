import { createSlice, createAsyncThunk } from '@reduxjs/toolkit';
import { dbUtils, collections } from '../../services/firebase';

// Async thunks for service requests
export const fetchServiceRequests = createAsyncThunk(
  'serviceRequests/fetchServiceRequests',
  async ({ departmentId, status, priority, page = 1, limit = 25 } = {}) => {
    const constraints = [];

    if (departmentId) {
      constraints.push({ where: ['departmentId', '==', departmentId] });
    }
    if (status) {
      constraints.push({ where: ['status', '==', status] });
    }
    if (priority) {
      constraints.push({ where: ['priority', '==', priority] });
    }

    constraints.push({ limit: limit });

    const serviceRequests = await dbUtils.getDocs(collections.SERVICE_REQUESTS, constraints);
    return { serviceRequests, page, limit };
  }
);

export const createServiceRequest = createAsyncThunk(
  'serviceRequests/createServiceRequest',
  async (serviceRequestData) => {
    const id = await dbUtils.addDoc(collections.SERVICE_REQUESTS, {
      ...serviceRequestData,
      requestNumber: `SR-${new Date().getFullYear()}-${String(Date.now()).slice(-6)}`,
      status: 'Filed',
      createdAt: new Date().toISOString(),
      updatedAt: new Date().toISOString()
    });
    return { id, ...serviceRequestData };
  }
);

export const updateServiceRequestStatus = createAsyncThunk(
  'serviceRequests/updateServiceRequestStatus',
  async ({ id, status, assignedTo }) => {
    await dbUtils.updateDoc(collections.SERVICE_REQUESTS, id, {
      status,
      assignedTo,
      updatedAt: new Date().toISOString()
    });
    return { id, status, assignedTo };
  }
);

const initialState = {
  serviceRequests: [],
  loading: false,
  error: null,
  pagination: {
    page: 1,
    limit: 25,
    total: 0,
    hasMore: true
  },
  filters: {
    departmentId: null,
    status: null,
    priority: null
  }
};

const serviceRequestSlice = createSlice({
  name: 'serviceRequests',
  initialState,
  reducers: {
    setFilters: (state, action) => {
      state.filters = { ...state.filters, ...action.payload };
    },
    clearFilters: (state) => {
      state.filters = initialState.filters;
    },
    setPagination: (state, action) => {
      state.pagination = { ...state.pagination, ...action.payload };
    }
  },
  extraReducers: (builder) => {
    builder
      // Fetch service requests
      .addCase(fetchServiceRequests.pending, (state) => {
        state.loading = true;
        state.error = null;
      })
      .addCase(fetchServiceRequests.fulfilled, (state, action) => {
        state.loading = false;
        state.serviceRequests = action.payload.serviceRequests;
        state.pagination = {
          ...state.pagination,
          ...action.payload
        };
      })
      .addCase(fetchServiceRequests.rejected, (state, action) => {
        state.loading = false;
        state.error = action.error.message;
      })

      // Create service request
      .addCase(createServiceRequest.fulfilled, (state, action) => {
        state.serviceRequests.unshift({
          id: action.payload.id,
          ...action.payload
        });
      })

      // Update service request status
      .addCase(updateServiceRequestStatus.fulfilled, (state, action) => {
        const { id, status, assignedTo } = action.payload;
        const requestIndex = state.serviceRequests.findIndex(req => req.id === id);
        if (requestIndex !== -1) {
          state.serviceRequests[requestIndex] = {
            ...state.serviceRequests[requestIndex],
            status,
            assignedTo,
            updatedAt: new Date().toISOString()
          };
        }
      });
  }
});

export const { setFilters, clearFilters, setPagination } = serviceRequestSlice.actions;

export default serviceRequestSlice.reducer;