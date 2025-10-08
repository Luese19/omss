import { initializeApp } from 'firebase/app';
import {
  getAuth,
  signInWithEmailAndPassword,
  signOut,
  createUserWithEmailAndPassword,
  sendPasswordResetEmail,
  onAuthStateChanged,
  updateProfile,
  sendEmailVerification
} from 'firebase/auth';
import {
  getFirestore,
  collection,
  doc,
  setDoc,
  getDoc,
  getDocs,
  addDoc,
  updateDoc,
  deleteDoc,
  query,
  where,
  orderBy,
  limit,
  startAfter,
  onSnapshot,
  serverTimestamp,
  increment,
  arrayUnion,
  arrayRemove
} from 'firebase/firestore';
import {
  getStorage,
  ref,
  uploadBytes,
  getDownloadURL,
  deleteObject,
  uploadBytesResumable,
  getMetadata,
  updateMetadata
} from 'firebase/storage';

// Firebase configuration
const firebaseConfig = {
  apiKey: import.meta.env.VITE_FIREBASE_API_KEY,
  authDomain: import.meta.env.VITE_FIREBASE_AUTH_DOMAIN,
  projectId: import.meta.env.VITE_FIREBASE_PROJECT_ID,
  storageBucket: import.meta.env.VITE_FIREBASE_STORAGE_BUCKET,
  messagingSenderId: import.meta.env.VITE_FIREBASE_MESSAGING_SENDER_ID,
  appId: import.meta.env.VITE_FIREBASE_APP_ID
};

// Check if Firebase config is properly set up
export const isFirebaseConfigured = () => {
  return firebaseConfig.apiKey &&
         firebaseConfig.apiKey !== "demo-api-key" &&
         firebaseConfig.authDomain &&
         firebaseConfig.projectId;
};

// Initialize Firebase only if properly configured
let app, auth, db, storage;

if (isFirebaseConfigured()) {
  try {
    app = initializeApp(firebaseConfig);
    auth = getAuth(app);
    db = getFirestore(app);
    storage = getStorage(app);
    console.log('Firebase initialized successfully');
  } catch (error) {
    console.error('Firebase initialization error:', error);
    // Set to null to indicate Firebase is not available
    app = null;
    auth = null;
    db = null;
    storage = null;
  }
} else {
  console.warn('Firebase not properly configured. Running in demo mode.');
  app = null;
  auth = null;
  db = null;
  storage = null;
}

// Initialize Firebase services (with null checks)
export { auth, db, storage };

// Collection references with department isolation support
export const collections = {
  // Core collections
  USERS: 'users',
  DEPARTMENTS: 'departments',
  DEPARTMENT_CONFIGS: 'department_configs',

  // Department-isolated collections (automatically filtered by departmentId)
  TASKS: 'tasks',
  DOCUMENTS: 'documents',
  COMMENTS: 'comments',
  NOTIFICATIONS: 'notifications',
  ACTIVITIES: 'activities',

  // Specialized department collections
  SERVICE_REQUESTS: 'service_requests',
  INCIDENTS: 'incidents',
  HEALTH_RECORDS: 'health_records',
  FINANCIAL_RECORDS: 'financial_records',
  CERTIFICATES: 'certificates',
  BUSINESS_PERMITS: 'business_permits',
  COMPLAINTS: 'complaints',
  MEETINGS: 'meetings',
  RESOLUTIONS: 'resolutions',

  // System collections (not department-isolated)
  SYSTEM_LOGS: 'system_logs',
  SETTINGS: 'settings',
  REPORTS: 'reports',
  AUDIT_LOGS: 'audit_logs'
};

// Department isolation field names
export const DEPARTMENT_ISOLATION_FIELDS = {
  DEPARTMENT_ID: 'departmentId',
  ISOLATED_AT: 'isolatedAt',
  ISOLATED_BY: 'isolatedBy',
  DEPARTMENT_ACCESS: 'departmentAccess',
  SHARED_WITH_DEPARTMENTS: 'sharedWithDepartments'
};

// Demo user database for when Firebase is not configured
const demoUsers = {
  'admin@dilg.gov.ph': {
    uid: 'demo-admin-uid',
    email: 'admin@dilg.gov.ph',
    firstName: 'Admin',
    lastName: 'User',
    role: 'super_admin',
    status: 'active',
    department: 'IT',
    permissions: [
      'user:create', 'user:read', 'user:update', 'user:delete',
      'task:create', 'task:read', 'task:update', 'task:delete', 'task:assign',
      'document:create', 'document:read', 'document:update', 'document:delete', 'document:approve',
      'system:read', 'system:update', 'system:config',
      'report:read', 'report:create', 'report:export'
    ],
    createdAt: new Date().toISOString(),
  },
  'staff@dilg.gov.ph': {
    uid: 'demo-staff-uid',
    email: 'staff@dilg.gov.ph',
    firstName: 'Staff',
    lastName: 'User',
    role: 'employee',
    status: 'active',
    departmentId: 'dept-operations',
    department: 'Operations',
    permissions: [
      'task:read', 'task:update',
      'document:read', 'document:create',
      'report:read'
    ],
    createdAt: new Date().toISOString(),
  },
  'manager@dilg.gov.ph': {
    uid: 'demo-manager-uid',
    email: 'manager@dilg.gov.ph',
    firstName: 'Department',
    lastName: 'Manager',
    role: 'department_admin',
    status: 'active',
    departmentId: 'dept-hr',
    department: 'Human Resources',
    permissions: [
      'user:read', 'user:update',
      'department:read', 'department:update', 'department:assign',
      'task:create', 'task:read', 'task:update', 'task:delete', 'task:assign', 'task:approve',
      'document:read', 'document:create', 'document:update', 'document:approve',
      'report:read', 'report:create'
    ],
    createdAt: new Date().toISOString(),
  },
  'garequinto@paterostechnologicalcollege.edu.ph': {
    uid: 'youth-admin-uid',
    email: 'garequinto@paterostechnologicalcollege.edu.ph',
    firstName: 'Gabriel',
    lastName: 'Requinto',
    role: 'admin',
    status: 'active',
    departmentId: 'youth-sports',
    department: 'Youth and Sports',
    permissions: [
      'user:create', 'user:read', 'user:update', 'user:delete',
      'department:create', 'department:read', 'department:update', 'department:delete', 'department:assign',
      'task:create', 'task:read', 'task:update', 'task:delete', 'task:assign',
      'document:create', 'document:read', 'document:update', 'document:delete', 'document:approve',
      'system:read', 'system:update', 'system:config',
      'report:read', 'report:create', 'report:export'
    ],
    createdAt: new Date().toISOString(),
  },
  'captain@barangay.gov.ph': {
    uid: 'captain-uid',
    email: 'captain@barangay.gov.ph',
    firstName: 'Barangay',
    lastName: 'Captain',
    role: 'department_admin',
    status: 'active',
    departmentId: 'captain-office',
    department: 'Barangay Captain Office',
    permissions: [
      'user:read', 'user:update',
      'department:read', 'department:update', 'department:assign',
      'task:create', 'task:read', 'task:update', 'task:delete', 'task:assign', 'task:approve',
      'document:read', 'document:create', 'document:update', 'document:approve',
      'report:read', 'report:create'
    ],
    createdAt: new Date().toISOString(),
  },
  'health@barangay.gov.ph': {
    uid: 'health-uid',
    email: 'health@barangay.gov.ph',
    firstName: 'Health',
    lastName: 'Officer',
    role: 'department_admin',
    status: 'active',
    departmentId: 'health-station',
    department: 'Barangay Health Station',
    permissions: [
      'user:read', 'user:update',
      'department:read', 'department:update', 'department:assign',
      'task:create', 'task:read', 'task:update', 'task:delete', 'task:assign', 'task:approve',
      'document:read', 'document:create', 'document:update', 'document:approve',
      'report:read', 'report:create'
    ],
    createdAt: new Date().toISOString(),
  },
  'treasurer@barangay.gov.ph': {
    uid: 'treasurer-uid',
    email: 'treasurer@barangay.gov.ph',
    firstName: 'Barangay',
    lastName: 'Treasurer',
    role: 'department_admin',
    status: 'active',
    departmentId: 'treasurer-office',
    department: 'Barangay Treasurer Office',
    permissions: [
      'user:read', 'user:update',
      'department:read', 'department:update', 'department:assign',
      'task:create', 'task:read', 'task:update', 'task:delete', 'task:assign', 'task:approve',
      'document:read', 'document:create', 'document:update', 'document:approve',
      'report:read', 'report:create'
    ],
    createdAt: new Date().toISOString(),
  },
  'tanod@barangay.gov.ph': {
    uid: 'tanod-uid',
    email: 'tanod@barangay.gov.ph',
    firstName: 'Tanod',
    lastName: 'Chief',
    role: 'department_admin',
    status: 'active',
    departmentId: 'tanod-office',
    department: 'Barangay Tanod Office',
    permissions: [
      'user:read', 'user:update',
      'department:read', 'department:update', 'department:assign',
      'task:create', 'task:read', 'task:update', 'task:delete', 'task:assign', 'task:approve',
      'document:read', 'document:create', 'document:update', 'document:approve',
      'report:read', 'report:create'
    ],
    createdAt: new Date().toISOString(),
  }
};

// Authentication utilities
export const authUtils = {
  // Login with email and password
  login: async (email, password) => {
    // Check if Firebase is properly configured
    if (!isFirebaseConfigured() || !auth) {
      console.log('Firebase not configured, using demo mode');

      // Import permission utilities
      const { normalizePermissions } = await import('../utils/permissions.js');

      // Demo mode authentication
      return new Promise((resolve, reject) => {
        setTimeout(() => {
          const demoUser = demoUsers[email];

          if (demoUser && (password === 'admin123' || password === 'staff123' || password === 'manager123' ||
            (demoUser.department === 'Barangay Captain Office' && password === 'admin123') ||
            (demoUser.department === 'Barangay Health Station' && password === 'admin123') ||
            (demoUser.department === 'Barangay Treasurer Office' && password === 'admin123') ||
            (demoUser.department === 'Barangay Tanod Office' && password === 'admin123') ||
            (demoUser.department === 'Youth and Sports' && password === 'admin123'))) {
            const token = 'demo-token-' + Date.now();
            
            // Normalize permissions to ensure consistency
            const normalizedUser = {
              ...demoUser,
              permissions: normalizePermissions(demoUser.permissions)
            };
            
            localStorage.setItem('oms_token', token);
            localStorage.setItem('oms_user', JSON.stringify(normalizedUser));

            resolve({
              user: normalizedUser,
              token: token
            });
          } else {
            reject(new Error('Invalid email or password. Demo credentials: admin@dilg.gov.ph / admin123, staff@dilg.gov.ph / staff123, or manager@dilg.gov.ph / manager123'));
          }
        }, 100); // Reduced network delay simulation from 1000ms to 100ms
      });
    }

    try {
      const userCredential = await signInWithEmailAndPassword(auth, email, password);
      const user = userCredential.user;

      // Get user profile from Firestore
      if (db) {
        const userDoc = await getDoc(doc(db, collections.USERS, user.uid));
        if (userDoc.exists()) {
          const userData = userDoc.data();
          
          // Import permission utilities
          const { normalizePermissions } = await import('../utils/permissions.js');
          
          // Serialize Firebase data to avoid Redux serialization issues
          const serializedUserData = serializeFirebaseData(userData);

          return {
            user: {
              uid: user.uid,
              email: user.email,
              displayName: user.displayName,
              ...serializedUserData,
              permissions: normalizePermissions(serializedUserData.permissions)
            },
            token: await user.getIdToken()
          };
        }
      }

      return {
        user: {
          uid: user.uid,
          email: user.email,
          displayName: user.displayName,
          role: 'user',
          status: 'active',
          permissions: []
        },
        token: await user.getIdToken()
      };
    } catch (error) {
      console.error('Firebase Auth Error:', error.code, error.message);

      // Provide user-friendly error messages
      let errorMessage = 'Login failed. ';
      switch (error.code) {
        case 'auth/invalid-email':
          errorMessage += 'Invalid email address.';
          break;
        case 'auth/user-disabled':
          errorMessage += 'This account has been disabled.';
          break;
        case 'auth/user-not-found':
          errorMessage += 'No account found with this email. Try demo credentials: admin@dilg.gov.ph / admin123, staff@dilg.gov.ph / staff123, manager@dilg.gov.ph / manager123, captain@barangay.gov.ph / admin123, health@barangay.gov.ph / admin123, treasurer@barangay.gov.ph / admin123, tanod@barangay.gov.ph / admin123, or garequinto@paterostechnologicalcollege.edu.ph / admin123';
          break;
        case 'auth/wrong-password':
          errorMessage += 'Incorrect password. Try demo credentials: admin123, staff123, manager123, or department-specific: captain@barangay.gov.ph / admin123, health@barangay.gov.ph / admin123, treasurer@barangay.gov.ph / admin123, tanod@barangay.gov.ph / admin123, garequinto@paterostechnologicalcollege.edu.ph / admin123';
          break;
        case 'auth/invalid-credential':
          errorMessage += 'Invalid credentials. Please check your email and password.';
          break;
        case 'auth/too-many-requests':
          errorMessage += 'Too many failed attempts. Please try again later.';
          break;
        case 'auth/network-request-failed':
          errorMessage += 'Network error. Please check your internet connection.';
          break;
        case 'auth/invalid-api-key':
          errorMessage += 'Firebase configuration error. Please check your Firebase project settings.';
          break;
        default:
          errorMessage += error.message;
      }

      throw new Error(errorMessage);
    }
  },

  // Logout
  logout: async () => {
    // Check if Firebase is properly configured
    if (!isFirebaseConfigured() || !auth) {
      // Demo mode logout
      localStorage.removeItem('oms_token');
      localStorage.removeItem('oms_user');
      return;
    }

    try {
      await signOut(auth);
      localStorage.removeItem('oms_token');
      localStorage.removeItem('oms_user');
    } catch (error) {
      // Even if Firebase logout fails, clear local storage
      localStorage.removeItem('oms_token');
      localStorage.removeItem('oms_user');
      throw new Error(error.message);
    }
  },

  // Register new user
  register: async (userData) => {
    // Check if Firebase is properly configured
    if (!isFirebaseConfigured() || !auth || !db) {
      console.log('Firebase not configured, using demo mode for registration');

      // Demo mode registration - create a demo user
      return new Promise(async (resolve, reject) => {
        try {
          // Import permission utilities
          const { getAdminPermissions, getEmployeePermissions, getManagerPermissions } = await import('../utils/permissions.js');
          
          const role = userData.role || 'staff';
          let permissions = [];
          
          switch (role) {
            case 'super_admin':
            case 'admin':
              permissions = getAdminPermissions();
              break;
            case 'department_admin':
            case 'manager':
              permissions = getManagerPermissions();
              break;
            case 'employee':
            case 'staff':
            case 'user':
            default:
              permissions = getEmployeePermissions();
              break;
          }
          
          setTimeout(() => {
            const demoUser = {
              uid: 'demo-user-' + Date.now(),
              email: userData.email,
              firstName: userData.firstName || 'Demo',
              lastName: userData.lastName || 'User',
              role: role,
              status: 'active',
              department: userData.department || 'General',
              permissions: permissions,
              createdAt: new Date().toISOString(),
              updatedAt: new Date().toISOString()
            };

            const token = 'demo-token-' + Date.now();
            localStorage.setItem('oms_token', token);
            localStorage.setItem('oms_user', JSON.stringify(demoUser));

            resolve({
              user: demoUser,
              token: token
            });
          }, 100); // Reduced network delay simulation from 1000ms to 100ms
        } catch (error) {
          reject(error);
        }
      });
    }

    try {
      const { email, password, ...profileData } = userData;
      const userCredential = await createUserWithEmailAndPassword(auth, email, password);
      const user = userCredential.user;

      // Import permission utilities
      const { getAdminPermissions, getEmployeePermissions, getManagerPermissions } = await import('../utils/permissions.js');
      
      // Assign permissions based on role
      let permissions = [];
      const role = profileData.role || 'user';
      
      switch (role) {
        case 'super_admin':
        case 'admin':
          permissions = getAdminPermissions();
          break;
        case 'department_admin':
        case 'manager':
          permissions = getManagerPermissions();
          break;
        case 'employee':
        case 'staff':
        case 'user':
        default:
          permissions = getEmployeePermissions();
          break;
      }

      // Create user profile in Firestore
      const userProfile = {
        uid: user.uid,
        email: user.email,
        role: role,
        status: 'active',
        permissions: permissions,
        createdAt: serverTimestamp(),
        updatedAt: serverTimestamp(),
        ...profileData
      };

      // Use setDoc instead of updateDoc for new user profiles
      await setDoc(doc(db, collections.USERS, user.uid), userProfile);

      // Send email verification
      await sendEmailVerification(user);

      return {
        user: {
          uid: user.uid,
          email: user.email,
          role: profileData.role || 'user',
          status: 'active',
          ...profileData
        },
        token: await user.getIdToken()
      };
    } catch (error) {
      console.error('Firebase registration error:', error.code, error.message);

      // If it's an email already exists error, provide helpful guidance
      if (error.code === 'auth/email-already-in-use') {
        throw new Error(
          'An account with this email already exists in Firebase. ' +
          'Try logging in instead, or use a different email address for testing. ' +
          'Demo mode credentials: admin@dilg.gov.ph / admin123, staff@dilg.gov.ph / staff123, manager@dilg.gov.ph / manager123'
        );
      }

      // Provide user-friendly error messages
      let errorMessage = 'Registration failed. ';
      switch (error.code) {
        case 'auth/invalid-email':
          errorMessage += 'Invalid email address.';
          break;
        case 'auth/weak-password':
          errorMessage += 'Password should be at least 6 characters.';
          break;
        case 'auth/operation-not-allowed':
          errorMessage += 'Email/password accounts are not enabled. Please enable in Firebase Console.';
          break;
        case 'auth/too-many-requests':
          errorMessage += 'Too many registration attempts. Please wait a few minutes before trying again.';
          break;
        case 'auth/network-request-failed':
          errorMessage += 'Network error. Please check your internet connection.';
          break;
        default:
          errorMessage += error.message;
      }

      throw new Error(errorMessage);
    }
  },

  // Get current user
  getCurrentUser: () => {
    // Check if Firebase is properly configured
    if (!isFirebaseConfigured() || !auth) {
      // Demo mode - check localStorage
      return new Promise((resolve) => {
        const token = localStorage.getItem('oms_token');
        const userStr = localStorage.getItem('oms_user');

        if (token && userStr) {
          try {
            const user = JSON.parse(userStr);
            // Ensure permissions is always an array
            if (!Array.isArray(user.permissions)) {
              user.permissions = [];
            }
            resolve(user);
          } catch (error) {
            console.error('Error parsing stored user:', error);
            resolve(null);
          }
        } else {
          resolve(null);
        }
      });
    }

    return new Promise((resolve, reject) => {
      const unsubscribe = onAuthStateChanged(auth, async (user) => {
        unsubscribe();
        if (user) {
          try {
            if (db) {
              const userDoc = await getDoc(doc(db, collections.USERS, user.uid));
              if (userDoc.exists()) {
                const userData = userDoc.data();
                const serializedUserData = serializeFirebaseData(userData);
                resolve({
                  uid: user.uid,
                  email: user.email,
                  ...serializedUserData
                });
              } else {
                resolve({
                  uid: user.uid,
                  email: user.email,
                  role: 'user',
                  status: 'active'
                });
              }
            } else {
              resolve({
                uid: user.uid,
                email: user.email,
                role: 'user',
                status: 'active',
                permissions: []
              });
            }
          } catch (error) {
            reject(error);
          }
        } else {
          resolve(null);
        }
      });
    });
  }
};

// Demo data storage for when Firebase is not configured
const demoStorage = {
  users: [
    {
      id: 'demo-admin-uid',
      uid: 'demo-admin-uid',
      email: 'admin@dilg.gov.ph',
      firstName: 'Admin',
      lastName: 'User',
      role: 'super_admin',
      status: 'active',
      departmentId: 'dept-it',
      department: 'IT',
      permissions: [
        'user:create', 'user:read', 'user:update', 'user:delete',
        'department:create', 'department:read', 'department:update', 'department:delete', 'department:assign',
        'task:create', 'task:read', 'task:update', 'task:delete', 'task:assign',
        'document:create', 'document:read', 'document:update', 'document:delete', 'document:approve',
        'system:read', 'system:update', 'system:config',
        'report:read', 'report:create', 'report:export'
      ],
      createdAt: new Date().toISOString(),
    },
    {
      id: 'demo-staff-uid',
      uid: 'demo-staff-uid',
      email: 'staff@dilg.gov.ph',
      firstName: 'Staff',
      lastName: 'User',
      role: 'employee',
      status: 'active',
      departmentId: 'dept-operations',
      department: 'Operations',
      permissions: [
        'task:read', 'task:update',
        'document:read', 'document:create',
        'report:read'
      ],
      createdAt: new Date().toISOString(),
    },
    {
      id: 'demo-manager-uid',
      uid: 'demo-manager-uid',
      email: 'manager@dilg.gov.ph',
      firstName: 'Department',
      lastName: 'Manager',
      role: 'department_admin',
      status: 'active',
      departmentId: 'dept-hr',
      department: 'Human Resources',
      permissions: [
        'user:read', 'user:update',
        'department:read', 'department:update', 'department:assign',
        'task:create', 'task:read', 'task:update', 'task:delete', 'task:assign', 'task:approve',
        'document:read', 'document:create', 'document:update', 'document:approve',
        'report:read', 'report:create'
      ],
      createdAt: new Date().toISOString(),
    }
  ],
  departments: [
    {
      id: 'dept-it',
      name: 'Information Technology',
      description: 'IT Department responsible for system administration and technical support',
      type: 'department',
      status: 'active',
      adminId: 'demo-admin-uid',
      adminName: 'Admin User',
      userIds: ['demo-admin-uid'],
      memberCount: 1,
      createdAt: new Date().toISOString(),
      updatedAt: new Date().toISOString(),
    },
    {
      id: 'dept-operations',
      name: 'Operations',
      description: 'Operations Department handling daily administrative tasks',
      type: 'department',
      status: 'active',
      adminId: null,
      adminName: null,
      userIds: ['demo-staff-uid'],
      memberCount: 1,
      createdAt: new Date().toISOString(),
      updatedAt: new Date().toISOString(),
    },
    {
      id: 'dept-hr',
      name: 'Human Resources',
      description: 'Human Resources Department managing employee relations and policies',
      type: 'department',
      status: 'active',
      adminId: 'demo-manager-uid',
      adminName: 'Department Manager',
      userIds: ['demo-manager-uid'],
      memberCount: 1,
      createdAt: new Date().toISOString(),
      updatedAt: new Date().toISOString(),
    }
  ],
  tasks: [
    {
      id: 'demo-task-1',
      title: 'Review budget proposal',
      description: 'Review the annual budget proposal for next year',
      status: 'in_progress',
      priority: 'high',
      assignedTo: 'demo-staff-uid',
      createdBy: 'demo-admin-uid',
      dueDate: new Date(Date.now() + 7 * 24 * 60 * 60 * 1000), // 7 days from now
      createdAt: new Date().toISOString(),
      updatedAt: new Date().toISOString(),
    },
    {
      id: 'demo-task-2',
      title: 'Update employee records',
      description: 'Update employee information in the system',
      status: 'pending',
      priority: 'medium',
      assignedTo: 'demo-staff-uid',
      createdBy: 'demo-admin-uid',
      dueDate: new Date(Date.now() + 3 * 24 * 60 * 60 * 1000), // 3 days from now
      createdAt: new Date().toISOString(),
      updatedAt: new Date().toISOString(),
    }
  ],
  documents: [
    {
      id: 'demo-doc-1',
      title: 'Annual Report 2024',
      description: 'Annual report for the fiscal year 2024',
      type: 'report',
      category: 'Financial',
      status: 'approved',
      fileName: 'annual-report-2024.pdf',
      fileSize: 2048000,
      fileType: 'application/pdf',
      fileUrl: 'https://demo.example.com/annual-report-2024.pdf',
      uploadedBy: 'demo-admin-uid',
      createdAt: new Date().toISOString(),
      updatedAt: new Date().toISOString(),
    }
  ],
  activities: [
    {
      id: 'demo-activity-1',
      type: 'task_created',
      description: 'Task "Review budget proposal" was created',
      userId: 'demo-admin-uid',
      taskId: 'demo-task-1',
      createdAt: new Date().toISOString(),
    },
    {
      id: 'demo-activity-2',
      type: 'document_uploaded',
      description: 'Document "Annual Report 2024" was uploaded',
      userId: 'demo-admin-uid',
      documentId: 'demo-doc-1',
      createdAt: new Date().toISOString(),
    }
  ],
  // Multi-department demo data
  service_requests: [
    {
      id: 'demo-sr-1',
      requestNumber: 'SR-2024-001',
      requesterId: 'demo-staff-uid',
      departmentId: 'dept-operations',
      category: 'Certificate',
      priority: 'Medium',
      status: 'In Review',
      title: 'Barangay Clearance Request',
      description: 'Request for barangay clearance for employment purposes',
      assignedTo: 'demo-admin-uid',
      dueDate: new Date(Date.now() + 3 * 24 * 60 * 60 * 1000).toISOString(),
      createdAt: new Date().toISOString(),
      updatedAt: new Date().toISOString(),
    },
    {
      id: 'demo-sr-2',
      requestNumber: 'SR-2024-002',
      requesterId: 'demo-manager-uid',
      departmentId: 'dept-hr',
      category: 'Health Service',
      priority: 'High',
      status: 'In Progress',
      title: 'Medical Checkup Request',
      description: 'Annual medical checkup for barangay employees',
      assignedTo: 'demo-admin-uid',
      dueDate: new Date(Date.now() + 7 * 24 * 60 * 60 * 1000).toISOString(),
      createdAt: new Date().toISOString(),
      updatedAt: new Date().toISOString(),
    }
  ],
  incidents: [
    {
      id: 'demo-inc-1',
      incidentNumber: 'INC-2024-001',
      reporterId: 'demo-staff-uid',
      departmentId: 'dept-operations',
      category: 'Infrastructure',
      severity: 'Moderate',
      status: 'Investigating',
      title: 'Street Light Malfunction',
      description: 'Street lights not working on Main Street',
      location: 'Main Street, Barangay Center',
      coordinates: { lat: 14.5995, lng: 120.9842 },
      assignedTo: 'demo-admin-uid',
      createdAt: new Date().toISOString(),
      updatedAt: new Date().toISOString(),
    }
  ],
  health_records: [
    {
      id: 'demo-hr-1',
      patientId: 'demo-staff-uid',
      recordType: 'Consultation',
      providerId: 'demo-admin-uid',
      diagnosis: 'Hypertension',
      treatment: 'Prescribed maintenance medication',
      medications: ['Amlodipine 5mg'],
      followUpDate: new Date(Date.now() + 30 * 24 * 60 * 60 * 1000).toISOString(),
      isEmergency: false,
      createdAt: new Date().toISOString(),
      updatedAt: new Date().toISOString(),
    }
  ],
  financial_records: [
    {
      id: 'demo-fr-1',
      transactionNumber: 'TRX-2024-001',
      type: 'Income',
      category: 'Tax',
      amount: 15000.00,
      description: 'Monthly barangay tax collection',
      approvedBy: 'demo-admin-uid',
      receiptNumber: 'REC-2024-001',
      status: 'Approved',
      createdAt: new Date().toISOString(),
      updatedAt: new Date().toISOString(),
    }
  ]
};

// Firestore utilities
export const dbUtils = {
  // Generic query builder
  query: (collectionName, constraints = []) => {
    if (!db) {
      console.warn('Firebase not configured, using demo storage');
      return null;
    }
    const ref = collection(db, collectionName);
    return query(ref, ...constraints);
  },

  // Get document by ID
  getDoc: async (collectionName, docId) => {
    if (!db) {
      // Demo mode - search in demo storage
      const collectionData = demoStorage[collectionName] || [];
      return collectionData.find(item => item.id === docId) || null;
    }

    const docRef = doc(db, collectionName, docId);
    const docSnap = await getDoc(docRef);
    if (!docSnap.exists()) return null;
    
    const data = docSnap.data();
    // Convert Firestore Timestamps to ISO strings
    const serializedData = {};
    Object.keys(data).forEach(key => {
      const value = data[key];
      if (value && typeof value === 'object' && value.toDate && typeof value.toDate === 'function') {
        serializedData[key] = value.toDate().toISOString();
      } 
      else if (value && typeof value === 'object' && value._methodName === 'serverTimestamp') {
        serializedData[key] = new Date().toISOString();
      }
      else {
        serializedData[key] = value;
      }
    });
    return { id: docSnap.id, ...serializedData };
  },

  // Get documents with query
  getDocs: async (collectionName, constraints = []) => {
    if (!db) {
      // Demo mode - return demo data
      const collectionData = demoStorage[collectionName] || [];

      // Apply simple filtering for demo
      let filteredData = [...collectionData];

      // Apply basic constraints for demo
      constraints.forEach(constraint => {
        if (constraint.where) {
          const [fieldPath, operator, value] = constraint.where;
          filteredData = filteredData.filter(item => {
            switch (operator) {
              case '==':
                return item[fieldPath] === value;
              case 'in':
                return value.includes(item[fieldPath]);
              default:
                return true;
            }
          });
        }
        if (constraint.limit) {
          filteredData = filteredData.slice(0, constraint.limit);
        }
      });

      return filteredData;
    }

    const q = dbUtils.query(collectionName, constraints);
    const querySnapshot = await getDocs(q);
    return querySnapshot.docs.map(doc => {
      const data = doc.data();
      // Convert Firestore Timestamps to ISO strings for Redux serialization
      const serializedData = {};
      Object.keys(data).forEach(key => {
        const value = data[key];
        // Check if it's a Firestore Timestamp
        if (value && typeof value === 'object' && value.toDate && typeof value.toDate === 'function') {
          serializedData[key] = value.toDate().toISOString();
        } 
        // Check if it's a serverTimestamp sentinel (not yet resolved)
        else if (value && typeof value === 'object' && value._methodName === 'serverTimestamp') {
          serializedData[key] = new Date().toISOString();
        }
        else {
          serializedData[key] = value;
        }
      });
      return {
        id: doc.id,
        ...serializedData
      };
    });
  },

  // Add document
  addDoc: async (collectionName, data) => {
    if (!db) {
      // Demo mode - add to demo storage
      const newId = 'demo-' + Date.now() + '-' + Math.random().toString(36).substr(2, 9);
      const newDoc = {
        id: newId,
        ...data,
        createdAt: new Date().toISOString(),
        updatedAt: new Date()
      };

      if (!demoStorage[collectionName]) {
        demoStorage[collectionName] = [];
      }
      demoStorage[collectionName].push(newDoc);

      return newId;
    }

    const docRef = await addDoc(collection(db, collectionName), {
      ...data,
      createdAt: serverTimestamp(),
      updatedAt: serverTimestamp()
    });
    return docRef.id;
  },

  // Update document
  updateDoc: async (collectionName, docId, data) => {
    if (!db) {
      // Demo mode - update in demo storage
      const collectionData = demoStorage[collectionName] || [];
      const index = collectionData.findIndex(item => item.id === docId);
      if (index !== -1) {
        collectionData[index] = {
          ...collectionData[index],
          ...data,
          updatedAt: new Date()
        };
      }
      return;
    }

    const docRef = doc(db, collectionName, docId);
    await updateDoc(docRef, {
      ...data,
      updatedAt: serverTimestamp()
    });
  },

  // Delete document
  deleteDoc: async (collectionName, docId) => {
    if (!db) {
      // Demo mode - remove from demo storage
      const collectionData = demoStorage[collectionName] || [];
      const index = collectionData.findIndex(item => item.id === docId);
      if (index !== -1) {
        collectionData.splice(index, 1);
      }
      return;
    }

    await deleteDoc(doc(db, collectionName, docId));
  },

  // Real-time listener (simplified for demo)
  onSnapshot: (collectionName, constraints = [], callback) => {
    if (!db) {
      // Demo mode - simulate real-time updates
      const collectionData = demoStorage[collectionName] || [];
      callback(collectionData);

      // Return unsubscribe function
      return () => {};
    }

    const q = dbUtils.query(collectionName, constraints);
    return onSnapshot(q, (querySnapshot) => {
      const documents = querySnapshot.docs.map(doc => ({
        id: doc.id,
        ...doc.data()
      }));
      callback(documents);
    });
  }
};

// Storage utilities
export const storageUtils = {
  // Upload file
  uploadFile: async (file, path) => {
    if (!storage) {
      // Demo mode - simulate file upload
      console.log('Demo mode: Simulating file upload for', file.name);

      // Simulate upload delay
      await new Promise(resolve => setTimeout(resolve, 100));

      return {
        url: `https://demo-storage.example.com/${path}`,
        path: path,
        name: file.name,
        size: file.size,
        type: file.type
      };
    }

    try {
      const storageRef = ref(storage, path);
      const snapshot = await uploadBytes(storageRef, file);
      const downloadURL = await getDownloadURL(snapshot.ref);
      return {
        url: downloadURL,
        path: snapshot.ref.fullPath,
        name: file.name,
        size: file.size,
        type: file.type
      };
    } catch (error) {
      // Provide helpful error message for CORS issues
      if (error.code === 'storage/unauthorized' || 
          error.message.includes('CORS') ||
          error.message.includes('XMLHttpRequest')) {
        console.error('Firebase Storage CORS Error Details:', error);
        throw new Error(
          'Firebase Storage CORS configuration needed. ' +
          'Please configure CORS for localhost in Google Cloud Console. ' +
          'See CORS_QUICK_FIX.md for instructions.'
        );
      }
      throw new Error(error.message);
    }
  },

  // Upload file with progress
  uploadFileWithProgress: (file, path, onProgress) => {
    if (!storage) {
      // Demo mode - simulate progress with optimized timing
      return new Promise((resolve) => {
        let progress = 0;
        const interval = setInterval(() => {
          progress += Math.random() * 30; // Faster progress increments
          if (progress >= 100) {
            progress = 100;
            clearInterval(interval);
            resolve({
              url: `https://demo-storage.example.com/${path}`,
              path: path,
              name: file.name,
              size: file.size,
              type: file.type
            });
          }
          onProgress(progress);
        }, 50); // Reduced interval from 200ms to 50ms for smoother progress
      });
    }

    return new Promise((resolve, reject) => {
      const storageRef = ref(storage, path);
      const uploadTask = uploadBytesResumable(storageRef, file);

      uploadTask.on('state_changed',
        (snapshot) => {
          const progress = (snapshot.bytesTransferred / snapshot.totalBytes) * 100;
          onProgress(progress);
        },
        (error) => {
          reject(error);
        },
        async () => {
          try {
            const downloadURL = await getDownloadURL(uploadTask.snapshot.ref);
            resolve({
              url: downloadURL,
              path: uploadTask.snapshot.ref.fullPath,
              name: file.name,
              size: file.size,
              type: file.type
            });
          } catch (error) {
            reject(error);
          }
        }
      );
    });
  },

  // Delete file
  deleteFile: async (path) => {
    if (!storage) {
      // Demo mode - simulate file deletion
      console.log('Demo mode: Simulating file deletion for', path);
      await new Promise(resolve => setTimeout(resolve, 50));
      return;
    }

    try {
      const storageRef = ref(storage, path);
      await deleteObject(storageRef);
    } catch (error) {
      throw new Error(error.message);
    }
  },

  // Get file metadata
  getFileMetadata: async (path) => {
    if (!storage) {
      // Demo mode - return mock metadata
      return {
        name: path.split('/').pop(),
        size: 1024000,
        contentType: 'application/octet-stream',
        timeCreated: new Date().toISOString(),
        updated: new Date().toISOString()
      };
    }

    try {
      const storageRef = ref(storage, path);
      return await getMetadata(storageRef);
    } catch (error) {
      throw new Error(error.message);
    }
  }
};

// Utility function to serialize Firebase data for Redux
export const serializeFirebaseData = (data) => {
  if (!data || typeof data !== 'object') {
    return data;
  }

  const serialized = { ...data };

  Object.keys(serialized).forEach(key => {
    const value = serialized[key];

    // Convert Firestore Timestamp to ISO string
    if (value && typeof value === 'object' && value.toDate && typeof value.toDate === 'function') {
      serialized[key] = value.toDate().toISOString();
    }
    // Handle serverTimestamp sentinel values
    else if (value && typeof value === 'object' && value._methodName === 'serverTimestamp') {
      serialized[key] = new Date().toISOString();
    }
    // Handle nested objects recursively
    else if (value && typeof value === 'object' && !Array.isArray(value)) {
      serialized[key] = serializeFirebaseData(value);
    }
    // Handle arrays of objects
    else if (Array.isArray(value)) {
      serialized[key] = value.map(item =>
        (item && typeof item === 'object') ? serializeFirebaseData(item) : item
      );
    }
  });

  return serialized;
};

// Re-export Firebase Auth and Firestore functions
export {
  // Auth functions
  createUserWithEmailAndPassword,
  updateProfile,
  signInWithEmailAndPassword,
  signOut,
  sendPasswordResetEmail,
  onAuthStateChanged,
  sendEmailVerification,
  // Firestore functions
  collection,
  doc,
  setDoc,
  getDoc,
  getDocs,
  addDoc,
  updateDoc,
  deleteDoc,
  query,
  where,
  orderBy,
  limit,
  startAfter,
  onSnapshot,
  serverTimestamp,
  increment,
  arrayUnion,
  arrayRemove
};

// Export Firebase services
export default {
  app,
  auth,
  db,
  storage,
  collections,
  authUtils,
  dbUtils,
  storageUtils
};