/**
 * Department Isolation Test Runner
 * Interactive test suite for department isolation functionality
 */

import {
  addDepartmentIsolation,
  createDepartmentQuery,
  filterDataByDepartment,
  validateDepartmentAccess,
  isAdminUser,
  getCurrentDepartmentId
} from './departmentIsolation';
import { validateDepartmentPermission } from './permissions';

// Test configuration
const TEST_USERS = {
  admin: {
    uid: 'test-admin-uid',
    email: 'admin@test.com',
    role: 'admin',
    departmentId: 'dept-admin',
    firstName: 'Test',
    lastName: 'Admin'
  },
  healthEmployee: {
    uid: 'test-health-uid',
    email: 'health@test.com',
    role: 'employee',
    departmentId: 'dept-health',
    firstName: 'Health',
    lastName: 'Employee'
  },
  treasuryStaff: {
    uid: 'test-treasury-uid',
    email: 'treasury@test.com',
    role: 'staff',
    departmentId: 'dept-treasurer',
    firstName: 'Treasury',
    lastName: 'Staff'
  }
};

const TEST_DATA = {
  tasks: [
    {
      id: 'task-health-1',
      title: 'Health Inspection',
      departmentId: 'dept-health',
      assignedTo: 'test-health-uid',
      status: 'pending',
      description: 'Monthly health inspection'
    },
    {
      id: 'task-treasury-1',
      title: 'Budget Review',
      departmentId: 'dept-treasurer',
      assignedTo: 'test-treasury-uid',
      status: 'in_progress',
      description: 'Quarterly budget review'
    },
    {
      id: 'task-admin-1',
      title: 'System Update',
      departmentId: 'dept-admin',
      assignedTo: 'test-admin-uid',
      status: 'completed',
      description: 'System maintenance task'
    }
  ],
  documents: [
    {
      id: 'doc-health-1',
      title: 'Health Report',
      departmentId: 'dept-health',
      uploadedBy: 'test-health-uid',
      status: 'approved'
    },
    {
      id: 'doc-treasury-1',
      title: 'Financial Statement',
      departmentId: 'dept-treasurer',
      uploadedBy: 'test-treasury-uid',
      status: 'pending'
    }
  ]
};

/**
 * Test Runner Class
 */
class DepartmentIsolationTester {
  constructor() {
    this.results = [];
    this.currentUser = null;
  }

  /**
   * Log test result
   */
  log(message, passed = true, details = null) {
    const result = {
      message,
      passed,
      details,
      timestamp: new Date().toISOString()
    };

    this.results.push(result);
    console.log(`${passed ? '✅' : '❌'} ${message}`, details ? details : '');
  }

  /**
   * Set current test user
   */
  setUser(user) {
    this.currentUser = user;
    // Update localStorage
    localStorage.setItem('oms_user', JSON.stringify(user));
    this.log(`Switched to user: ${user.firstName} ${user.lastName} (${user.role})`);
  }

  /**
   * Test department isolation utilities
   */
  async testDepartmentIsolation() {
    this.log('=== Testing Department Isolation Utilities ===');

    // Test 1: Admin user functionality
    this.setUser(TEST_USERS.admin);

    try {
      const isAdmin = isAdminUser();
      this.log('Admin user detection', isAdmin === true);

      const deptId = getCurrentDepartmentId();
      this.log('Current department ID for admin', deptId === 'dept-admin');

      // Admin should see all tasks
      const allTasks = filterDataByDepartment(TEST_DATA.tasks, { allowAdminBypass: true });
      this.log('Admin sees all tasks', allTasks.length === 3);

      // Admin should have access to all tasks
      TEST_DATA.tasks.forEach(task => {
        const access = validateDepartmentAccess(task, { allowAdminBypass: true });
        if (!access) {
          this.log(`Admin access to ${task.title}`, false, 'Should have access to all tasks');
        }
      });
      this.log('Admin access validation', true);

    } catch (error) {
      this.log('Admin user tests', false, error.message);
    }

    // Test 2: Employee user functionality
    this.setUser(TEST_USERS.healthEmployee);

    try {
      const isAdmin = isAdminUser();
      this.log('Employee is not admin', isAdmin === false);

      const deptId = getCurrentDepartmentId();
      this.log('Employee department ID', deptId === 'dept-health');

      // Employee should only see health department tasks
      const healthTasks = filterDataByDepartment(TEST_DATA.tasks, {
        departmentId: 'dept-health',
        allowAdminBypass: false
      });
      this.log('Employee sees only health tasks', healthTasks.length === 1 && healthTasks[0].id === 'task-health-1');

      // Employee should only have access to health tasks
      const healthTask = TEST_DATA.tasks[0];
      const treasuryTask = TEST_DATA.tasks[1];

      const healthAccess = validateDepartmentAccess(healthTask, { allowAdminBypass: false });
      this.log('Employee access to health task', healthAccess === true);

      const treasuryAccess = validateDepartmentAccess(treasuryTask, { allowAdminBypass: false });
      this.log('Employee access to treasury task', treasuryAccess === false);

    } catch (error) {
      this.log('Employee user tests', false, error.message);
    }

    // Test 3: Data isolation
    this.setUser(TEST_USERS.healthEmployee);

    try {
      const taskData = {
        title: 'New Health Task',
        description: 'Test task for health department'
      };

      const isolatedData = addDepartmentIsolation(taskData, {
        currentUser: TEST_USERS.healthEmployee
      });

      this.log('Department ID added to new task', isolatedData.departmentId === 'dept-health');
      this.log('Isolation metadata added', isolatedData.isolatedAt && isolatedData.isolatedBy);

    } catch (error) {
      this.log('Data isolation tests', false, error.message);
    }
  }

  /**
   * Test permission system
   */
  async testPermissions() {
    this.log('=== Testing Department Permissions ===');

    // Test admin permissions
    this.setUser(TEST_USERS.admin);

    try {
      const hasTaskPermission = validateDepartmentPermission(TEST_USERS.admin, 'task:create');
      this.log('Admin has task create permission', hasTaskPermission.allowed === true);

      const hasUserPermission = validateDepartmentPermission(TEST_USERS.admin, 'user:delete');
      this.log('Admin has user delete permission', hasUserPermission.allowed === true);

    } catch (error) {
      this.log('Admin permission tests', false, error.message);
    }

    // Test employee permissions
    this.setUser(TEST_USERS.healthEmployee);

    try {
      const hasTaskReadPermission = validateDepartmentPermission(TEST_USERS.healthEmployee, 'task:read');
      this.log('Employee has task read permission', hasTaskReadPermission.allowed === true);

      const hasTaskDeletePermission = validateDepartmentPermission(TEST_USERS.healthEmployee, 'task:delete');
      this.log('Employee lacks task delete permission', hasTaskDeletePermission.allowed === false);

      const hasCrossDepartmentPermission = validateDepartmentPermission(TEST_USERS.healthEmployee, 'cross:task:read');
      this.log('Employee lacks cross-department permission', hasCrossDepartmentPermission.allowed === false);

    } catch (error) {
      this.log('Employee permission tests', false, error.message);
    }
  }

  /**
   * Test query building
   */
  async testQueryBuilding() {
    this.log('=== Testing Query Building ===');

    // Test employee query constraints
    this.setUser(TEST_USERS.healthEmployee);

    try {
      const baseConstraints = [
        { field: 'status', operator: '==', value: 'pending' }
      ];

      const constraints = createDepartmentQuery(baseConstraints, {
        allowAdminBypass: false
      });

      this.log('Query includes department constraint', constraints.length === 2);
      this.log('Department constraint is correct',
        constraints[1].field === 'departmentId' && constraints[1].value === 'dept-health');

    } catch (error) {
      this.log('Query building tests', false, error.message);
    }

    // Test admin query constraints
    this.setUser(TEST_USERS.admin);

    try {
      const baseConstraints = [
        { field: 'status', operator: '==', value: 'pending' }
      ];

      const constraints = createDepartmentQuery(baseConstraints, {
        allowAdminBypass: true
      });

      this.log('Admin query excludes department constraint', constraints.length === 1);

    } catch (error) {
      this.log('Admin query building tests', false, error.message);
    }
  }

  /**
   * Test data filtering scenarios
   */
  async testDataFiltering() {
    this.log('=== Testing Data Filtering ===');

    // Test 1: Employee filtering health data
    this.setUser(TEST_USERS.healthEmployee);

    try {
      const healthTasks = filterDataByDepartment(TEST_DATA.tasks, {
        departmentId: 'dept-health',
        allowAdminBypass: false
      });

      this.log('Health employee sees only health tasks', healthTasks.length === 1);
      this.log('Filtered task belongs to health department', healthTasks[0].departmentId === 'dept-health');

    } catch (error) {
      this.log('Health employee filtering tests', false, error.message);
    }

    // Test 2: Treasury staff filtering treasury data
    this.setUser(TEST_USERS.treasuryStaff);

    try {
      const treasuryTasks = filterDataByDepartment(TEST_DATA.tasks, {
        departmentId: 'dept-treasurer',
        allowAdminBypass: false
      });

      this.log('Treasury staff sees only treasury tasks', treasuryTasks.length === 1);
      this.log('Filtered task belongs to treasury department', treasuryTasks[0].departmentId === 'dept-treasurer');

    } catch (error) {
      this.log('Treasury staff filtering tests', false, error.message);
    }

    // Test 3: Cross-department access denial
    this.setUser(TEST_USERS.healthEmployee);

    try {
      const treasuryTask = TEST_DATA.tasks[1];
      const access = validateDepartmentAccess(treasuryTask, { allowAdminBypass: false });

      this.log('Health employee denied access to treasury task', access === false);

    } catch (error) {
      this.log('Cross-department access tests', false, error.message);
    }
  }

  /**
   * Run all tests
   */
  async runAllTests() {
    console.log('🚀 Starting Department Isolation Test Suite');
    console.log('============================================');

    await this.testDepartmentIsolation();
    await this.testPermissions();
    await this.testQueryBuilding();
    await this.testDataFiltering();

    this.printSummary();
  }

  /**
   * Print test summary
   */
  printSummary() {
    console.log('\n📊 Test Summary');
    console.log('===============');

    const passed = this.results.filter(r => r.passed).length;
    const failed = this.results.filter(r => !r.passed).length;
    const total = this.results.length;

    console.log(`Total tests: ${total}`);
    console.log(`✅ Passed: ${passed}`);
    console.log(`❌ Failed: ${failed}`);
    console.log(`Success rate: ${((passed / total) * 100).toFixed(1)}%`);

    if (failed > 0) {
      console.log('\n❌ Failed Tests:');
      this.results.filter(r => !r.passed).forEach(result => {
        console.log(`  - ${result.message}: ${result.details}`);
      });
    }

    console.log('\n🎉 Department Isolation Test Suite Complete!');
  }
}

// Export for use in browser console or other contexts
window.runDepartmentIsolationTests = () => {
  const tester = new DepartmentIsolationTester();
  tester.runAllTests();
};

// Auto-run tests if in development mode
if (process.env.NODE_ENV === 'development') {
  console.log('🔧 Development mode detected. Run runDepartmentIsolationTests() in console to test department isolation.');
}

export { DepartmentIsolationTester };
export default DepartmentIsolationTester;