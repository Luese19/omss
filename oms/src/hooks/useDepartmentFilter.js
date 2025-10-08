import { useMemo } from 'react';
import { useAuth } from '../context/AuthContext';
import { useDepartment } from '../context/DepartmentContext';
import {
  filterDataByDepartment,
  validateDepartmentAccess,
  createDepartmentQuery,
  isAdminUser,
  getCurrentDepartmentId
} from '../utils/departmentIsolation';

/**
 * Custom hook for department-specific data filtering
 * Provides utilities for filtering data based on department access
 */
export const useDepartmentFilter = () => {
  const { user } = useAuth();
  const { currentDepartment, hasDepartmentAccess } = useDepartment();

  // Memoized values for performance
  const departmentContext = useMemo(() => ({
    currentDepartmentId: currentDepartment,
    isAdmin: isAdminUser(),
    userDepartmentId: user?.departmentId,
    hasDepartmentAccess
  }), [currentDepartment, user?.departmentId, hasDepartmentAccess]);

  /**
   * Filter an array of data by department access
   * @param {Array} data - Array of data objects to filter
   * @param {Object} options - Filtering options
   * @returns {Array} Filtered data array
   */
  const filterByDepartment = useMemo(() =>
    (data, options = {}) => {
      if (!Array.isArray(data)) return [];

      return filterDataByDepartment(data, {
        departmentId: departmentContext.currentDepartmentId,
        allowAdminBypass: departmentContext.isAdmin,
        ...options
      });
    },
    [departmentContext]
  );

  /**
   * Validate access to a specific data item
   * @param {Object|string} item - Data item or item ID to validate
   * @param {Object} options - Validation options
   * @returns {boolean} True if user has access
   */
  const validateAccess = useMemo(() =>
    (item, options = {}) => {
      return validateDepartmentAccess(item, {
        departmentId: departmentContext.currentDepartmentId,
        allowAdminBypass: departmentContext.isAdmin,
        ...options
      });
    },
    [departmentContext]
  );

  /**
   * Create query constraints for department-specific data
   * @param {Array} baseConstraints - Base query constraints
   * @param {Object} options - Query options
   * @returns {Array} Query constraints with department filtering
   */
  const createQuery = useMemo(() =>
    (baseConstraints = [], options = {}) => {
      return createDepartmentQuery(baseConstraints, {
        departmentId: departmentContext.currentDepartmentId,
        allowAdminBypass: departmentContext.isAdmin,
        ...options
      });
    },
    [departmentContext]
  );

  /**
   * Filter data for display in lists/tables with department isolation
   * @param {Array} data - Raw data array
   * @param {Object} options - Display options
   * @returns {Object} Filtered data with metadata
   */
  const filterForDisplay = useMemo(() =>
    (data, options = {}) => {
      const {
        page = 1,
        limit = 10,
        sortBy = 'createdAt',
        sortOrder = 'desc',
        searchTerm = '',
        additionalFilters = {}
      } = options;

      if (!Array.isArray(data)) {
        return {
          items: [],
          totalCount: 0,
          currentPage: page,
          totalPages: 0,
          hasMore: false
        };
      }

      // First filter by department
      let filteredData = filterByDepartment(data);

      // Apply search filter if provided
      if (searchTerm) {
        const searchLower = searchTerm.toLowerCase();
        filteredData = filteredData.filter(item => {
          // Search in common fields
          const searchableFields = [
            'title',
            'name',
            'description',
            'content',
            'firstName',
            'lastName',
            'email'
          ];

          return searchableFields.some(field => {
            const value = item[field];
            return value && value.toString().toLowerCase().includes(searchLower);
          });
        });
      }

      // Apply additional filters
      Object.entries(additionalFilters).forEach(([key, value]) => {
        if (value !== undefined && value !== null && value !== '') {
          filteredData = filteredData.filter(item => item[key] === value);
        }
      });

      // Sort data
      filteredData.sort((a, b) => {
        const aValue = a[sortBy];
        const bValue = b[sortBy];

        let comparison = 0;
        if (aValue < bValue) comparison = -1;
        if (aValue > bValue) comparison = 1;

        return sortOrder === 'desc' ? -comparison : comparison;
      });

      // Apply pagination
      const totalCount = filteredData.length;
      const startIndex = (page - 1) * limit;
      const paginatedItems = filteredData.slice(startIndex, startIndex + limit);
      const totalPages = Math.ceil(totalCount / limit);
      const hasMore = startIndex + limit < totalCount;

      return {
        items: paginatedItems,
        totalCount,
        currentPage: page,
        totalPages,
        hasMore
      };
    },
    [filterByDepartment]
  );

  /**
   * Get department-specific statistics from data
   * @param {Array} data - Array of data objects
   * @param {Object} options - Statistics options
   * @returns {Object} Department-specific statistics
   */
  const getDepartmentStats = useMemo(() =>
    (data, options = {}) => {
      if (!Array.isArray(data)) return {};

      const { groupBy = 'status', countBy = 'id' } = options;

      // Filter data by department first
      const departmentData = filterByDepartment(data);

      // Group and count
      const stats = departmentData.reduce((acc, item) => {
        const key = item[groupBy] || 'unknown';
        acc[key] = (acc[key] || 0) + 1;
        return acc;
      }, {});

      return {
        total: departmentData.length,
        byGroup: stats,
        departmentId: departmentContext.currentDepartmentId
      };
    },
    [filterByDepartment, departmentContext.currentDepartmentId]
  );

  /**
   * Check if current user can access multiple departments
   * @returns {boolean} True if user has multi-department access
   */
  const hasMultiDepartmentAccess = useMemo(() => {
    if (departmentContext.isAdmin) return true;

    // Count accessible departments (this would need to be implemented based on your department structure)
    // For now, assume single department access for non-admins
    return false;
  }, [departmentContext.isAdmin]);

  return {
    // Context information
    ...departmentContext,

    // Filtering functions
    filterByDepartment,
    validateAccess,
    createQuery,
    filterForDisplay,
    getDepartmentStats,

    // Utility functions
    hasMultiDepartmentAccess,

    // Raw utilities for advanced use cases
    isAdminUser: departmentContext.isAdmin,
    getCurrentDepartmentId: () => departmentContext.currentDepartmentId
  };
};

export default useDepartmentFilter;