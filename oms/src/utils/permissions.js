// Utility to normalize permissions between different formats
export const normalizePermissions = (permissions) => {
  if (!permissions) return [];

  // If already an array of strings, return as is
  if (Array.isArray(permissions)) {
    return permissions;
  }

  // If object format (from database), convert to array format
  if (typeof permissions === 'object') {
    const permissionArray = [];
    
    for (const [resource, actions] of Object.entries(permissions)) {
      if (typeof actions === 'object') {
        for (const [action, allowed] of Object.entries(actions)) {
          if (allowed === true) {
            permissionArray.push(`${resource}:${action}`);
          }
        }
      }
    }
    
    return permissionArray;
  }

  return [];
};

// Convert array format back to object format for storage
export const denormalizePermissions = (permissionArray) => {
  if (!Array.isArray(permissionArray)) return {};

  const permissionObject = {};

  permissionArray.forEach(permission => {
    if (typeof permission === 'string' && permission.includes(':')) {
      const [resource, action] = permission.split(':');
      if (!permissionObject[resource]) {
        permissionObject[resource] = {};
      }
      permissionObject[resource][action] = true;
    }
  });

  return permissionObject;
};

// Get default admin permissions
export const getAdminPermissions = () => {
  return [
    // User management
    'user:create', 'user:read', 'user:update', 'user:delete',
    
    // Task management  
    'task:create', 'task:read', 'task:update', 'task:delete', 'task:assign', 'task:approve',
    
    // Document management
    'document:create', 'document:read', 'document:update', 'document:delete', 'document:approve',
    
    // Department management
    'department:create', 'department:read', 'department:update', 'department:delete', 'department:assign',
    
    // System management
    'system:read', 'system:update', 'system:config',
    
    // Reports
    'report:read', 'report:create', 'report:export'
  ];
};

// Get default employee permissions
export const getEmployeePermissions = () => {
  return [
    'task:read', 'task:update',
    'document:read', 'document:create',
    'report:read'
  ];
};

// Get default manager permissions
export const getManagerPermissions = () => {
  return [
    'user:read', 'user:update',
    'department:read', 'department:update', 'department:assign',
    'task:create', 'task:read', 'task:update', 'task:delete', 'task:assign', 'task:approve',
    'document:read', 'document:create', 'document:update', 'document:approve',
    'report:read', 'report:create'
  ];
};

// Get department-specific permissions based on department type
export const getDepartmentPermissions = (departmentId) => {
  const departmentPermissions = {
    'captain-office': [
      // Executive permissions
      'executive:create', 'executive:read', 'executive:update', 'executive:approve',
      // Project management
      'project:create', 'project:read', 'project:update', 'project:manage',
      // Constituent services
      'constituent:create', 'constituent:read', 'constituent:update', 'constituent:manage',
      // Meetings and appointments
      'meeting:create', 'meeting:read', 'meeting:update', 'meeting:manage',
      // Staff assignments
      'staff:assign', 'staff:manage'
    ],
    'health-station': [
      // Patient records
      'patient:create', 'patient:read', 'patient:update', 'patient:manage',
      // Medical consultations
      'consultation:create', 'consultation:read', 'consultation:update', 'consultation:manage',
      // Vaccinations and immunizations
      'vaccination:create', 'vaccination:read', 'vaccination:update', 'vaccination:manage',
      // Medicine inventory
      'inventory:create', 'inventory:read', 'inventory:update', 'inventory:manage',
      // Medical referrals
      'referral:create', 'referral:read', 'referral:update', 'referral:manage'
    ],
    'treasurer-office': [
      // Financial transactions
      'transaction:create', 'transaction:read', 'transaction:update', 'transaction:manage',
      // Budget management
      'budget:create', 'budget:read', 'budget:update', 'budget:manage',
      // Receipt management
      'receipt:create', 'receipt:read', 'receipt:update', 'receipt:manage',
      // Tax records
      'tax:create', 'tax:read', 'tax:update', 'tax:manage',
      // Financial reports
      'financial:read', 'financial:create', 'financial:export'
    ],
    'tanod-office': [
      // Patrol logs
      'patrol:create', 'patrol:read', 'patrol:update', 'patrol:manage',
      // Incident reports
      'incident:create', 'incident:read', 'incident:update', 'incident:manage',
      // Officer schedules
      'schedule:create', 'schedule:read', 'schedule:update', 'schedule:manage',
      // Equipment tracking
      'equipment:create', 'equipment:read', 'equipment:update', 'equipment:manage',
      // Security reports
      'security:create', 'security:read', 'security:update', 'security:manage'
    ],
    'youth-sports': [
      // Program management
      'program:create', 'program:read', 'program:update', 'program:manage',
      // Events and activities
      'event:create', 'event:read', 'event:update', 'event:manage',
      // Participant management
      'participant:create', 'participant:read', 'participant:update', 'participant:manage',
      // Volunteer coordination
      'volunteer:create', 'volunteer:read', 'volunteer:update', 'volunteer:manage',
      // Achievement tracking
      'achievement:create', 'achievement:read', 'achievement:update', 'achievement:manage'
    ],
    'secretary-office': [
      // Ordinance management
      'ordinance:create', 'ordinance:read', 'ordinance:update', 'ordinance:manage',
      // Resolution management
      'resolution:create', 'resolution:read', 'resolution:update', 'resolution:manage',
      // Document requests
      'document:create', 'document:read', 'document:update', 'document:manage',
      // Calendar and events
      'calendar:create', 'calendar:read', 'calendar:update', 'calendar:manage',
      // Archives management
      'archive:create', 'archive:read', 'archive:update', 'archive:manage'
    ]
  };

  return departmentPermissions[departmentId] || [];
};

// Check if user has department-specific permission
export const hasDepartmentPermission = (user, permission, departmentId = null) => {
  if (!user || !user.permissions) return false;

  // Admin users have all permissions
  if (user.role === 'admin' || user.role === 'super_admin') {
    return true;
  }

  // Check if user has the specific permission
  const hasPermission = user.permissions.includes(permission);

  // If no department context is required, return permission check
  if (!departmentId) {
    return hasPermission;
  }

  // For department-specific permissions, check if user belongs to the department
  if (user.departmentId === departmentId) {
    return hasPermission;
  }

  // Check if user has cross-department access for this permission
  const crossDepartmentPermission = `cross:${permission}`;
  return user.permissions.includes(crossDepartmentPermission);
};

// Get all permissions for a user including department-specific ones
export const getUserPermissionsWithDepartment = (user) => {
  if (!user) return [];

  let permissions = [...(user.permissions || [])];

  // Add department-specific permissions if user has a department
  if (user.departmentId) {
    const departmentPermissions = getDepartmentPermissions(user.departmentId);
    permissions = [...permissions, ...departmentPermissions];
  }

  // Remove duplicates
  return [...new Set(permissions)];
};

// Validate permission against department context
export const validateDepartmentPermission = (user, permission, targetDepartmentId = null) => {
  // Admin users bypass all permission checks
  if (user?.role === 'admin' || user?.role === 'super_admin') {
    return { allowed: true, reason: 'admin_access' };
  }

  // Check basic permission
  const hasBasicPermission = user?.permissions?.includes(permission);
  if (!hasBasicPermission) {
    return { allowed: false, reason: 'insufficient_permissions' };
  }

  // If no department context, allow
  if (!targetDepartmentId) {
    return { allowed: true, reason: 'no_department_required' };
  }

  // Check department access
  if (user?.departmentId === targetDepartmentId) {
    return { allowed: true, reason: 'department_access' };
  }

  // Check for cross-department permissions
  const crossDepartmentPermission = `cross:${permission}`;
  const hasCrossPermission = user?.permissions?.includes(crossDepartmentPermission);

  if (hasCrossPermission) {
    return { allowed: true, reason: 'cross_department_access' };
  }

  return { allowed: false, reason: 'department_restricted' };
};