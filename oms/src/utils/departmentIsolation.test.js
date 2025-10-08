/**
 * Department Isolation Test Suite
 * Comprehensive tests for department isolation functionality
 */

import {
  addDepartmentIsolation,
  createDepartmentQuery,
  filterDataByDepartment,
  validateDepartmentAccess,
  isAdminUser,
  getCurrentDepartmentId
} from './departmentIsolation';

// Mock localStorage for testing
const mockLocalStorage = {
  getItem: (key) => mockLocalStorage.store[key] || null,
  setItem: (key, value) => { mockLocalStorage.store[key] = value; },
  removeItem: (key) => { delete mockLocalStorage.store[key]; },
  store: {}
};

// Mock window object
Object.defineProperty(window, 'localStorage', {
  value: mockLocalStorage,
  writable: true
});

// Test data
const mockUsers = {
  admin: {
    uid: 'admin-uid',
    role: 'admin',
    departmentId: 'dept-admin',
    firstName: 'Admin',
    lastName: 'User'
  },
  employee: {
    uid: 'emp-uid',
    role: 'employee',
    departmentId: 'dept-health',
    firstName: 'Health',
    lastName: 'Worker'
  },
  staff: {
    uid: 'staff-uid',
    role: 'staff',
    departmentId: 'dept-treasurer',
    firstName: 'Treasury',
    lastName: 'Staff'
  }
};

const mockTasks = [
  {
    id: 'task-1',
    title: 'Health Task 1',
    departmentId: 'dept-health',
    assignedTo: 'emp-uid',
    status: 'pending'
  },
  {
    id: 'task-2',
    title: 'Treasury Task 1',
    departmentId: 'dept-treasurer',
    assignedTo: 'staff-uid',
    status: 'in_progress'
  },
  {
    id: 'task-3',
    title: 'Cross Department Task',
    departmentId: 'dept-health',
    assignedTo: 'admin-uid',
    status: 'completed'
  }
];

describe('Department Isolation Utilities', () => {
  beforeEach(() => {
    // Clear localStorage before each test
    mockLocalStorage.store = {};
  });

  describe('isAdminUser', () => {
    test('should return true for admin users', () => {
      mockLocalStorage.store['oms_user'] = JSON.stringify(mockUsers.admin);
      expect(isAdminUser()).toBe(true);
    });

    test('should return false for non-admin users', () => {
      mockLocalStorage.store['oms_user'] = JSON.stringify(mockUsers.employee);
      expect(isAdminUser()).toBe(false);
    });

    test('should return false when no user in localStorage', () => {
      expect(isAdminUser()).toBe(false);
    });
  });

  describe('getCurrentDepartmentId', () => {
    test('should return department ID from localStorage', () => {
      mockLocalStorage.store['oms_user'] = JSON.stringify(mockUsers.employee);
      expect(getCurrentDepartmentId()).toBe('dept-health');
    });

    test('should return null when no user in localStorage', () => {
      expect(getCurrentDepartmentId()).toBeNull();
    });
  });

  describe('addDepartmentIsolation', () => {
    test('should add department isolation to data object', () => {
      mockLocalStorage.store['oms_user'] = JSON.stringify(mockUsers.employee);

      const data = { title: 'Test Task' };
      const result = addDepartmentIsolation(data, { currentUser: mockUsers.employee });

      expect(result).toEqual({
        title: 'Test Task',
        departmentId: 'dept-health',
        isolatedAt: expect.any(String),
        isolatedBy: 'emp-uid'
      });
    });

    test('should throw error when department ID required but not available', () => {
      mockLocalStorage.store['oms_user'] = JSON.stringify({
        ...mockUsers.employee,
        departmentId: null
      });

      const data = { title: 'Test Task' };
      expect(() => {
        addDepartmentIsolation(data, { requireDepartmentId: true });
      }).toThrow('Department ID is required for data isolation but not available');
    });

    test('should skip isolation for admin users when not required', () => {
      mockLocalStorage.store['oms_user'] = JSON.stringify(mockUsers.admin);

      const data = { title: 'Test Task' };
      const result = addDepartmentIsolation(data, {
        currentUser: mockUsers.admin,
        requireDepartmentId: false
      });

      expect(result).toEqual({
        title: 'Test Task'
      });
    });
  });

  describe('filterDataByDepartment', () => {
    test('should filter data for employee user', () => {
      mockLocalStorage.store['oms_user'] = JSON.stringify(mockUsers.employee);

      const result = filterDataByDepartment(mockTasks, {
        departmentId: 'dept-health',
        allowAdminBypass: false
      });

      expect(result).toHaveLength(2);
      expect(result.map(t => t.id)).toEqual(['task-1', 'task-3']);
    });

    test('should return all data for admin users', () => {
      mockLocalStorage.store['oms_user'] = JSON.stringify(mockUsers.admin);

      const result = filterDataByDepartment(mockTasks, {
        allowAdminBypass: true
      });

      expect(result).toHaveLength(3);
    });

    test('should filter by specific department ID', () => {
      const result = filterDataByDepartment(mockTasks, {
        departmentId: 'dept-treasurer',
        allowAdminBypass: false
      });

      expect(result).toHaveLength(1);
      expect(result[0].id).toBe('task-2');
    });

    test('should handle data without department fields', () => {
      const dataWithoutDepartment = [
        { id: 'item-1', name: 'Item 1' },
        { id: 'item-2', name: 'Item 2', departmentId: 'dept-health' }
      ];

      const result = filterDataByDepartment(dataWithoutDepartment, {
        departmentId: 'dept-health',
        allowAdminBypass: false
      });

      expect(result).toHaveLength(1);
      expect(result[0].id).toBe('item-2');
    });
  });

  describe('validateDepartmentAccess', () => {
    test('should allow access for admin users', () => {
      mockLocalStorage.store['oms_user'] = JSON.stringify(mockUsers.admin);

      const result = validateDepartmentAccess(mockTasks[0], {
        allowAdminBypass: true
      });

      expect(result).toBe(true);
    });

    test('should validate department access for regular users', () => {
      mockLocalStorage.store['oms_user'] = JSON.stringify(mockUsers.employee);

      const healthTask = mockTasks[0]; // dept-health
      const treasuryTask = mockTasks[1]; // dept-treasurer

      expect(validateDepartmentAccess(healthTask, {
        allowAdminBypass: false
      })).toBe(true);

      expect(validateDepartmentAccess(treasuryTask, {
        allowAdminBypass: false
      })).toBe(false);
    });

    test('should handle string ID input', () => {
      mockLocalStorage.store['oms_user'] = JSON.stringify(mockUsers.employee);

      // For string IDs, should return true (would need actual data fetch in real implementation)
      expect(validateDepartmentAccess('task-1')).toBe(true);
    });

    test('should allow access when department not required', () => {
      mockLocalStorage.store['oms_user'] = JSON.stringify(mockUsers.employee);

      const taskWithoutDepartment = { id: 'task-no-dept', title: 'No Department' };

      expect(validateDepartmentAccess(taskWithoutDepartment, {
        requireDepartmentId: false
      })).toBe(true);
    });
  });

  describe('createDepartmentQuery', () => {
    test('should add department filter for non-admin users', () => {
      mockLocalStorage.store['oms_user'] = JSON.stringify(mockUsers.employee);

      const baseConstraints = [
        { field: 'status', operator: '==', value: 'pending' }
      ];

      const result = createDepartmentQuery(baseConstraints, {
        allowAdminBypass: false
      });

      expect(result).toHaveLength(2);
      expect(result[1]).toEqual({
        field: 'departmentId',
        operator: '==',
        value: 'dept-health'
      });
    });

    test('should not add department filter for admin users', () => {
      mockLocalStorage.store['oms_user'] = JSON.stringify(mockUsers.admin);

      const baseConstraints = [
        { field: 'status', operator: '==', value: 'pending' }
      ];

      const result = createDepartmentQuery(baseConstraints, {
        allowAdminBypass: true
      });

      expect(result).toHaveLength(1);
      expect(result[0]).toEqual(baseConstraints[0]);
    });
  });
});

describe('Integration Tests', () => {
  beforeEach(() => {
    mockLocalStorage.store = {};
  });

  test('should handle complete workflow for employee user', () => {
    // Set up employee user
    mockLocalStorage.store['oms_user'] = JSON.stringify(mockUsers.employee);

    // 1. Create task with department isolation
    const taskData = { title: 'New Health Task', description: 'Test task' };
    const isolatedTask = addDepartmentIsolation(taskData, {
      currentUser: mockUsers.employee
    });

    expect(isolatedTask.departmentId).toBe('dept-health');

    // 2. Filter existing tasks for this user
    const userTasks = filterDataByDepartment(mockTasks, {
      departmentId: 'dept-health',
      allowAdminBypass: false
    });

    expect(userTasks).toHaveLength(2);
    expect(userTasks.every(task => task.departmentId === 'dept-health')).toBe(true);

    // 3. Validate access to tasks
    userTasks.forEach(task => {
      expect(validateDepartmentAccess(task, {
        allowAdminBypass: false
      })).toBe(true);
    });

    // 4. Try to access task from different department
    const otherDepartmentTask = mockTasks[1]; // Treasury task
    expect(validateDepartmentAccess(otherDepartmentTask, {
      allowAdminBypass: false
    })).toBe(false);
  });

  test('should handle complete workflow for admin user', () => {
    // Set up admin user
    mockLocalStorage.store['oms_user'] = JSON.stringify(mockUsers.admin);

    // 1. Admin should see all data
    const allTasks = filterDataByDepartment(mockTasks, {
      allowAdminBypass: true
    });

    expect(allTasks).toHaveLength(3);

    // 2. Admin should have access to all tasks
    mockTasks.forEach(task => {
      expect(validateDepartmentAccess(task, {
        allowAdminBypass: true
      })).toBe(true);
    });

    // 3. Admin should not need department isolation for new data
    const taskData = { title: 'Admin Task' };
    const isolatedTask = addDepartmentIsolation(taskData, {
      currentUser: mockUsers.admin,
      requireDepartmentId: false
    });

    expect(isolatedTask.departmentId).toBeUndefined();
  });
});