import { createSlice, createAsyncThunk } from '@reduxjs/toolkit';
import { dbUtils, collections } from '../../services/firebase';

// Async thunks for dashboard data
export const fetchDashboardSummary = createAsyncThunk(
  'dashboard/fetchDashboardSummary',
  async (departmentId = null) => {
    const constraints = [];
    if (departmentId) {
      constraints.push({ where: ['departmentId', '==', departmentId] });
    }

    // Get service requests summary
    const serviceRequests = await dbUtils.getDocs(collections.SERVICE_REQUESTS, constraints);
    const incidents = await dbUtils.getDocs(collections.INCIDENTS, constraints);

    // Calculate summary statistics
    const serviceRequestStats = {
      total: serviceRequests.length,
      pending: serviceRequests.filter(sr => sr.status === 'Filed' || sr.status === 'In Review').length,
      inProgress: serviceRequests.filter(sr => sr.status === 'In Progress').length,
      completed: serviceRequests.filter(sr => sr.status === 'Completed').length,
      overdue: serviceRequests.filter(sr => new Date(sr.dueDate) < new Date() && sr.status !== 'Completed').length
    };

    const incidentStats = {
      total: incidents.length,
      reported: incidents.filter(inc => inc.status === 'Reported').length,
      investigating: incidents.filter(inc => inc.status === 'Investigating').length,
      inProgress: incidents.filter(inc => inc.status === 'In Progress').length,
      resolved: incidents.filter(inc => inc.status === 'Resolved').length,
      critical: incidents.filter(inc => inc.severity === 'Critical').length
    };

    return {
      departmentId,
      serviceRequests: serviceRequestStats,
      incidents: incidentStats,
      lastUpdated: new Date().toISOString()
    };
  }
);

export const fetchDepartmentWidgets = createAsyncThunk(
  'dashboard/fetchDepartmentWidgets',
  async (departmentCode) => {
    // Department-specific widget data based on department code
    const widgets = {};

    switch (departmentCode) {
      case 'CAPTAIN':
        widgets.serviceRequestTrends = await getServiceRequestTrends();
        widgets.incidentHeatmap = await getIncidentHeatmap();
        widgets.departmentPerformance = await getDepartmentPerformance();
        break;

      case 'HEALTH':
        widgets.immunizationCoverage = await getImmunizationCoverage();
        widgets.healthTrends = await getHealthTrends();
        widgets.appointmentCalendar = await getAppointmentCalendar();
        break;

      case 'TREASURER':
        widgets.budgetUtilization = await getBudgetUtilization();
        widgets.revenueTrends = await getRevenueTrends();
        widgets.expenseBreakdown = await getExpenseBreakdown();
        break;

      case 'TANOD':
        widgets.patrolSchedule = await getPatrolSchedule();
        widgets.incidentFrequency = await getIncidentFrequency();
        widgets.securityHeatmap = await getSecurityHeatmap();
        break;

      default:
        widgets.generalStats = await getGeneralStats();
    }

    return { departmentCode, widgets };
  }
);

// Helper functions for widget data
const getServiceRequestTrends = async () => {
  const serviceRequests = await dbUtils.getDocs(collections.SERVICE_REQUESTS, []);
  const last6Months = [];

  for (let i = 5; i >= 0; i--) {
    const date = new Date();
    date.setMonth(date.getMonth() - i);
    const monthName = date.toLocaleDateString('en-US', { month: 'short' });

    const monthRequests = serviceRequests.filter(sr => {
      const createdDate = new Date(sr.createdAt);
      return createdDate.getMonth() === date.getMonth() &&
             createdDate.getFullYear() === date.getFullYear();
    });

    last6Months.push({
      month: monthName,
      filed: monthRequests.length,
      completed: monthRequests.filter(sr => sr.status === 'Completed').length
    });
  }

  return last6Months;
};

const getIncidentHeatmap = async () => {
  const incidents = await dbUtils.getDocs(collections.INCIDENTS, []);
  const heatmapData = incidents.map(incident => ({
    lat: incident.coordinates?.lat || 14.5995,
    lng: incident.coordinates?.lng || 120.9842,
    weight: incident.severity === 'Critical' ? 3 : incident.severity === 'Major' ? 2 : 1,
    category: incident.category
  }));

  return heatmapData;
};

const getImmunizationCoverage = async () => {
  // Mock data for demo - in real implementation, this would come from health_records
  return {
    totalPopulation: 15420,
    fullyImmunized: 13250,
    coverageRate: 85.9,
    byAgeGroup: [
      { ageGroup: '0-12 months', target: 420, immunized: 385, rate: 91.7 },
      { ageGroup: '1-5 years', target: 1250, immunized: 1100, rate: 88.0 },
      { ageGroup: '6-12 years', target: 2100, immunized: 1750, rate: 83.3 }
    ]
  };
};

const getBudgetUtilization = async () => {
  // Mock data for demo - in real implementation, this would come from financial_records
  return {
    totalBudget: 5000000.00,
    utilizedBudget: 3750000.00,
    remainingBudget: 1250000.00,
    utilizationRate: 75.0,
    byCategory: [
      { category: 'Infrastructure', budget: 2000000, spent: 1800000, rate: 90.0 },
      { category: 'Health Programs', budget: 1500000, spent: 1200000, rate: 80.0 },
      { category: 'Administrative', budget: 1000000, spent: 600000, rate: 60.0 }
    ]
  };
};

const initialState = {
  summary: {
    serviceRequests: {
      total: 0,
      pending: 0,
      inProgress: 0,
      completed: 0,
      overdue: 0
    },
    incidents: {
      total: 0,
      reported: 0,
      investigating: 0,
      inProgress: 0,
      resolved: 0,
      critical: 0
    }
  },
  widgets: {},
  loading: false,
  error: null,
  lastUpdated: null,
  selectedDepartment: null
};

const dashboardSlice = createSlice({
  name: 'dashboard',
  initialState,
  reducers: {
    setSelectedDepartment: (state, action) => {
      state.selectedDepartment = action.payload;
    },
    refreshDashboard: (state) => {
      state.lastUpdated = new Date().toISOString();
    }
  },
  extraReducers: (builder) => {
    builder
      // Fetch dashboard summary
      .addCase(fetchDashboardSummary.pending, (state) => {
        state.loading = true;
        state.error = null;
      })
      .addCase(fetchDashboardSummary.fulfilled, (state, action) => {
        state.loading = false;
        state.summary = action.payload;
        state.lastUpdated = action.payload.lastUpdated;
      })
      .addCase(fetchDashboardSummary.rejected, (state, action) => {
        state.loading = false;
        state.error = action.error.message;
      })

      // Fetch department widgets
      .addCase(fetchDepartmentWidgets.pending, (state) => {
        state.loading = true;
        state.error = null;
      })
      .addCase(fetchDepartmentWidgets.fulfilled, (state, action) => {
        state.loading = false;
        state.widgets = {
          ...state.widgets,
          [action.payload.departmentCode]: action.payload.widgets
        };
      })
      .addCase(fetchDepartmentWidgets.rejected, (state, action) => {
        state.loading = false;
        state.error = action.error.message;
      });
  }
});

export const { setSelectedDepartment, refreshDashboard } = dashboardSlice.actions;

export default dashboardSlice.reducer;