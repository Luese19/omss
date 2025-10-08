// User types
export const USER_ROLES = {
  SUPER_ADMIN: 'super_admin',
  ADMIN: 'admin',
  DEPARTMENT_ADMIN: 'department_admin',
  MANAGER: 'manager',
  EMPLOYEE: 'employee',
  STAFF: 'staff',
  USER: 'user'
};

export const USER_STATUS = {
  ACTIVE: 'active',
  INACTIVE: 'inactive',
  SUSPENDED: 'suspended',
  PENDING: 'pending'
};

// Department types
export const DEPARTMENT_STATUS = {
  ACTIVE: 'active',
  INACTIVE: 'inactive',
  ARCHIVED: 'archived'
};

export const DEPARTMENT_TYPES = {
  DIVISION: 'division',
  DEPARTMENT: 'department',
  SECTION: 'section',
  UNIT: 'unit',
  OFFICE: 'office'
};

// Task types
export const TASK_STATUS = {
  PENDING: 'pending',
  IN_PROGRESS: 'in_progress',
  COMPLETED: 'completed',
  CANCELLED: 'cancelled',
  OVERDUE: 'overdue'
};

export const TASK_PRIORITY = {
  LOW: 'low',
  MEDIUM: 'medium',
  HIGH: 'high',
  URGENT: 'urgent'
};

// Document types
export const DOCUMENT_STATUS = {
  DRAFT: 'draft',
  PENDING_REVIEW: 'pending_review',
  APPROVED: 'approved',
  REJECTED: 'rejected',
  ARCHIVED: 'archived'
};

export const DOCUMENT_TYPE = {
  MEMO: 'memo',
  REPORT: 'report',
  LETTER: 'letter',
  CONTRACT: 'contract',
  POLICY: 'policy',
  OTHER: 'other'
};

// System types
export const SYSTEM_STATUS = {
  ONLINE: 'online',
  OFFLINE: 'offline',
  MAINTENANCE: 'maintenance',
  ERROR: 'error'
};

// API Response types
export const API_STATUS = {
  SUCCESS: 'success',
  ERROR: 'error',
  WARNING: 'warning',
  INFO: 'info'
};

// Form validation types
export const VALIDATION_RULES = {
  REQUIRED: 'required',
  EMAIL: 'email',
  MIN_LENGTH: 'minLength',
  MAX_LENGTH: 'maxLength',
  PATTERN: 'pattern',
  CUSTOM: 'custom'
};

// Chart data types
export const CHART_TYPES = {
  BAR: 'bar',
  LINE: 'line',
  PIE: 'pie',
  DOUGHNUT: 'doughnut',
  AREA: 'area',
  SCATTER: 'scatter'
};

// Notification types
export const NOTIFICATION_TYPES = {
  SUCCESS: 'success',
  ERROR: 'error',
  WARNING: 'warning',
  INFO: 'info'
};

// Export all types
export default {
  USER_ROLES,
  USER_STATUS,
  TASK_STATUS,
  TASK_PRIORITY,
  DOCUMENT_STATUS,
  DOCUMENT_TYPE,
  SYSTEM_STATUS,
  API_STATUS,
  VALIDATION_RULES,
  CHART_TYPES,
  NOTIFICATION_TYPES
};