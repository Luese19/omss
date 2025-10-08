import React from 'react';
import { useAuth } from '../../context/AuthContext';
import { useDepartment } from '../../context/DepartmentContext';
import { useDepartmentFilter } from '../../hooks/useDepartmentFilter';
import { filterDataByDepartment, validateDepartmentAccess } from '../../utils/departmentIsolation';

/**
 * Higher-Order Component for Department Isolation
 * Wraps components with department isolation functionality
 */
export const withDepartmentIsolation = (WrappedComponent, options = {}) => {
  const {
    requireAuth = true,
    enforceDepartmentFilter = true,
    showDepartmentIndicator = false,
    allowedDepartments = [],
    requiredPermissions = [],
    fallbackComponent = null
  } = options;

  return function DepartmentIsolatedComponent(props) {
    const { isAuthenticated, hasPermission, user } = useAuth();
    const { currentDepartment, hasDepartmentAccess } = useDepartment();
    const departmentFilter = useDepartmentFilter();

    // Check authentication if required
    if (requireAuth && !isAuthenticated) {
      return fallbackComponent || <div>Please log in to access this feature.</div>;
    }

    // Check permissions if required
    if (requiredPermissions.length > 0) {
      const hasRequiredPermissions = requiredPermissions.every(permission =>
        hasPermission(permission)
      );

      if (!hasRequiredPermissions) {
        return fallbackComponent || <div>You don't have permission to access this feature.</div>;
      }
    }

    // Check department access if required
    if (enforceDepartmentFilter && !departmentFilter.isAdmin) {
      if (allowedDepartments.length > 0) {
        const hasAccessToAllowedDepartment = allowedDepartments.some(dept =>
          hasDepartmentAccess(dept)
        );

        if (!hasAccessToAllowedDepartment) {
          return fallbackComponent || (
            <div>
              You don't have access to the required department for this feature.
              Required departments: {allowedDepartments.join(', ')}
            </div>
          );
        }
      }

      if (!currentDepartment) {
        return fallbackComponent || (
          <div>
            You need to be assigned to a department to access this feature.
            Please contact your administrator.
          </div>
        );
      }
    }

    // Prepare enhanced props with department isolation utilities
    const enhancedProps = {
      ...props,

      // Department context
      departmentContext: {
        currentDepartment,
        currentDepartmentId: currentDepartment,
        isAdmin: departmentFilter.isAdmin,
        userDepartmentId: user?.departmentId,
        hasDepartmentAccess
      },

      // Department filtering utilities
      departmentFilter: {
        ...departmentFilter,
        filterByDepartment: departmentFilter.filterByDepartment,
        validateAccess: departmentFilter.validateAccess,
        filterForDisplay: departmentFilter.filterForDisplay,
        getDepartmentStats: departmentFilter.getDepartmentStats
      },

      // Raw utilities for advanced use cases
      departmentUtils: {
        filterDataByDepartment,
        validateDepartmentAccess,
        isAdminUser: departmentFilter.isAdmin,
        getCurrentDepartmentId: departmentFilter.getCurrentDepartmentId
      },

      // Component metadata
      isolationInfo: {
        isDepartmentIsolated: enforceDepartmentFilter,
        showDepartmentIndicator,
        allowedDepartments,
        requiredPermissions
      }
    };

    return <WrappedComponent {...enhancedProps} />;
  };
};

/**
 * Department Isolation Wrapper Component
 * Can be used as a wrapper instead of HOC for more flexibility
 */
export const DepartmentIsolationWrapper = ({
  children,
  requireAuth = true,
  enforceDepartmentFilter = true,
  showDepartmentIndicator = false,
  allowedDepartments = [],
  requiredPermissions = [],
  fallbackComponent = null,
  ...wrapperProps
}) => {
  const { isAuthenticated, hasPermission, user } = useAuth();
  const { currentDepartment, hasDepartmentAccess } = useDepartment();
  const departmentFilter = useDepartmentFilter();

  // Check authentication if required
  if (requireAuth && !isAuthenticated) {
    return fallbackComponent || <div>Please log in to access this feature.</div>;
  }

  // Check permissions if required
  if (requiredPermissions.length > 0) {
    const hasRequiredPermissions = requiredPermissions.every(permission =>
      hasPermission(permission)
    );

    if (!hasRequiredPermissions) {
      return fallbackComponent || <div>You don't have permission to access this feature.</div>;
    }
  }

  // Check department access if required
  if (enforceDepartmentFilter && !departmentFilter.isAdmin) {
    if (allowedDepartments.length > 0) {
      const hasAccessToAllowedDepartment = allowedDepartments.some(dept =>
        hasDepartmentAccess(dept)
      );

      if (!hasAccessToAllowedDepartment) {
        return fallbackComponent || (
          <div>
            You don't have access to the required department for this feature.
            Required departments: {allowedDepartments.join(', ')}
          </div>
        );
      }
    }

    if (!currentDepartment) {
      return fallbackComponent || (
        <div>
          You need to be assigned to a department to access this feature.
          Please contact your administrator.
        </div>
      );
    }
  }

  // Clone children with enhanced props
  const enhancedChildren = React.Children.map(children, child => {
    if (React.isValidElement(child)) {
      return React.cloneElement(child, {
        ...wrapperProps,

        // Department context
        departmentContext: {
          currentDepartment,
          currentDepartmentId: currentDepartment,
          isAdmin: departmentFilter.isAdmin,
          userDepartmentId: user?.departmentId,
          hasDepartmentAccess
        },

        // Department filtering utilities
        departmentFilter: {
          ...departmentFilter,
          filterByDepartment: departmentFilter.filterByDepartment,
          validateAccess: departmentFilter.validateAccess,
          filterForDisplay: departmentFilter.filterForDisplay,
          getDepartmentStats: departmentFilter.getDepartmentStats
        },

        // Raw utilities for advanced use cases
        departmentUtils: {
          filterDataByDepartment,
          validateDepartmentAccess,
          isAdminUser: departmentFilter.isAdmin,
          getCurrentDepartmentId: departmentFilter.getCurrentDepartmentId
        },

        // Component metadata
        isolationInfo: {
          isDepartmentIsolated: enforceDepartmentFilter,
          showDepartmentIndicator,
          allowedDepartments,
          requiredPermissions
        }
      });
    }
    return child;
  });

  return <>{enhancedChildren}</>;
};

export default withDepartmentIsolation;