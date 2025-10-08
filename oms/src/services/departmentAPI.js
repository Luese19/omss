/**
 * Department-Aware API Service
 * Provides API methods with automatic department boundary enforcement
 */

import { firebaseAPI } from './firebaseAPI';
import { addDepartmentIsolation, filterDataByDepartment, validateDepartmentAccess, isAdminUser } from '../utils/departmentIsolation';
import { validateDepartmentPermission } from '../utils/permissions';

/**
 * Department-enforced API wrapper
 */
class DepartmentAPI {
  constructor() {
    this.user = null;
    this.currentDepartment = null;
  }

  /**
   * Initialize with user context
   * @param {Object} user - Current user object
   * @param {string} departmentId - Current department ID
   */
  initialize(user, departmentId) {
    this.user = user;
    this.currentDepartment = departmentId;
  }

  /**
   * Enforce department boundary for API operation
   * @param {string} operation - Operation type (create, read, update, delete)
   * @param {string} resource - Resource type (tasks, documents, etc.)
   * @param {Object} data - Data being operated on
   * @param {Object} options - Additional options
   * @returns {Object} Validation result
   */
  enforceBoundary(operation, resource, data = {}, options = {}) {
    const { targetDepartmentId = null, requirePermission = null } = options;

    // Admin users bypass boundary enforcement
    if (isAdminUser(this.user)) {
      return { allowed: true, reason: 'admin_access' };
    }

    // Check permission if required
    if (requirePermission) {
      const permissionValidation = validateDepartmentPermission(
        this.user,
        requirePermission,
        targetDepartmentId || this.currentDepartment
      );

      if (!permissionValidation.allowed) {
        return permissionValidation;
      }
    }

    // For create operations, ensure department isolation is applied
    if (operation === 'create') {
      try {
        addDepartmentIsolation(data, {
          currentUser: this.user,
          requireDepartmentId: true
        });
        return { allowed: true, reason: 'data_isolated' };
      } catch (error) {
        return { allowed: false, reason: 'isolation_failed', error: error.message };
      }
    }

    // For read operations, validate department access
    if (operation === 'read') {
      if (Array.isArray(data)) {
        const filteredData = filterDataByDepartment(data, {
          departmentId: this.currentDepartment,
          allowAdminBypass: false
        });

        if (filteredData.length !== data.length) {
          return {
            allowed: true,
            reason: 'data_filtered',
            originalCount: data.length,
            filteredCount: filteredData.length
          };
        }
      } else if (data && typeof data === 'object') {
        const hasAccess = validateDepartmentAccess(data, {
          departmentId: this.currentDepartment,
          allowAdminBypass: false
        });

        if (!hasAccess) {
          return { allowed: false, reason: 'access_denied' };
        }
      }

      return { allowed: true, reason: 'access_granted' };
    }

    // For update/delete operations, validate ownership/access
    if (operation === 'update' || operation === 'delete') {
      if (data && typeof data === 'object') {
        const hasAccess = validateDepartmentAccess(data, {
          departmentId: this.currentDepartment,
          allowAdminBypass: false
        });

        if (!hasAccess) {
          return { allowed: false, reason: 'ownership_required' };
        }
      }

      return { allowed: true, reason: 'access_granted' };
    }

    return { allowed: true, reason: 'no_boundary_check' };
  }

  /**
   * Execute API call with department boundary enforcement
   * @param {Function} apiFunction - API function to execute
   * @param {string} operation - Operation type
   * @param {string} resource - Resource type
   * @param {Array} args - Arguments for the API function
   * @param {Object} options - Enforcement options
   * @returns {Promise} API call result
   */
  async executeWithBoundary(apiFunction, operation, resource, args = [], options = {}) {
    const { skipBoundaryCheck = false, customValidation = null } = options;

    // Skip boundary enforcement if requested
    if (skipBoundaryCheck) {
      return apiFunction(...args);
    }

    // Use custom validation if provided
    if (customValidation) {
      const customResult = await customValidation(this.user, this.currentDepartment, operation, resource, ...args);
      if (!customResult.allowed) {
        throw new Error(`Department boundary violation: ${customResult.reason}`);
      }
    } else {
      // Apply standard boundary enforcement
      const boundaryCheck = this.enforceBoundary(operation, resource, args[0], options);

      if (!boundaryCheck.allowed) {
        throw new Error(`Department boundary violation: ${boundaryCheck.reason}`);
      }
    }

    // Execute the API function
    const result = await apiFunction(...args);

    // Apply post-processing filtering if needed
    if (result && result.data) {
      if (operation === 'read' && Array.isArray(result.data)) {
        result.data = filterDataByDepartment(result.data, {
          departmentId: this.currentDepartment,
          allowAdminBypass: false
        });
      }
    }

    return result;
  }

  // Task API with department enforcement
  async getTasks(options = {}) {
    return this.executeWithBoundary(
      firebaseAPI.tasks.getTasks,
      'read',
      'tasks',
      [{ ...options, currentUser: this.user }],
      { requirePermission: 'task:read' }
    );
  }

  async createTask(taskData) {
    return this.executeWithBoundary(
      firebaseAPI.tasks.createTask,
      'create',
      'tasks',
      [taskData],
      { requirePermission: 'task:create' }
    );
  }

  async updateTask(taskId, taskData) {
    return this.executeWithBoundary(
      firebaseAPI.tasks.updateTask,
      'update',
      'tasks',
      [taskId, taskData],
      { requirePermission: 'task:update' }
    );
  }

  async deleteTask(taskId) {
    return this.executeWithBoundary(
      firebaseAPI.tasks.deleteTask,
      'delete',
      'tasks',
      [taskId],
      { requirePermission: 'task:delete' }
    );
  }

  // Document API with department enforcement
  async getDocuments(options = {}) {
    return this.executeWithBoundary(
      firebaseAPI.documents.getDocuments,
      'read',
      'documents',
      [options],
      { requirePermission: 'document:read' }
    );
  }

  async createDocument(documentData) {
    return this.executeWithBoundary(
      firebaseAPI.documents.createDocument,
      'create',
      'documents',
      [documentData],
      { requirePermission: 'document:create' }
    );
  }

  async uploadDocument(file, metadata = {}) {
    return this.executeWithBoundary(
      firebaseAPI.documents.uploadDocument,
      'create',
      'documents',
      [file, metadata],
      { requirePermission: 'document:create' }
    );
  }

  async updateDocument(documentId, documentData) {
    return this.executeWithBoundary(
      firebaseAPI.documents.updateDocument,
      'update',
      'documents',
      [documentId, documentData],
      { requirePermission: 'document:update' }
    );
  }

  async deleteDocument(documentId) {
    return this.executeWithBoundary(
      firebaseAPI.documents.deleteDocument,
      'delete',
      'documents',
      [documentId],
      { requirePermission: 'document:delete' }
    );
  }

  // User API with department enforcement
  async getUsers(options = {}) {
    return this.executeWithBoundary(
      firebaseAPI.users.getUsers,
      'read',
      'users',
      [options],
      { requirePermission: 'user:read' }
    );
  }

  async createUser(userData) {
    return this.executeWithBoundary(
      firebaseAPI.users.createUser,
      'create',
      'users',
      [userData],
      { requirePermission: 'user:create' }
    );
  }

  async updateUser(userId, userData) {
    return this.executeWithBoundary(
      firebaseAPI.users.updateUser,
      'update',
      'users',
      [userId, userData],
      { requirePermission: 'user:update' }
    );
  }

  async deleteUser(userId) {
    return this.executeWithBoundary(
      firebaseAPI.users.deleteUser,
      'delete',
      'users',
      [userId],
      { requirePermission: 'user:delete' }
    );
  }

  // Department API with enforcement
  async getDepartments(options = {}) {
    return this.executeWithBoundary(
      firebaseAPI.departments.getDepartments,
      'read',
      'departments',
      [options],
      { requirePermission: 'department:read' }
    );
  }

  async createDepartment(departmentData) {
    return this.executeWithBoundary(
      firebaseAPI.departments.createDepartment,
      'create',
      'departments',
      [departmentData],
      { requirePermission: 'department:create' }
    );
  }

  async updateDepartment(departmentId, departmentData) {
    return this.executeWithBoundary(
      firebaseAPI.departments.updateDepartment,
      'update',
      'departments',
      [departmentId, departmentData],
      { requirePermission: 'department:update' }
    );
  }

  async deleteDepartment(departmentId) {
    return this.executeWithBoundary(
      firebaseAPI.departments.deleteDepartment,
      'delete',
      'departments',
      [departmentId],
      { requirePermission: 'department:delete' }
    );
  }
}

// Create singleton instance
const departmentAPI = new DepartmentAPI();

// Initialize with current user context (this would typically be called from AuthContext)
export const initializeDepartmentAPI = (user, departmentId) => {
  departmentAPI.initialize(user, departmentId);
};

// Export the API instance and class
export { DepartmentAPI };
export default departmentAPI;