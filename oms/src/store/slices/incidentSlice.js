import { createSlice, createAsyncThunk } from '@reduxjs/toolkit';
import { dbUtils, collections } from '../../services/firebase';

// Async thunks for incidents
export const fetchIncidents = createAsyncThunk(
  'incidents/fetchIncidents',
  async ({ departmentId, category, severity, status, page = 1, limit = 25 } = {}) => {
    const constraints = [];

    if (departmentId) {
      constraints.push({ where: ['departmentId', '==', departmentId] });
    }
    if (category) {
      constraints.push({ where: ['category', '==', category] });
    }
    if (severity) {
      constraints.push({ where: ['severity', '==', severity] });
    }
    if (status) {
      constraints.push({ where: ['status', '==', status] });
    }

    constraints.push({ limit: limit });

    const incidents = await dbUtils.getDocs(collections.INCIDENTS, constraints);
    return { incidents, page, limit };
  }
);

export const createIncident = createAsyncThunk(
  'incidents/createIncident',
  async (incidentData) => {
    const id = await dbUtils.addDoc(collections.INCIDENTS, {
      ...incidentData,
      incidentNumber: `INC-${new Date().getFullYear()}-${String(Date.now()).slice(-6)}`,
      status: 'Reported',
      createdAt: new Date().toISOString(),
      updatedAt: new Date().toISOString()
    });
    return { id, ...incidentData };
  }
);

export const updateIncidentStatus = createAsyncThunk(
  'incidents/updateIncidentStatus',
  async ({ id, status, assignedTo, resolvedDate }) => {
    const updateData = {
      status,
      assignedTo,
      updatedAt: new Date().toISOString()
    };

    if (status === 'Resolved' && resolvedDate) {
      updateData.resolvedDate = resolvedDate;
    }

    await dbUtils.updateDoc(collections.INCIDENTS, id, updateData);
    return { id, ...updateData };
  }
);

const initialState = {
  incidents: [],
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
    category: null,
    severity: null,
    status: null
  }
};

const incidentSlice = createSlice({
  name: 'incidents',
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
      // Fetch incidents
      .addCase(fetchIncidents.pending, (state) => {
        state.loading = true;
        state.error = null;
      })
      .addCase(fetchIncidents.fulfilled, (state, action) => {
        state.loading = false;
        state.incidents = action.payload.incidents;
        state.pagination = {
          ...state.pagination,
          ...action.payload
        };
      })
      .addCase(fetchIncidents.rejected, (state, action) => {
        state.loading = false;
        state.error = action.error.message;
      })

      // Create incident
      .addCase(createIncident.fulfilled, (state, action) => {
        state.incidents.unshift({
          id: action.payload.id,
          ...action.payload
        });
      })

      // Update incident status
      .addCase(updateIncidentStatus.fulfilled, (state, action) => {
        const { id, status, assignedTo, resolvedDate } = action.payload;
        const incidentIndex = state.incidents.findIndex(inc => inc.id === id);
        if (incidentIndex !== -1) {
          state.incidents[incidentIndex] = {
            ...state.incidents[incidentIndex],
            status,
            assignedTo,
            resolvedDate,
            updatedAt: new Date().toISOString()
          };
        }
      });
  }
});

export const { setFilters, clearFilters, setPagination } = incidentSlice.actions;

export default incidentSlice.reducer;