import React from 'react';
import { BrowserRouter as Router, Routes, Route, Navigate } from 'react-router-dom';
import { Provider } from 'react-redux';
import { ThemeProvider, createTheme } from '@mui/material/styles';
import { CssBaseline, Box } from '@mui/material';
import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { ToastContainer } from 'react-toastify';

// Redux store
import { store } from './store';

// Context providers
import { AuthProvider } from './context/AuthContext';
import { DepartmentProvider } from './context/DepartmentContext';

// Utils for fixing permissions (temporary)
import './utils/fixAdminPermissions.js';
import './utils/testTaskDeletion.js';

// Theme configuration
import { THEMES } from './constants';

// Layout components
import Layout from './components/Layout/Layout';
import Sidebar from './components/Layout/Sidebar';
import Header from './components/Layout/Header';

// Page components
import Login from './pages/Auth/Login';
import Dashboard from './pages/Dashboard/Dashboard';
import Users from './pages/Users/Users';
import Tasks from './pages/Tasks/Tasks';
import TasksByDepartment from './pages/Tasks/TasksByDepartment';
import Documents from './pages/Documents/Documents';
import Departments from './pages/Departments/Departments';
import DepartmentManagement from './pages/Departments/DepartmentManagement';
import DepartmentDetail from './pages/Departments/DepartmentDetail';
import CaptainOffice from './pages/Departments/CaptainOffice';
import HealthStation from './pages/Departments/HealthStation';
import TreasurerOffice from './pages/Departments/TreasurerOffice';
import TanodOffice from './pages/Departments/TanodOffice';
import YouthSportsAdmin from './pages/Departments/YouthSportsAdmin';
import SecretaryOffice from './pages/Departments/SecretaryOffice';
import SocialServices from './pages/Departments/SocialServices';
import EmergencyResponse from './pages/Departments/EmergencyResponse';
import Reports from './pages/Reports/Reports';
import Settings from './pages/Settings/Settings';
import System from './pages/System/System';
import Profile from './pages/Profile/Profile';
import NotFound from './pages/NotFound/NotFound';
import Unauthorized from './pages/Unauthorized/Unauthorized';

// Hooks
import { useAuth } from './context/AuthContext';

// Styles
import './App.css';
import 'react-toastify/dist/ReactToastify.css';

// Create theme
const theme = createTheme({
  palette: {
    mode: 'light',
    primary: {
      main: '#1976d2',
      light: '#42a5f5',
      dark: '#1565c0',
    },
    secondary: {
      main: '#dc004e',
      light: '#ff5983',
      dark: '#9a0036',
    },
    background: {
      default: '#f5f5f5',
      paper: '#ffffff',
    },
  },
  typography: {
    fontFamily: '"Roboto", "Helvetica", "Arial", sans-serif',
    h1: {
      fontSize: '2.5rem',
      fontWeight: 500,
    },
    h2: {
      fontSize: '2rem',
      fontWeight: 500,
    },
    h3: {
      fontSize: '1.75rem',
      fontWeight: 500,
    },
  },
  components: {
    MuiButton: {
      styleOverrides: {
        root: {
          textTransform: 'none',
          borderRadius: 8,
        },
      },
    },
    MuiCard: {
      styleOverrides: {
        root: {
          borderRadius: 12,
          boxShadow: '0 2px 8px rgba(0,0,0,0.1)',
        },
      },
    },
  },
});

// Query client for React Query
const queryClient = new QueryClient({
  defaultOptions: {
    queries: {
      staleTime: 5 * 60 * 1000, // 5 minutes
      cacheTime: 10 * 60 * 1000, // 10 minutes
      retry: 1,
      refetchOnWindowFocus: false,
    },
  },
});

// Protected route component
const ProtectedRoute = ({ children, requiredPermissions = [], requiredRoles = [], requiredDepartment = null, allowDepartmentAccess = true }) => {
  const { isAuthenticated, hasAnyPermission, hasAnyRole, user } = useAuth();
  const { hasDepartmentAccess, currentDepartment } = useDepartment();

  if (!isAuthenticated) {
    return <Navigate to="/login" replace />;
  }

  // Admin and super_admin roles have access to all routes
  const isAdmin = user?.role === 'admin' || user?.role === 'super_admin';

  // Check permissions (admins bypass this check)
  if (!isAdmin && requiredPermissions.length > 0 && !hasAnyPermission(requiredPermissions)) {
    return <Navigate to="/unauthorized" replace />;
  }

  // Check roles (admins bypass this check)
  if (!isAdmin && requiredRoles.length > 0 && !hasAnyRole(requiredRoles)) {
    return <Navigate to="/unauthorized" replace />;
  }

  // Check department access for non-admin users
  if (!isAdmin && requiredDepartment && allowDepartmentAccess) {
    // If user doesn't have access to the required department, redirect to their own department
    if (!hasDepartmentAccess(requiredDepartment)) {
      // Redirect to user's own department dashboard
      const userDepartmentRoute = getUserDashboardRoute(user);
      return <Navigate to={userDepartmentRoute} replace />;
    }
  }

  // For department-specific routes, ensure user has access to that department
  if (!isAdmin && allowDepartmentAccess && currentDepartment) {
    // Extract department from current path if it's a department route
    const currentPath = window.location.pathname;
    const departmentMatch = currentPath.match(/\/departments\/([^\/]+)/);

    if (departmentMatch) {
      const routeDepartment = departmentMatch[1];
      if (!hasDepartmentAccess(routeDepartment)) {
        // Redirect to user's own department dashboard
        const userDepartmentRoute = getUserDashboardRoute(user);
        return <Navigate to={userDepartmentRoute} replace />;
      }
    }
  }

  return children;
};

// Main app content
const AppContent = () => {
  const { isAuthenticated, user } = useAuth();

  if (!isAuthenticated) {
    return (
      <Routes>
        <Route path="/login" element={<Login />} />
        <Route path="*" element={<Navigate to="/login" replace />} />
      </Routes>
    );
  }

  // Role-based and Department-based Dashboard Redirection
  const getUserDashboardRoute = (user) => {
    // Super Admin and Admin users go to main dashboard
    if (user?.role === 'super_admin' || user?.role === 'admin') {
      // Special case for Youth Sports Admin
      if (user?.department === 'youth-sports' && user?.email === 'garequinto@paterostechnologicalcollege.edu.ph') {
        return '/departments/youth-sports-admin';
      }
      return '/dashboard';
    }

    // Department-specific users go to their department dashboards
    switch (user?.department) {
      case 'captain-office':
      case 'captain':
        return '/departments/captain-office';
      case 'health-station':
      case 'health':
        return '/departments/health-station';
      case 'treasurer-office':
      case 'treasurer':
        return '/departments/treasurer-office';
      case 'tanod-office':
      case 'tanod':
        return '/departments/tanod-office';
      case 'youth-sports':
        return '/departments/youth-sports-admin';
      case 'secretary-office':
      case 'secretary':
        return '/departments/secretary-office';
      case 'drrm':
        return '/departments/drrm-office';
      case 'economic-development':
        return '/departments/economic-development';
      case 'environmental-management':
        return '/departments/environmental-management';
      case 'information-technology':
        return '/departments/it-office';
      case 'infrastructure-public-works':
        return '/departments/infrastructure-office';
      case 'lupon-tagapamayapa':
        return '/departments/lupon-office';
      case 'public-information':
        return '/departments/public-info-office';
      case 'pwd-affairs':
        return '/departments/pwd-office';
      case 'records-information':
        return '/departments/records-office';
      case 'sangguniang-barangay':
        return '/departments/sangguniang-office';
      case 'senior-citizen-affairs':
        return '/departments/senior-office';
      case 'social-services':
        return '/departments/social-services-office';
      default:
        return '/dashboard';
    }
  };

  const userDashboardRoute = getUserDashboardRoute(user);

  if (userDashboardRoute !== '/dashboard') {
    return (
      <Box sx={{ display: 'flex', minHeight: '100vh' }}>
        <Sidebar />
        <Box sx={{ flexGrow: 1, display: 'flex', flexDirection: 'column' }}>
          <Header />
          <Box component="main" sx={{ flexGrow: 1, p: 3 }}>
            <Routes>
              {/* Department-specific routes */}
              <Route path="/departments/captain-office" element={<CaptainOffice />} />
              <Route path="/departments/secretary-office" element={<SecretaryOffice />} />
              <Route path="/departments/treasurer-office" element={<TreasurerOffice />} />
              <Route path="/departments/tanod-office" element={<TanodOffice />} />
              <Route path="/departments/health-station" element={<HealthStation />} />
              <Route path="/departments/social-services" element={<SocialServices />} />
              <Route path="/departments/emergency-response" element={<EmergencyResponse />} />
              <Route path="/departments/youth-sports-admin" element={<YouthSportsAdmin />} />
              {/* Add more department routes as they are created */}

              {/* Fallback to main dashboard */}
              <Route path="/dashboard" element={<Dashboard />} />
              <Route path="*" element={<Navigate to={userDashboardRoute} replace />} />
            </Routes>
          </Box>
        </Box>
      </Box>
    );
  }

  return (
    <Box sx={{ display: 'flex', minHeight: '100vh' }}>
      <Sidebar />
      <Box sx={{ flexGrow: 1, display: 'flex', flexDirection: 'column' }}>
        <Header />
        <Box component="main" sx={{ flexGrow: 1, p: 3 }}>
          <Routes>
            <Route
              path="/"
              element={
                <ProtectedRoute>
                  <Navigate to="/dashboard" replace />
                </ProtectedRoute>
              }
            />
            <Route
              path="/dashboard"
              element={
                <ProtectedRoute>
                  <Dashboard />
                </ProtectedRoute>
              }
            />
            <Route
              path="/profile"
              element={
                <ProtectedRoute>
                  <Profile />
                </ProtectedRoute>
              }
            />
            
            {/* Users Routes */}
            <Route
              path="/users"
              element={
                <ProtectedRoute requiredPermissions={['user:read']}>
                  <Users />
                </ProtectedRoute>
              }
            />
            <Route
              path="/users/new"
              element={
                <ProtectedRoute requiredPermissions={['user:create']}>
                  <Users />
                </ProtectedRoute>
              }
            />
            <Route
              path="/users/:id"
              element={
                <ProtectedRoute requiredPermissions={['user:read']}>
                  <Users />
                </ProtectedRoute>
              }
            />
            <Route
              path="/users/edit/:id"
              element={
                <ProtectedRoute requiredPermissions={['user:update']}>
                  <Users />
                </ProtectedRoute>
              }
            />

            {/* Departments Routes */}
            <Route
              path="/departments"
              element={
                <ProtectedRoute requiredPermissions={['department:read']}>
                  <Departments />
                </ProtectedRoute>
              }
            />
            <Route
              path="/departments/manage"
              element={
                <ProtectedRoute requiredPermissions={['department:read']}>
                  <DepartmentManagement />
                </ProtectedRoute>
              }
            />
            <Route
              path="/departments/manage/:id"
              element={
                <ProtectedRoute requiredPermissions={['department:read']}>
                  <DepartmentDetail />
                </ProtectedRoute>
              }
            />
            <Route
              path="/departments/new"
              element={
                <ProtectedRoute requiredPermissions={['department:create']}>
                  <Departments />
                </ProtectedRoute>
              }
            />
            <Route
              path="/departments/:id"
              element={
                <ProtectedRoute requiredPermissions={['department:read']}>
                  <Departments />
                </ProtectedRoute>
              }
            />

            {/* Department-Specific Dashboards */}
            <Route
              path="/departments/captain-office"
              element={
                <ProtectedRoute>
                  <CaptainOffice />
                </ProtectedRoute>
              }
            />
            <Route
              path="/departments/health-station"
              element={
                <ProtectedRoute>
                  <HealthStation />
                </ProtectedRoute>
              }
            />
            <Route
              path="/departments/treasurer-office"
              element={
                <ProtectedRoute>
                  <TreasurerOffice />
                </ProtectedRoute>
              }
            />
            <Route
              path="/departments/tanod-office"
              element={
                <ProtectedRoute>
                  <TanodOffice />
                </ProtectedRoute>
              }
            />
            <Route
              path="/departments/youth-sports-admin"
              element={
                <ProtectedRoute>
                  <YouthSportsAdmin />
                </ProtectedRoute>
              }
            />
            
            {/* Tasks Routes */}
            <Route
              path="/tasks"
              element={
                <ProtectedRoute requiredPermissions={['task:read']}>
                  <Tasks />
                </ProtectedRoute>
              }
            />
            <Route
              path="/tasks/by-department"
              element={
                <ProtectedRoute requiredPermissions={['task:read']} requiredRoles={['admin', 'super_admin']}>
                  <TasksByDepartment />
                </ProtectedRoute>
              }
            />
            <Route
              path="/tasks/new"
              element={
                <ProtectedRoute requiredPermissions={['task:create']}>
                  <Tasks />
                </ProtectedRoute>
              }
            />
            <Route
              path="/tasks/:id"
              element={
                <ProtectedRoute requiredPermissions={['task:read']}>
                  <Tasks />
                </ProtectedRoute>
              }
            />
            <Route
              path="/tasks/edit/:id"
              element={
                <ProtectedRoute requiredPermissions={['task:update']}>
                  <Tasks />
                </ProtectedRoute>
              }
            />

            {/* Documents Routes */}
            <Route
              path="/documents"
              element={
                <ProtectedRoute requiredPermissions={['document:read']}>
                  <Documents />
                </ProtectedRoute>
              }
            />
            <Route
              path="/documents/upload"
              element={
                <ProtectedRoute requiredPermissions={['document:create']}>
                  <Documents />
                </ProtectedRoute>
              }
            />
            <Route
              path="/documents/:id"
              element={
                <ProtectedRoute requiredPermissions={['document:read']}>
                  <Documents />
                </ProtectedRoute>
              }
            />

            {/* Activities Route */}
            <Route
              path="/activities"
              element={
                <ProtectedRoute>
                  <Dashboard />
                </ProtectedRoute>
              }
            />

            {/* Reports Routes */}
            <Route
              path="/reports"
              element={
                <ProtectedRoute requiredPermissions={['report:read']}>
                  <Reports />
                </ProtectedRoute>
              }
            />

            {/* Settings Routes */}
            <Route
              path="/settings"
              element={
                <ProtectedRoute requiredRoles={['admin', 'super_admin']}>
                  <Settings />
                </ProtectedRoute>
              }
            />

            {/* System Routes */}
            <Route
              path="/system"
              element={
                <ProtectedRoute requiredRoles={['super_admin']}>
                  <System />
                </ProtectedRoute>
              }
            />

            {/* Error Routes */}
            <Route path="/unauthorized" element={<Unauthorized />} />
            <Route path="/404" element={<NotFound />} />
            <Route path="*" element={<Navigate to="/404" replace />} />
          </Routes>
        </Box>
      </Box>
    </Box>
  );
};

// Main App component
function App() {
  return (
    <Provider store={store}>
      <QueryClientProvider client={queryClient}>
        <ThemeProvider theme={theme}>
          <CssBaseline />
          <Router future={{ v7_relativeSplatPath: true, v7_startTransition: true }}>
            <AuthProvider>
              <DepartmentProvider>
                <AppContent />
                <ToastContainer
                  position="top-right"
                  autoClose={5000}
                  hideProgressBar={false}
                  newestOnTop
                  closeOnClick
                  rtl={false}
                  pauseOnFocusLoss
                  draggable
                  pauseOnHover
                  theme="light"
                />
              </DepartmentProvider>
            </AuthProvider>
          </Router>
        </ThemeProvider>
      </QueryClientProvider>
    </Provider>
  );
}

export default App;
