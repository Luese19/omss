import { configureStore } from '@reduxjs/toolkit';
import authSlice from './slices/authSlice';
import userSlice from './slices/userSlice';
import taskSlice from './slices/taskSlice';
import documentSlice from './slices/documentSlice';
import systemSlice from './slices/systemSlice';
import uiSlice from './slices/uiSlice';
import dashboardSlice from './slices/dashboardSlice';
import departmentSlice from './slices/departmentSlice';
import serviceRequestSlice from './slices/serviceRequestSlice';
import incidentSlice from './slices/incidentSlice';

export const store = configureStore({
  reducer: {
    auth: authSlice,
    users: userSlice,
    tasks: taskSlice,
    documents: documentSlice,
    system: systemSlice,
    ui: uiSlice,
    dashboard: dashboardSlice,
    departments: departmentSlice,
    serviceRequests: serviceRequestSlice,
    incidents: incidentSlice,
  },
  middleware: (getDefaultMiddleware) =>
    getDefaultMiddleware({
      serializableCheck: {
        ignoredActions: ['persist/PERSIST', 'persist/REHYDRATE'],
      },
    }),
  devTools: import.meta.env.DEV,
});
