import React from 'react';
import { Navigate, useLocation } from 'react-router-dom';
import { useAuth } from '../../context/AuthContext';
import { useDepartment } from '../../context/DepartmentContext';

/**
 * DepartmentGuard Component
 * Provides department-level access control for routes and components
 */
const DepartmentGuard = ({
  children,
  requiredDepartment = null,
  allowedDepartments = [],
  requireDepartmentAccess = true,
  fallbackPath = null,
  showError = false
}) => {
  const { user } = useAuth();
  const { hasDepartmentAccess, currentDepartment } = useDepartment();
  const location = useLocation();

  // Admin users bypass department restrictions
  const isAdmin = user?.role === 'admin' || user?.role === 'super_admin';
  if (isAdmin) {
    return children;
  }

  // If no department access is required, allow access
  if (!requireDepartmentAccess) {
    return children;
  }

  // Check if user has a valid department
  if (!currentDepartment && requireDepartmentAccess) {
    if (showError) {
      return (
        <div style={{
          padding: '20px',
          textAlign: 'center',
          color: '#d32f2f',
          backgroundColor: '#ffebee',
          borderRadius: '8px',
          margin: '20px'
        }}>
          <h3>Department Access Required</h3>
          <p>You need to be assigned to a department to access this feature.</p>
          <p>Please contact your administrator for department assignment.</p>
        </div>
      );
    }

    return <Navigate to="/unauthorized" replace />;
  }

  // Check specific department requirements
  if (requiredDepartment) {
    if (!hasDepartmentAccess(requiredDepartment)) {
      if (fallbackPath) {
        return <Navigate to={fallbackPath} replace />;
      }

      // Redirect to user's own department dashboard
      const userDepartmentRoute = getUserDashboardRoute(user);
      return <Navigate to={userDepartmentRoute} replace />;
    }
  }

  // Check allowed departments list
  if (allowedDepartments.length > 0) {
    const hasAccessToAllowedDepartment = allowedDepartments.some(dept =>
      hasDepartmentAccess(dept)
    );

    if (!hasAccessToAllowedDepartment) {
      if (showError) {
        return (
          <div style={{
            padding: '20px',
            textAlign: 'center',
            color: '#d32f2f',
            backgroundColor: '#ffebee',
            borderRadius: '8px',
            margin: '20px'
          }}>
            <h3>Department Access Denied</h3>
            <p>You don't have access to the required department for this feature.</p>
            <p>Required departments: {allowedDepartments.join(', ')}</p>
          </div>
        );
      }

      return <Navigate to="/unauthorized" replace />;
    }
  }

  return children;
};

/**
 * Helper function to get user dashboard route (needs to be available in this scope)
 */
const getUserDashboardRoute = (user) => {
  if (!user) return '/dashboard';

  // Super Admin and Admin users go to main dashboard
  if (user.role === 'super_admin' || user.role === 'admin') {
    return '/dashboard';
  }

  // Department-specific users go to their department dashboards
  switch (user.departmentId || user.department) {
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
    default:
      return '/dashboard';
  }
};

export default DepartmentGuard;