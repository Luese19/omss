import React, { createContext, useContext, useEffect } from 'react';
import { useAuth } from '../../context/AuthContext';
import { useDepartment } from '../../context/DepartmentContext';
import { useDepartmentFilter } from '../../hooks/useDepartmentFilter';
import { getCurrentDepartmentId, isAdminUser } from '../../utils/departmentIsolation';

/**
 * Department Context for sharing isolation state across components
 */
const DepartmentIsolationContext = createContext();

/**
 * Hook to use department isolation context
 */
export const useDepartmentIsolationContext = () => {
  const context = useContext(DepartmentIsolationContext);
  if (!context) {
    throw new Error('useDepartmentIsolationContext must be used within a DepartmentContextProvider');
  }
  return context;
};

/**
 * Department Context Provider Component
 * Provides department isolation context to all child components
 */
export const DepartmentContextProvider = ({ children }) => {
  const { user } = useAuth();
  const { currentDepartment, departmentConfig, hasDepartmentAccess } = useDepartment();
  const departmentFilter = useDepartmentFilter();

  // Global department isolation state
  const isolationState = {
    // Current department information
    currentDepartment,
    departmentConfig,
    currentDepartmentId: currentDepartment,

    // User information
    user,
    isAdmin: isAdminUser(),
    userDepartmentId: user?.departmentId,

    // Access control
    hasDepartmentAccess,

    // Filtering utilities
    filterByDepartment: departmentFilter.filterByDepartment,
    validateAccess: departmentFilter.validateAccess,
    filterForDisplay: departmentFilter.filterForDisplay,
    getDepartmentStats: departmentFilter.getDepartmentStats,

    // Query utilities
    createDepartmentQuery: departmentFilter.createQuery,

    // Utility functions
    getCurrentDepartmentId: () => currentDepartment,
    isAdminUser: () => isAdminUser(),

    // Multi-department access
    hasMultiDepartmentAccess: departmentFilter.hasMultiDepartmentAccess
  };

  // Set global department context for non-React usage
  useEffect(() => {
    if (typeof window !== 'undefined') {
      window.__DEPARTMENT_CONTEXT__ = {
        currentDepartment,
        currentDepartmentId: currentDepartment,
        isAdmin: isAdminUser(),
        userDepartmentId: user?.departmentId
      };
    }
  }, [currentDepartment, user]);

  // Log department context changes for debugging
  useEffect(() => {
    if (process.env.NODE_ENV === 'development') {
      console.log('Department Isolation Context:', {
        currentDepartment,
        isAdmin: isAdminUser(),
        userDepartmentId: user?.departmentId
      });
    }
  }, [currentDepartment, user]);

  return (
    <DepartmentIsolationContext.Provider value={isolationState}>
      {children}
    </DepartmentIsolationContext.Provider>
  );
};

/**
 * Department Isolation Boundary Component
 * Creates a boundary for department isolation that can be used to wrap specific sections
 */
export const DepartmentIsolationBoundary = ({
  children,
  departmentId = null,
  enforceIsolation = true,
  fallbackComponent = null
}) => {
  const { user } = useAuth();
  const globalDepartmentFilter = useDepartmentFilter();

  // If no specific department is required, use global context
  if (!departmentId || !enforceIsolation) {
    return (
      <DepartmentContextProvider>
        {children}
      </DepartmentContextProvider>
    );
  }

  // Check if user has access to the specified department
  if (!globalDepartmentFilter.hasDepartmentAccess(departmentId)) {
    return fallbackComponent || (
      <div style={{
        padding: '20px',
        textAlign: 'center',
        color: '#d32f2f',
        backgroundColor: '#ffebee',
        borderRadius: '8px',
        margin: '20px'
      }}>
        <h3>Department Access Denied</h3>
        <p>You don't have access to the requested department.</p>
      </div>
    );
  }

  return (
    <DepartmentContextProvider>
      {children}
    </DepartmentContextProvider>
  );
};

export default DepartmentContextProvider;