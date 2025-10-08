// API Configuration
export const API_BASE_URL = import.meta.env.VITE_API_BASE_URL || 'http://localhost:3001/api';
export const API_TIMEOUT = 10000;

// App Configuration
export const APP_NAME = 'ONLINE MANAGEMENT SYSTEM OF BRGY SAN PEDRO, PATEROS';
export const APP_VERSION = '1.0.0';
export const APP_DESCRIPTION = 'Modern and efficient barangay management system for San Pedro, Pateros';

// Pagination
export const ITEMS_PER_PAGE = 10;
export const MAX_PAGE_LINKS = 5;

// File Upload
export const MAX_FILE_SIZE = 10 * 1024 * 1024; // 10MB
export const ALLOWED_FILE_TYPES = [
  'image/jpeg',
  'image/png',
  'image/gif',
  'application/pdf',
  'application/msword',
  'application/vnd.openxmlformats-officedocument.wordprocessingml.document',
  'application/vnd.ms-excel',
  'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet',
  'text/plain'
];

// Date Formats
export const DATE_FORMATS = {
  DISPLAY: 'MMM dd, yyyy',
  INPUT: 'yyyy-MM-dd',
  DATETIME_DISPLAY: 'MMM dd, yyyy HH:mm',
  DATETIME_INPUT: 'yyyy-MM-dd HH:mm',
  TIME: 'HH:mm'
};

// Local Storage Keys
export const STORAGE_KEYS = {
  TOKEN: 'oms_token',
  USER: 'oms_user',
  THEME: 'oms_theme',
  LANGUAGE: 'oms_language',
  SIDEBAR_COLLAPSED: 'oms_sidebar_collapsed'
};

// Theme Configuration
export const THEMES = {
  LIGHT: 'light',
  DARK: 'dark',
  AUTO: 'auto'
};

// Language Configuration
export const LANGUAGES = {
  EN: 'en',
  TL: 'tl' // Tagalog
};

// Default Values
export const DEFAULTS = {
  AVATAR: '/default-avatar.png',
  LOGO: '/logo.png',
  ITEMS_PER_PAGE: 10,
  DEBOUNCE_DELAY: 300,
  ANIMATION_DURATION: 200
};

// Status Colors
export const STATUS_COLORS = {
  ACTIVE: '#10B981',
  INACTIVE: '#6B7280',
  PENDING: '#F59E0B',
  COMPLETED: '#10B981',
  CANCELLED: '#EF4444',
  SUSPENDED: '#EF4444',
  DRAFT: '#6B7280',
  APPROVED: '#10B981',
  REJECTED: '#EF4444',
  ONLINE: '#10B981',
  OFFLINE: '#EF4444',
  MAINTENANCE: '#F59E0B',
  ERROR: '#EF4444'
};

// Priority Colors
export const PRIORITY_COLORS = {
  LOW: '#10B981',
  MEDIUM: '#F59E0B',
  HIGH: '#F97316',
  URGENT: '#EF4444'
};

// Routes
export const ROUTES = {
  HOME: '/',
  LOGIN: '/login',
  DASHBOARD: '/dashboard',
  PROFILE: '/profile',
  USERS: '/users',
  DEPARTMENTS: '/departments',
  DEPARTMENTS_MANAGE: '/departments/manage',
  TASKS: '/tasks',
  TASKS_BY_DEPARTMENT: '/tasks/by-department',
  DOCUMENTS: '/documents',
  REPORTS: '/reports',
  SETTINGS: '/settings',
  SYSTEM: '/system',
  UNAUTHORIZED: '/unauthorized',
  NOT_FOUND: '/404'
};

// Permissions
export const PERMISSIONS = {
  // User Management
  USER_CREATE: 'user:create',
  USER_READ: 'user:read',
  USER_UPDATE: 'user:update',
  USER_DELETE: 'user:delete',

  // Department Management
  DEPARTMENT_CREATE: 'department:create',
  DEPARTMENT_READ: 'department:read',
  DEPARTMENT_UPDATE: 'department:update',
  DEPARTMENT_DELETE: 'department:delete',
  DEPARTMENT_ASSIGN: 'department:assign',

  // Task Management
  TASK_CREATE: 'task:create',
  TASK_READ: 'task:read',
  TASK_UPDATE: 'task:update',
  TASK_DELETE: 'task:delete',
  TASK_ASSIGN: 'task:assign',
  TASK_APPROVE: 'task:approve',

  // Document Management
  DOCUMENT_CREATE: 'document:create',
  DOCUMENT_READ: 'document:read',
  DOCUMENT_UPDATE: 'document:update',
  DOCUMENT_DELETE: 'document:delete',
  DOCUMENT_APPROVE: 'document:approve',
  DOCUMENT_UPLOAD: 'document:upload',

  // System Management
  SYSTEM_READ: 'system:read',
  SYSTEM_UPDATE: 'system:update',
  SYSTEM_CONFIG: 'system:config',
  SYSTEM_ADMIN: 'system:admin',

  // Report Management
  REPORT_READ: 'report:read',
  REPORT_CREATE: 'report:create',
  REPORT_EXPORT: 'report:export',

  // Dashboard Management
  DASHBOARD_READ: 'dashboard:read',
  DASHBOARD_ADMIN: 'dashboard:admin'
};

// Export all constants
export default {
  API_BASE_URL,
  API_TIMEOUT,
  APP_NAME,
  APP_VERSION,
  APP_DESCRIPTION,
  ITEMS_PER_PAGE,
  MAX_PAGE_LINKS,
  MAX_FILE_SIZE,
  ALLOWED_FILE_TYPES,
  DATE_FORMATS,
  STORAGE_KEYS,
  THEMES,
  LANGUAGES,
  DEFAULTS,
  STATUS_COLORS,
  PRIORITY_COLORS,
  ROUTES,
  PERMISSIONS
};