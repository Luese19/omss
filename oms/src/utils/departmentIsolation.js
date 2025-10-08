/**
 * Department Isolation Utilities
 * Provides functions to enforce department-level data isolation
 */

import { useAuth } from '../context/AuthContext';
import { useDepartment } from '../context/DepartmentContext';

/**
 * Get current user's department ID for data isolation
 * @returns {string|null} Department ID or null if not available
 */
export const getCurrentDepartmentId = () => {
  // This function can be called from both hook and non-hook contexts
  try {
    // Try to get from React context first (in components)
    if (typeof window !== 'undefined' && window.__DEPARTMENT_CONTEXT__) {
      return window.__DEPARTMENT_CONTEXT__.currentDepartment;
    }
  } catch (error) {
    // Context not available, continue to auth-based logic
  }

  // Fallback to localStorage for server-side or non-React contexts
  try {
    const user = JSON.parse(localStorage.getItem('oms_user') || '{}');
    return user.departmentId || null;
  } catch (error) {
    return null;
  }
};

/**
 * Check if current user has admin privileges (bypass department isolation)
 * @returns {boolean} True if user is admin/super_admin
 */
export const isAdminUser = () => {
  try {
    const user = JSON.parse(localStorage.getItem('oms_user') || '{}');
    return user.role === 'admin' || user.role === 'super_admin';
  } catch (error) {
    return false;
  }
};

/**
 * Add department isolation to data object
 * @param {Object} data - Data object to add department isolation to
 * @param {Object} options - Options for department isolation
 * @returns {Object} Data object with department isolation applied
 */
export const addDepartmentIsolation = (data, options = {}) => {
  const { requireDepartmentId = true, currentUser = null } = options;

  // Skip department isolation for admin users unless explicitly required
  if (!requireDepartmentId && isAdminUser()) {
    return data;
  }

  const departmentId = getCurrentDepartmentId();

  if (!departmentId && requireDepartmentId) {
    throw new Error('Department ID is required for data isolation but not available');
  }

  return {
    ...data,
    departmentId: departmentId || null,
    // Add isolation metadata
    isolatedAt: new Date().toISOString(),
    isolatedBy: currentUser?.uid || 'system'
  };
};

/**
 * Create department-specific query constraints
 * @param {Array} baseConstraints - Base query constraints
 * @param {Object} options - Options for query constraints
 * @returns {Array} Query constraints with department isolation
 */
export const createDepartmentQuery = (baseConstraints = [], options = {}) => {
  const { includeDepartmentFilter = true, allowAdminBypass = true } = options;

  // Admin users can bypass department filtering
  if (allowAdminBypass && isAdminUser()) {
    return baseConstraints;
  }

  const departmentId = getCurrentDepartmentId();

  if (!departmentId || !includeDepartmentFilter) {
    return baseConstraints;
  }

  // Add department filter to constraints
  const { where } = require('./firebase');
  return [
    ...baseConstraints,
    where('departmentId', '==', departmentId)
  ];
};

/**
 * Filter data array by department access
 * @param {Array} data - Array of data objects to filter
 * @param {Object} options - Options for filtering
 * @returns {Array} Filtered data array
 */
export const filterDataByDepartment = (data = [], options = {}) => {
  const { allowAdminBypass = true, departmentId = null } = options;

  // Admin users can see all data
  if (allowAdminBypass && isAdminUser()) {
    return data;
  }

  const currentDepartmentId = departmentId || getCurrentDepartmentId();

  if (!currentDepartmentId) {
    return [];
  }

  return data.filter(item => {
    // Check if item has departmentId field
    if (item.departmentId) {
      return item.departmentId === currentDepartmentId;
    }

    // Check if item has department field (legacy support)
    if (item.department) {
      return item.department === currentDepartmentId;
    }

    // If no department field, include for backward compatibility
    // This allows existing data without department isolation to still be visible
    return true;
  });
};

/**
 * Validate department access for specific data item
 * @param {Object|string} item - Data item or item ID to validate
 * @param {Object} options - Options for validation
 * @returns {boolean} True if user has access to the item
 */
export const validateDepartmentAccess = (item, options = {}) => {
  const { allowAdminBypass = true, requireDepartmentId = false } = options;

  // Admin users have access to everything
  if (allowAdminBypass && isAdminUser()) {
    return true;
  }

  const departmentId = getCurrentDepartmentId();

  if (!departmentId) {
    return !requireDepartmentId; // Allow access if department not required
  }

  // Handle string ID input
  if (typeof item === 'string') {
    // For ID-only validation, we need to fetch the item first
    // This is a placeholder - actual implementation would depend on data source
    return true;
  }

  // Check item department fields
  if (item.departmentId) {
    return item.departmentId === departmentId;
  }

  if (item.department) {
    return item.department === departmentId;
  }

  // If no department field and not requiring department ID, allow access
  return !requireDepartmentId;
};

/**
 * Department isolation middleware for API calls
 * @param {Function} apiFunction - API function to wrap with department isolation
 * @param {Object} options - Options for the middleware
 * @returns {Function} Wrapped API function with department isolation
 */
export const withDepartmentIsolation = (apiFunction, options = {}) => {
  return async (...args) => {
    const { enforceIsolation = true, currentUser = null } = options;

    if (!enforceIsolation) {
      return apiFunction(...args);
    }

    // Add current user context for isolation
    const enhancedOptions = {
      ...options,
      currentUser: currentUser || JSON.parse(localStorage.getItem('oms_user') || '{}')
    };

    // Apply department isolation to the API call
    const result = await apiFunction(...args, enhancedOptions);

    // Apply department filtering to results if needed
    if (result && result.data) {
      if (Array.isArray(result.data)) {
        result.data = filterDataByDepartment(result.data, options);
      } else if (result.data.items && Array.isArray(result.data.items)) {
        result.data.items = filterDataByDepartment(result.data.items, options);
      }
    }

    return result;
  };
};

/**
 * Hook for department isolation in React components
 * @returns {Object} Department isolation utilities for React components
 */
export const useDepartmentIsolation = () => {
  const { user } = useAuth();
  const { currentDepartment, hasDepartmentAccess } = useDepartment();

  return {
    currentDepartmentId: currentDepartment,
    isAdmin: user?.role === 'admin' || user?.role === 'super_admin',
    addDepartmentIsolation: (data, options = {}) =>
      addDepartmentIsolation(data, { ...options, currentUser: user }),
    filterDataByDepartment: (data, options = {}) =>
      filterDataByDepartment(data, { ...options, departmentId: currentDepartment }),
    validateDepartmentAccess: (item, options = {}) =>
      validateDepartmentAccess(item, { ...options, departmentId: currentDepartment }),
    hasDepartmentAccess,
    getCurrentDepartmentId: () => currentDepartment
  };
};

export default {
  getCurrentDepartmentId,
  isAdminUser,
  addDepartmentIsolation,
  createDepartmentQuery,
  filterDataByDepartment,
  validateDepartmentAccess,
  withDepartmentIsolation,
  useDepartmentIsolation
};