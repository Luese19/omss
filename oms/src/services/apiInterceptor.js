/**
 * API Interceptor for Department Boundary Enforcement
 * Automatically applies department isolation to all API calls
 */

import { firebaseAPI } from './firebaseAPI';
import departmentAPI from './departmentAPI';
import { addDepartmentIsolation, filterDataByDepartment, isAdminUser } from '../utils/departmentIsolation';

/**
 * API Interceptor class
 */
class APIInterceptor {
  constructor() {
    this.originalAPI = { ...firebaseAPI };
    this.isInitialized = false;
    this.user = null;
    this.currentDepartment = null;
  }

  /**
   * Initialize the interceptor with user context
   * @param {Object} user - Current user object
   * @param {string} departmentId - Current department ID
   */
  initialize(user, departmentId) {
    this.user = user;
    this.currentDepartment = departmentId;
    this.isInitialized = true;

    // Initialize department API
    departmentAPI.initialize(user, departmentId);

    console.log('API Interceptor initialized with department:', departmentId);
  }

  /**
   * Create department-aware wrapper for API methods
   * @param {Function} originalMethod - Original API method
   * @param {string} operation - Operation type (create, read, update, delete)
   * @param {string} resource - Resource type
   * @param {Object} options - Method options
   * @returns {Function} Wrapped method with department enforcement
   */
  createDepartmentAwareMethod(originalMethod, operation, resource, options = {}) {
    return async (...args) => {
      if (!this.isInitialized) {
        console.warn('API Interceptor not initialized, using original method');
        return originalMethod(...args);
      }

      try {
        // Use department API for enforcement
        return await departmentAPI.executeWithBoundary(
          originalMethod,
          operation,
          resource,
          args,
          options
        );
      } catch (error) {
        console.error(`Department boundary error in ${resource}.${operation}:`, error.message);

        // If it's a boundary violation, provide helpful error message
        if (error.message.includes('Department boundary violation')) {
          throw new Error(
            `Access denied: ${error.message}. ` +
            `You can only ${operation} ${resource} within your department (${this.currentDepartment}). ` +
            `Contact your administrator for cross-department access.`
          );
        }

        // Re-throw other errors
        throw error;
      }
    };
  }

  /**
   * Intercept and wrap Firebase API methods
   * @returns {Object} Intercepted API object
   */
  interceptAPI() {
    const interceptedAPI = { ...this.originalAPI };

    // Intercept task methods
    if (interceptedAPI.tasks) {
      const taskMethods = ['getTasks', 'createTask', 'updateTask', 'deleteTask'];
      taskMethods.forEach(method => {
        if (interceptedAPI.tasks[method]) {
          interceptedAPI.tasks[method] = this.createDepartmentAwareMethod(
            interceptedAPI.tasks[method],
            method.includes('get') ? 'read' : method.includes('create') ? 'create' : method.includes('delete') ? 'delete' : 'update',
            'tasks',
            { requirePermission: `task:${method.includes('get') ? 'read' : method.includes('create') ? 'create' : method.includes('delete') ? 'delete' : 'update'}` }
          );
        }
      });
    }

    // Intercept document methods
    if (interceptedAPI.documents) {
      const documentMethods = ['getDocuments', 'createDocument', 'uploadDocument', 'updateDocument', 'deleteDocument'];
      documentMethods.forEach(method => {
        if (interceptedAPI.documents[method]) {
          interceptedAPI.documents[method] = this.createDepartmentAwareMethod(
            interceptedAPI.documents[method],
            method.includes('get') ? 'read' : method.includes('create') || method.includes('upload') ? 'create' : method.includes('delete') ? 'delete' : 'update',
            'documents',
            { requirePermission: `document:${method.includes('get') ? 'read' : method.includes('create') || method.includes('upload') ? 'create' : method.includes('delete') ? 'delete' : 'update'}` }
          );
        }
      });
    }

    // Intercept user methods
    if (interceptedAPI.users) {
      const userMethods = ['getUsers', 'createUser', 'updateUser', 'deleteUser'];
      userMethods.forEach(method => {
        if (interceptedAPI.users[method]) {
          interceptedAPI.users[method] = this.createDepartmentAwareMethod(
            interceptedAPI.users[method],
            method.includes('get') ? 'read' : method.includes('create') ? 'create' : method.includes('delete') ? 'delete' : 'update',
            'users',
            { requirePermission: `user:${method.includes('get') ? 'read' : method.includes('create') ? 'create' : method.includes('delete') ? 'delete' : 'update'}` }
          );
        }
      });
    }

    // Intercept department methods
    if (interceptedAPI.departments) {
      const departmentMethods = ['getDepartments', 'createDepartment', 'updateDepartment', 'deleteDepartment'];
      departmentMethods.forEach(method => {
        if (interceptedAPI.departments[method]) {
          interceptedAPI.departments[method] = this.createDepartmentAwareMethod(
            interceptedAPI.departments[method],
            method.includes('get') ? 'read' : method.includes('create') ? 'create' : method.includes('delete') ? 'delete' : 'update',
            'departments',
            { requirePermission: `department:${method.includes('get') ? 'read' : method.includes('create') ? 'create' : method.includes('delete') ? 'delete' : 'update'}` }
          );
        }
      });
    }

    return interceptedAPI;
  }

  /**
   * Get intercepted API instance
   * @returns {Object} API instance with department enforcement
   */
  getInterceptedAPI() {
    if (!this.isInitialized) {
      console.warn('API Interceptor not initialized, returning original API');
      return this.originalAPI;
    }

    return this.interceptAPI();
  }

  /**
   * Apply department filtering to query results
   * @param {Array} data - Data array to filter
   * @param {Object} options - Filtering options
   * @returns {Array} Filtered data
   */
  applyDepartmentFilter(data, options = {}) {
    if (!this.isInitialized || isAdminUser(this.user)) {
      return data;
    }

    return filterDataByDepartment(data, {
      departmentId: this.currentDepartment,
      allowAdminBypass: false,
      ...options
    });
  }

  /**
   * Validate department access for data operation
   * @param {string} operation - Operation type
   * @param {string} resource - Resource type
   * @param {Object} data - Data being operated on
   * @returns {boolean} True if access is allowed
   */
  validateAccess(operation, resource, data = {}) {
    if (!this.isInitialized) return true;

    return departmentAPI.enforceBoundary(operation, resource, data).allowed;
  }
}

// Create singleton instance
const apiInterceptor = new APIInterceptor();

// Export functions to work with the interceptor
export const initializeAPIInterceptor = (user, departmentId) => {
  apiInterceptor.initialize(user, departmentId);
};

export const getInterceptedAPI = () => {
  return apiInterceptor.getInterceptedAPI();
};

export const applyDepartmentFilter = (data, options) => {
  return apiInterceptor.applyDepartmentFilter(data, options);
};

export const validateAPIAccess = (operation, resource, data) => {
  return apiInterceptor.validateAccess(operation, resource, data);
};

// Export the interceptor instance and class
export { APIInterceptor };
export default apiInterceptor;