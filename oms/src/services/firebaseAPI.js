import {
  authUtils,
  dbUtils,
  storageUtils,
  collections,
  db,
  collection,
  query,
  where,
  orderBy,
  limit,
  startAfter,
  doc,
  addDoc,
  updateDoc,
  deleteDoc,
  getDocs,
  serverTimestamp,
  increment,
  arrayUnion,
  arrayRemove,
  onSnapshot
} from './firebase';
import localStorageAPI from './localStorageAPI';
import {
  addDepartmentIsolation,
  createDepartmentQuery,
  filterDataByDepartment,
  isAdminUser,
  getCurrentDepartmentId
} from '../utils/departmentIsolation';

// Authentication API using Firebase
export const firebaseAuthAPI = {
  login: authUtils.login,
  logout: authUtils.logout,
  register: authUtils.register,
  getCurrentUser: authUtils.getCurrentUser,
};

// Simple cache for user queries (5 minutes TTL)
const userCache = new Map();
const CACHE_TTL = 5 * 60 * 1000; // 5 minutes

const getCacheKey = (page, limit, filters, sortBy, sortOrder) => {
  return JSON.stringify({ page, limit, filters, sortBy, sortOrder });
};

const isCacheValid = (timestamp) => {
  return Date.now() - timestamp < CACHE_TTL;
};

// Users API using Firebase
export const firebaseUserAPI = {
  // Get all users with pagination and filters (with caching)
  getUsers: async ({ page = 1, limit: pageLimit = 10, filters = {}, sortBy = 'createdAt', sortOrder = 'desc' } = {}) => {
    // Check cache first (only for non-filtered, first page requests)
    const cacheKey = getCacheKey(page, pageLimit, filters, sortBy, sortOrder);
    const cached = userCache.get(cacheKey);
    
    if (cached && isCacheValid(cached.timestamp)) {
      console.log('Using cached user data'); // Debug log
      return cached.data;
    }
    try {
      let constraints = [];
      let hasMultipleFilters = false;
      
      // Count active filters to avoid compound index issues
      const activeFilters = [];
      if (filters.role) activeFilters.push('role');
      if (filters.status) activeFilters.push('status');
      if (filters.department) activeFilters.push('department');
      
      hasMultipleFilters = activeFilters.length > 1;

      // Optimize: Use single most selective filter and limit appropriately
      if (hasMultipleFilters) {
        // Choose the most selective filter (status is usually most selective)
        if (filters.status) {
          constraints.push(where('status', '==', filters.status));
        } else if (filters.department) {
          constraints.push(where('department', '==', filters.department));
        } else if (filters.role) {
          constraints.push(where('role', '==', filters.role));
        }
        
        // Add sorting
        constraints.push(orderBy(sortBy, sortOrder));
        // Optimized: Only fetch what we need + small buffer for client-side filtering
        constraints.push(limit(Math.max(pageLimit * 1.5, 20))); // Reduced from 3x to 1.5x

        let users = await dbUtils.getDocs(collections.USERS, constraints);
        
        // Optimized: Early exit if no additional filtering needed
        if (users.length === 0) {
          return {
            data: {
              users: [],
              totalCount: 0,
              currentPage: page,
              totalPages: 0
            }
          };
        }
        
        // Filter in memory for additional criteria (optimized with early returns)
        users = users.filter(user => {
          // Fast path: check most common filters first
          if (filters.status && user.status !== filters.status) return false;
          if (filters.department && user.department !== filters.department) return false;
          if (filters.role && user.role !== filters.role) return false;
          return true;
        });
        
        // Apply pagination in memory
        const startIndex = (page - 1) * pageLimit;
        const paginatedUsers = users.slice(startIndex, startIndex + pageLimit);
        const totalCount = users.length; // Note: This is approximate for better performance
        
        const result = {
          data: {
            users: paginatedUsers,
            totalCount,
            currentPage: page,
            totalPages: Math.ceil(totalCount / pageLimit)
          }
        };
        
        // Cache the result
        userCache.set(cacheKey, {
          data: result,
          timestamp: Date.now()
        });
        
        return result;
      } else {
        // Optimized: Single filter or no filters - use efficient compound query
        if (filters.status) {
          constraints.push(where('status', '==', filters.status));
        }
        if (filters.role) {
          constraints.push(where('role', '==', filters.role));
        }
        if (filters.department) {
          constraints.push(where('department', '==', filters.department));
        }

        // Add sorting and pagination
        constraints.push(orderBy(sortBy, sortOrder));
        // Fetch slightly more records to provide accurate "has more" indication
        constraints.push(limit(pageLimit + 1)); // +1 to check if there are more records

        const users = await dbUtils.getDocs(collections.USERS, constraints);

        // Optimize pagination logic
        const hasMore = users.length > pageLimit;
        const actualUsers = hasMore ? users.slice(0, pageLimit) : users;
        
        // Provide better total count estimation for performance
        let totalCount;
        if (page === 1 && !hasMore) {
          totalCount = actualUsers.length; // Exact count for small datasets
        } else {
          totalCount = Math.max(page * pageLimit, actualUsers.length + (hasMore ? 1 : 0)); // Estimate
        }

        return {
          data: {
            users: actualUsers,
            totalCount,
            currentPage: page,
            totalPages: Math.ceil(totalCount / pageLimit),
            hasMore // Add this for UI optimization
          }
        };
        
        // Cache the result for future requests (only cache successful results)
        const result = {
          data: {
            users: actualUsers,
            totalCount,
            currentPage: page,
            totalPages: Math.ceil(totalCount / pageLimit),
            hasMore
          }
        };
        
        // Store in cache with timestamp
        userCache.set(cacheKey, {
          data: result,
          timestamp: Date.now()
        });
        
        // Cleanup old cache entries (prevent memory leaks)
        if (userCache.size > 50) { // Keep max 50 cached queries
          const oldestKey = userCache.keys().next().value;
          userCache.delete(oldestKey);
        }
        
        return result;
      }
    } catch (error) {
      throw new Error(error.message);
    }
  },

  // Get user by ID
  getUserById: async (userId) => {
    try {
      const user = await dbUtils.getDoc(collections.USERS, userId);
      if (!user) {
        throw new Error('User not found');
      }
      return { data: user };
    } catch (error) {
      throw new Error(error.message);
    }
  },

  // Create new user
  createUser: async (userData) => {
    try {
      const { password, ...profileData } = userData;

      // Register user in Firebase Auth
      const authResult = await firebaseAuthAPI.register({
        email: userData.email,
        password: password,
        ...profileData
      });

      return { data: authResult.user };
    } catch (error) {
      throw new Error(error.message);
    }
  },

  // Update user
  updateUser: async (userId, userData) => {
    try {
      await dbUtils.updateDoc(collections.USERS, userId, userData);
      const updatedUser = await dbUtils.getDoc(collections.USERS, userId);
      return { data: updatedUser };
    } catch (error) {
      throw new Error(error.message);
    }
  },

  // Delete user
  deleteUser: async (userId) => {
    try {
      // Soft delete - mark as inactive instead of hard delete
      await dbUtils.updateDoc(collections.USERS, userId, {
        status: 'deleted',
        deletedAt: serverTimestamp()
      });
    } catch (error) {
      throw new Error(error.message);
    }
  },

  // Update user status
  updateUserStatus: async (userId, status) => {
    try {
      await dbUtils.updateDoc(collections.USERS, userId, { status });
      return { data: { status } };
    } catch (error) {
      throw new Error(error.message);
    }
  },

  // Reset user password
  resetUserPassword: async (userId, newPassword) => {
    try {
      // Note: Firebase doesn't allow direct password reset via API
      // This would need to be handled through Firebase Auth admin SDK
      throw new Error('Password reset should be handled through Firebase Auth');
    } catch (error) {
      throw new Error(error.message);
    }
  },

  // Get current user profile
  getUserProfile: async () => {
    try {
      const currentUser = await firebaseAuthAPI.getCurrentUser();
      if (!currentUser) {
        throw new Error('No authenticated user');
      }
      return { data: currentUser };
    } catch (error) {
      throw new Error(error.message);
    }
  },

  // Update user profile
  updateUserProfile: async (userData) => {
    try {
      const currentUser = await firebaseAuthAPI.getCurrentUser();
      if (!currentUser) {
        throw new Error('No authenticated user');
      }

      await dbUtils.updateDoc(collections.USERS, currentUser.uid, userData);
      const updatedUser = await dbUtils.getDoc(collections.USERS, currentUser.uid);
      return { data: updatedUser };
    } catch (error) {
      throw new Error(error.message);
    }
  },

  // Upload user avatar
  uploadAvatar: async (file) => {
    try {
      const currentUser = await firebaseAuthAPI.getCurrentUser();
      if (!currentUser) {
        throw new Error('No authenticated user');
      }

      const timestamp = Date.now();
      const fileName = `avatars/${currentUser.uid}_${timestamp}_${file.name}`;
      const uploadResult = await storageUtils.uploadFile(file, fileName);

      // Update user profile with avatar URL
      await dbUtils.updateDoc(collections.USERS, currentUser.uid, {
        avatar: uploadResult.url
      });

      return { data: uploadResult };
    } catch (error) {
      throw new Error(error.message);
    }
  }
};

// Tasks API using Firebase
export const firebaseTaskAPI = {
  // Get tasks with filters and pagination
  getTasks: async ({ page = 1, limit: pageLimit = 10, filters = {}, sortBy = 'createdAt', sortOrder = 'desc', currentUser = null } = {}) => {
    try {
      const user = currentUser || await firebaseAuthAPI.getCurrentUser();
      if (!user) {
        throw new Error('No authenticated user');
      }

      let constraints = [];

      // Apply department isolation to queries for non-admin users
      if (!isAdminUser(user)) {
        // Add department filter for non-admin users
        constraints.push(where('departmentId', '==', user.departmentId));
      }

      // For employees/staff, additional filtering for assigned tasks
      if (user.role === 'employee' || user.role === 'staff') {
        // Show tasks assigned to them OR in their department (already filtered above)
        // No additional constraints needed since department filter is applied
      }

      // Apply additional filters
      if (filters.status) {
        constraints.push(where('status', '==', filters.status));
      }
      if (filters.priority) {
        constraints.push(where('priority', '==', filters.priority));
      }
      if (filters.assignedTo) {
        constraints.push(where('assignedTo', '==', filters.assignedTo));
      }
      if (filters.createdBy) {
        constraints.push(where('createdBy', '==', filters.createdBy));
      }

      // Add sorting and pagination
      constraints.push(orderBy(sortBy, sortOrder));
      constraints.push(limit(pageLimit + 1)); // +1 to check if there are more records

      const tasks = await dbUtils.getDocs(collections.TASKS, constraints);

      // Filter out tasks that don't match department (additional safety check)
      let filteredTasks = filterDataByDepartment(tasks, {
        departmentId: isAdminUser(user) ? null : user.departmentId,
        allowAdminBypass: false
      });

      // Apply in-memory filters for search and other complex filters
      if (filters.search) {
        const searchLower = filters.search.toLowerCase();
        filteredTasks = filteredTasks.filter(task =>
          task.title?.toLowerCase().includes(searchLower) ||
          task.description?.toLowerCase().includes(searchLower)
        );
      }

      // Apply pagination to filtered results
      const totalCount = filteredTasks.length;
      const startIndex = (page - 1) * pageLimit;
      const paginatedTasks = filteredTasks.slice(startIndex, startIndex + pageLimit);
      const hasMore = filteredTasks.length > pageLimit;

      return {
        data: {
          tasks: paginatedTasks,
          totalCount,
          currentPage: page,
          totalPages: Math.ceil(totalCount / pageLimit),
          hasMore
        }
      };
    } catch (error) {
      throw new Error(error.message);
    }
  },

  // Get task by ID
  getTaskById: async (taskId) => {
    try {
      const task = await dbUtils.getDoc(collections.TASKS, taskId);
      if (!task) {
        throw new Error('Task not found');
      }

      // Get comments for this task
      const comments = await dbUtils.getDocs(collections.COMMENTS, [
        where('taskId', '==', taskId),
        orderBy('createdAt', 'asc')
      ]);

      return { data: { ...task, comments } };
    } catch (error) {
      throw new Error(error.message);
    }
  },

  // Create new task
  createTask: async (taskData) => {
    try {
      const currentUser = await firebaseAuthAPI.getCurrentUser();
      if (!currentUser) {
        throw new Error('No authenticated user');
      }

      // Apply department isolation to task data
      const isolatedTaskData = addDepartmentIsolation(taskData, {
        currentUser,
        requireDepartmentId: !isAdminUser()
      });

      const newTask = {
        ...isolatedTaskData,
        createdBy: currentUser.uid,
        status: taskData.status || 'pending',
        createdAt: serverTimestamp(),
        updatedAt: serverTimestamp()
      };

      const taskId = await dbUtils.addDoc(collections.TASKS, newTask);

      // Create activity log with department isolation
      const activityData = addDepartmentIsolation({
        type: 'task_created',
        taskId,
        userId: currentUser.uid,
        description: `Task "${taskData.title}" was created`,
        createdAt: serverTimestamp()
      }, { currentUser });

      await dbUtils.addDoc(collections.ACTIVITIES, activityData);

      return { data: { id: taskId, ...newTask } };
    } catch (error) {
      throw new Error(error.message);
    }
  },

  // Update task
  updateTask: async (taskId, taskData) => {
    try {
      await dbUtils.updateDoc(collections.TASKS, taskId, taskData);

      // Create activity log
      const currentUser = await firebaseAuthAPI.getCurrentUser();
      await dbUtils.addDoc(collections.ACTIVITIES, {
        type: 'task_updated',
        taskId,
        userId: currentUser.uid,
        description: `Task was updated`,
        createdAt: serverTimestamp()
      });

      const updatedTask = await dbUtils.getDoc(collections.TASKS, taskId);
      return { data: updatedTask };
    } catch (error) {
      throw new Error(error.message);
    }
  },

  // Delete task
  deleteTask: async (taskId) => {
    try {
      console.log('🔄 Deleting task:', taskId);

      // Delete the task document
      await dbUtils.deleteDoc(collections.TASKS, taskId);
      console.log('✅ Task document deleted successfully');

      // Delete associated comments
      const comments = await dbUtils.getDocs(collections.COMMENTS, [where('taskId', '==', taskId)]);
      console.log(`📝 Found ${comments.length} comments to delete`);

      if (comments.length > 0) {
        await Promise.all(comments.map(comment => dbUtils.deleteDoc(collections.COMMENTS, comment.id)));
        console.log('✅ All comments deleted successfully');
      }

      console.log('✅ Task deletion completed successfully');
      // Return taskId for Redux state management
      return taskId;
    } catch (error) {
      console.error('❌ Error deleting task:', error);
      throw new Error(error.message);
    }
  },

  // Assign task
  assignTask: async (taskId, assigneeId) => {
    try {
      await dbUtils.updateDoc(collections.TASKS, taskId, {
        assignedTo: assigneeId,
        updatedAt: serverTimestamp()
      });

      const updatedTask = await dbUtils.getDoc(collections.TASKS, taskId);
      return { data: updatedTask };
    } catch (error) {
      throw new Error(error.message);
    }
  },

  // Update task status
  updateTaskStatus: async (taskId, status) => {
    try {
      await dbUtils.updateDoc(collections.TASKS, taskId, {
        status,
        updatedAt: serverTimestamp()
      });

      const updatedTask = await dbUtils.getDoc(collections.TASKS, taskId);
      return { data: { status } };
    } catch (error) {
      throw new Error(error.message);
    }
  },

  // Add task comment
  addTaskComment: async (taskId, comment) => {
    try {
      const currentUser = await firebaseAuthAPI.getCurrentUser();
      if (!currentUser) {
        throw new Error('No authenticated user');
      }

      const newComment = {
        taskId,
        userId: currentUser.uid,
        userName: currentUser.firstName + ' ' + currentUser.lastName,
        content: comment,
        createdAt: serverTimestamp()
      };

      const commentId = await dbUtils.addDoc(collections.COMMENTS, newComment);

      // Update task's last activity
      await dbUtils.updateDoc(collections.TASKS, taskId, {
        lastActivity: serverTimestamp()
      });

      return { data: { id: commentId, ...newComment } };
    } catch (error) {
      throw new Error(error.message);
    }
  },

  // Get task comments
  getTaskComments: async (taskId) => {
    try {
      const comments = await dbUtils.getDocs(collections.COMMENTS, [
        where('taskId', '==', taskId),
        orderBy('createdAt', 'asc')
      ]);

      return { data: comments };
    } catch (error) {
      throw new Error(error.message);
    }
  }
};

// Documents API using Firebase
export const firebaseDocumentAPI = {
  // Get documents with filters and pagination
  getDocuments: async ({ page = 1, limit: pageLimit = 10, filters = {}, sortBy = 'createdAt', sortOrder = 'desc' } = {}) => {
    try {
      let constraints = [];

      // Add filters
      if (filters.status) {
        constraints.push(where('status', '==', filters.status));
      }
      if (filters.type) {
        constraints.push(where('type', '==', filters.type));
      }
      if (filters.category) {
        constraints.push(where('category', '==', filters.category));
      }

      // Add sorting
      constraints.push(orderBy(sortBy, sortOrder));
      constraints.push(limit(pageLimit));

      const documents = await dbUtils.getDocs(collections.DOCUMENTS, constraints);

      // Get total count
      const totalQuery = dbUtils.query(collections.DOCUMENTS, constraints.slice(0, -1));
      const totalSnapshot = await getDocs(totalQuery);
      const totalCount = totalSnapshot.size;

      return {
        data: {
          documents,
          totalCount,
          currentPage: page,
          totalPages: Math.ceil(totalCount / pageLimit)
        }
      };
    } catch (error) {
      throw new Error(error.message);
    }
  },

  // Get document by ID
  getDocumentById: async (documentId) => {
    try {
      const document = await dbUtils.getDoc(collections.DOCUMENTS, documentId);
      if (!document) {
        throw new Error('Document not found');
      }
      return { data: document };
    } catch (error) {
      throw new Error(error.message);
    }
  },

  // Create new document
  createDocument: async (documentData) => {
    try {
      const currentUser = await firebaseAuthAPI.getCurrentUser();
      if (!currentUser) {
        throw new Error('No authenticated user');
      }

      // Apply department isolation to document data
      const isolatedDocumentData = addDepartmentIsolation(documentData, {
        currentUser,
        requireDepartmentId: !isAdminUser()
      });

      const newDocument = {
        ...isolatedDocumentData,
        createdBy: currentUser.uid,
        status: 'draft',
        createdAt: serverTimestamp(),
        updatedAt: serverTimestamp()
      };

      const documentId = await dbUtils.addDoc(collections.DOCUMENTS, newDocument);

      return { data: { id: documentId, ...newDocument } };
    } catch (error) {
      throw new Error(error.message);
    }
  },

  // Update document
  updateDocument: async (documentId, documentData) => {
    try {
      await dbUtils.updateDoc(collections.DOCUMENTS, documentId, documentData);
      const updatedDocument = await dbUtils.getDoc(collections.DOCUMENTS, documentId);
      return { data: updatedDocument };
    } catch (error) {
      throw new Error(error.message);
    }
  },

  // Delete document
  deleteDocument: async (documentId) => {
    try {
      const document = await dbUtils.getDoc(collections.DOCUMENTS, documentId);
      if (document && document.filePath) {
        // Use local backend to delete file
        try {
          await localStorageAPI.deleteFile(document.filePath);
        } catch (deleteError) {
          console.warn('File deletion warning:', deleteError.message);
          // Continue with document deletion even if file deletion fails
        }
      }
      await dbUtils.deleteDoc(collections.DOCUMENTS, documentId);
    } catch (error) {
      throw new Error(error.message);
    }
  },

  // Upload document file
  uploadDocument: async (file, metadata = {}) => {
    try {
      const currentUser = await firebaseAuthAPI.getCurrentUser();
      if (!currentUser) {
        throw new Error('No authenticated user');
      }

      // Use local backend storage instead of Firebase Storage
      const uploadResult = await localStorageAPI.uploadFile(file, currentUser.uid);

      // Apply department isolation to document metadata
      const isolatedMetadata = addDepartmentIsolation(metadata, {
        currentUser,
        requireDepartmentId: !isAdminUser()
      });

      const newDocument = {
        ...isolatedMetadata,
        fileName: file.name,
        fileSize: file.size,
        fileType: file.type,
        filePath: uploadResult.path,
        fileUrl: uploadResult.url,
        uploadedBy: currentUser.uid,
        status: 'pending',
        createdAt: serverTimestamp(),
        updatedAt: serverTimestamp()
      };

      const documentId = await dbUtils.addDoc(collections.DOCUMENTS, newDocument);

      return { data: { id: documentId, ...newDocument } };
    } catch (error) {
      // Check if it's a backend connection error
      if (error.message.includes('fetch') || error.message.includes('Failed to fetch')) {
        throw new Error(
          'Backend server error: Please ensure the backend server is running on http://localhost:3001. ' +
          'Run: cd backend && npm start'
        );
      }
      throw new Error(error.message);
    }
  },

  // Download document
  downloadDocument: async (documentId) => {
    try {
      const document = await dbUtils.getDoc(collections.DOCUMENTS, documentId);
      if (!document) {
        throw new Error('Document not found');
      }

      // Return file URL for download
      return {
        data: {
          downloadUrl: document.fileUrl,
          fileName: document.fileName
        }
      };
    } catch (error) {
      throw new Error(error.message);
    }
  },

  // Approve document
  approveDocument: async (documentId) => {
    try {
      await dbUtils.updateDoc(collections.DOCUMENTS, documentId, {
        status: 'approved',
        approvedAt: serverTimestamp()
      });
      return { data: { status: 'approved' } };
    } catch (error) {
      throw new Error(error.message);
    }
  },

  // Reject document
  rejectDocument: async (documentId, reason) => {
    try {
      await dbUtils.updateDoc(collections.DOCUMENTS, documentId, {
        status: 'rejected',
        rejectionReason: reason,
        rejectedAt: serverTimestamp()
      });
      return { data: { status: 'rejected', reason } };
    } catch (error) {
      throw new Error(error.message);
    }
  },

  // Archive document
  archiveDocument: async (documentId) => {
    try {
      await dbUtils.updateDoc(collections.DOCUMENTS, documentId, {
        status: 'archived',
        archivedAt: serverTimestamp()
      });
      return { data: { status: 'archived' } };
    } catch (error) {
      throw new Error(error.message);
    }
  }
};

// Dashboard API using Firebase
export const firebaseDashboardAPI = {
  // Get dashboard statistics
  getDashboardStats: async (currentUser = null) => {
    try {
      const user = currentUser || await firebaseAuthAPI.getCurrentUser();
      if (!user) {
        throw new Error('No authenticated user');
      }

      // Get counts for different collections - simplified to avoid compound index issues
      const [usersSnapshot, allTasksSnapshot, documentsSnapshot] = await Promise.all([
        getDocs(collection(db, collections.USERS)),
        getDocs(collection(db, collections.TASKS)), // Get all tasks to handle different assignedTo formats
        getDocs(collection(db, collections.DOCUMENTS)) // Get all documents and filter in memory
      ]);

      const totalUsers = usersSnapshot.size;
      
      // Filter tasks based on user role
      let userTasks;
      
      if (user.role === 'employee' || user.role === 'staff') {
        // For employees/staff, show tasks assigned to them OR in their department
        userTasks = allTasksSnapshot.docs.filter(doc => {
          const task = doc.data();
          const assignedTo = task.assignedTo;
          
          // Check if assigned to user
          if (typeof assignedTo === 'string' && assignedTo === user.uid) {
            return true;
          }
          
          // Check if assignedTo is an object with id or uid property
          if (typeof assignedTo === 'object' && assignedTo !== null) {
            if (assignedTo.id === user.uid || assignedTo.uid === user.uid) {
              return true;
            }
          }
          
          // Check if task belongs to user's department
          if (task.departmentId === user.departmentId) {
            return true;
          }
          
          // Check if task was created by current user (fallback)
          if (task.createdBy === user.uid) {
            return true;
          }
          
          return false;
        });
      } else {
        // For admins, show all tasks
        userTasks = allTasksSnapshot.docs;
      }

      // Count active tasks (non-completed)
      const myTasks = userTasks.filter(doc => {
        const task = doc.data();
        return task.status !== 'completed' && task.status !== 'cancelled';
      }).length;
      
      // Count non-archived documents
      const activeDocuments = documentsSnapshot.docs.filter(doc => {
        const document = doc.data();
        return document.status !== 'archived';
      });
      const totalDocuments = activeDocuments.length;

      // Count active users
      const activeUsers = usersSnapshot.docs.filter(doc => {
        const user = doc.data();
        return user.status === 'active';
      });
      const totalActiveUsers = activeUsers.length;

      // Get task status breakdown for user's tasks
      const taskStats = userTasks.reduce((acc, doc) => {
        const status = doc.data().status || 'pending';
        acc[status] = (acc[status] || 0) + 1;
        return acc;
      }, {});

      // Calculate total tasks and completion percentage
      const totalTasks = userTasks.length;
      const completedTasks = taskStats.completed || 0;
      const inProgressTasks = taskStats.in_progress || 0;
      const pendingTasks = taskStats.pending || 0;

      return {
        data: {
          totalUsers: totalActiveUsers,
          totalTasks, // Total tasks assigned to user
          myTasks, // Active (non-completed) tasks
          totalDocuments,
          completedTasks, // Completed tasks count
          inProgressTasks, // In-progress tasks count
          pendingTasks, // Pending tasks count
          completionRate: totalTasks > 0 ? Math.round((completedTasks / totalTasks) * 100) : 0
        }
      };
    } catch (error) {
      throw new Error(error.message);
    }
  },

  // Get recent activities
  getRecentActivities: async () => {
    try {
      const activities = await dbUtils.getDocs(collections.ACTIVITIES, [
        orderBy('createdAt', 'desc'),
        limit(10)
      ]);

      return { data: activities };
    } catch (error) {
      throw new Error(error.message);
    }
  },

  // Get upcoming tasks
  getUpcomingTasks: async (currentUser = null) => {
    try {
      const user = currentUser || await firebaseAuthAPI.getCurrentUser();
      if (!user) {
        throw new Error('No authenticated user');
      }

      let allTasks;

      // For employees/staff, show tasks assigned to them OR in their department
      if (user.role === 'employee' || user.role === 'staff') {
        // Get all tasks since we need to filter by multiple conditions
        allTasks = await dbUtils.getDocs(collections.TASKS, [
          limit(50) // Get more tasks to filter from
        ]);

        // Filter for user's tasks or department tasks
        allTasks = allTasks.filter(task => 
          task.assignedTo === user.uid || task.departmentId === user.departmentId
        );
      } else {
        // For admins, get all tasks 
        allTasks = await dbUtils.getDocs(collections.TASKS, [
          limit(50) // Get more tasks to filter from
        ]);
      }

      // Filter and sort in memory to avoid compound index
      const upcomingTasks = allTasks
        .filter(task => {
          const status = task.status;
          const dueDate = task.dueDate;
          return (status === 'pending' || status === 'in_progress') && 
                 dueDate && 
                 new Date(dueDate) > new Date();
        })
        .sort((a, b) => new Date(a.dueDate) - new Date(b.dueDate))
        .slice(0, 5);

      return { data: upcomingTasks };
    } catch (error) {
      // If this fails, return empty array to prevent dashboard crash
      console.warn('Could not fetch upcoming tasks:', error.message);
      return { data: [] };
    }
  },

  // Get pending documents
  getPendingDocuments: async () => {
    try {
      // First try the simpler approach without ordering to avoid index requirement
      const pendingDocuments = await dbUtils.getDocs(collections.DOCUMENTS, [
        where('status', '==', 'pending'),
        limit(10) // Get a few more to sort in memory
      ]);

      // Sort in memory instead of using orderBy to avoid compound index
      const sortedDocuments = pendingDocuments
        .sort((a, b) => {
          const aDate = new Date(a.createdAt || a.uploadedAt || 0);
          const bDate = new Date(b.createdAt || b.uploadedAt || 0);
          return bDate - aDate; // desc order
        })
        .slice(0, 5);

      return { data: sortedDocuments };
    } catch (error) {
      // If this fails, return empty array to prevent dashboard crash
      console.warn('Could not fetch pending documents:', error.message);
      return { data: [] };
    }
  }
};

// Departments API using Firebase
export const firebaseDepartmentAPI = {
  // Get departments with filters and pagination
  getDepartments: async ({ page = 1, limit: pageLimit = 10, filters = {}, sortBy = 'createdAt', sortOrder = 'desc' } = {}) => {
    try {
      let constraints = [];

      // Add filters
      if (filters.status) {
        constraints.push(where('status', '==', filters.status));
      }
      if (filters.type) {
        constraints.push(where('type', '==', filters.type));
      }
      if (filters.adminId) {
        constraints.push(where('adminId', '==', filters.adminId));
      }

      // Optimized: Add sorting and fetch one extra record to check for more
      constraints.push(orderBy(sortBy, sortOrder));
      constraints.push(limit(pageLimit + 1)); // +1 to check if there are more

      const departments = await dbUtils.getDocs(collections.DEPARTMENTS, constraints);

      // Optimized: Calculate pagination without extra query
      const hasMore = departments.length > pageLimit;
      const actualDepartments = hasMore ? departments.slice(0, pageLimit) : departments;
      
      // Estimate total count for better performance
      let totalCount;
      if (page === 1 && !hasMore) {
        totalCount = actualDepartments.length; // Exact count for small datasets
      } else {
        totalCount = Math.max(page * pageLimit, actualDepartments.length + (hasMore ? 1 : 0));
      }

      return {
        data: {
          departments: actualDepartments,
          totalCount,
          currentPage: page,
          totalPages: Math.ceil(totalCount / pageLimit),
          hasMore // Add this for UI optimization
        }
      };
    } catch (error) {
      throw new Error(error.message);
    }
  },

  // Get department by ID
  getDepartmentById: async (departmentId) => {
    try {
      const department = await dbUtils.getDoc(collections.DEPARTMENTS, departmentId);
      if (!department) {
        throw new Error('Department not found');
      }

      // Get department members
      const members = [];
      if (department.userIds && department.userIds.length > 0) {
        for (const userId of department.userIds) {
          const user = await dbUtils.getDoc(collections.USERS, userId);
          if (user) {
            members.push(user);
          }
        }
      }

      return { data: { ...department, members } };
    } catch (error) {
      throw new Error(error.message);
    }
  },

  // Create new department
  createDepartment: async (departmentData) => {
    try {
      const currentUser = await firebaseAuthAPI.getCurrentUser();
      if (!currentUser) {
        throw new Error('No authenticated user');
      }

      const newDepartment = {
        ...departmentData,
        status: 'active',
        createdBy: currentUser.uid,
        createdAt: serverTimestamp(),
        updatedAt: serverTimestamp()
      };

      const departmentId = await dbUtils.addDoc(collections.DEPARTMENTS, newDepartment);

      // Create activity log
      await dbUtils.addDoc(collections.ACTIVITIES, {
        type: 'department_created',
        departmentId,
        userId: currentUser.uid,
        description: `Department "${departmentData.name}" was created`,
        createdAt: serverTimestamp()
      });

      return { data: { id: departmentId, ...newDepartment } };
    } catch (error) {
      throw new Error(error.message);
    }
  },

  // Update department
  updateDepartment: async (departmentId, departmentData) => {
    try {
      await dbUtils.updateDoc(collections.DEPARTMENTS, departmentId, departmentData);

      // Create activity log
      const currentUser = await firebaseAuthAPI.getCurrentUser();
      await dbUtils.addDoc(collections.ACTIVITIES, {
        type: 'department_updated',
        departmentId,
        userId: currentUser.uid,
        description: `Department was updated`,
        createdAt: serverTimestamp()
      });

      const updatedDepartment = await dbUtils.getDoc(collections.DEPARTMENTS, departmentId);
      return { data: updatedDepartment };
    } catch (error) {
      throw new Error(error.message);
    }
  },

  // Delete department
  deleteDepartment: async (departmentId) => {
    try {
      // Soft delete - mark as archived instead of hard delete
      await dbUtils.updateDoc(collections.DEPARTMENTS, departmentId, {
        status: 'archived',
        archivedAt: serverTimestamp()
      });

      // Create activity log
      const currentUser = await firebaseAuthAPI.getCurrentUser();
      await dbUtils.addDoc(collections.ACTIVITIES, {
        type: 'department_deleted',
        departmentId,
        userId: currentUser.uid,
        description: `Department was archived`,
        createdAt: serverTimestamp()
      });
    } catch (error) {
      throw new Error(error.message);
    }
  },

  // Assign user to department
  assignUserToDepartment: async (departmentId, userId) => {
    try {
      // Update department
      await dbUtils.updateDoc(collections.DEPARTMENTS, departmentId, {
        userIds: arrayUnion(userId),
        memberCount: increment(1)
      });

      // Update user
      await dbUtils.updateDoc(collections.USERS, userId, {
        departmentId: departmentId
      });

      const updatedDepartment = await dbUtils.getDoc(collections.DEPARTMENTS, departmentId);
      return { data: { departmentId, userId } };
    } catch (error) {
      throw new Error(error.message);
    }
  },

  // Remove user from department
  removeUserFromDepartment: async (departmentId, userId) => {
    try {
      // Update department
      await dbUtils.updateDoc(collections.DEPARTMENTS, departmentId, {
        userIds: arrayRemove(userId),
        memberCount: increment(-1)
      });

      // Update user
      await dbUtils.updateDoc(collections.USERS, userId, {
        departmentId: null
      });
    } catch (error) {
      throw new Error(error.message);
    }
  },

  // Update department status
  updateDepartmentStatus: async (departmentId, status) => {
    try {
      await dbUtils.updateDoc(collections.DEPARTMENTS, departmentId, { status });
      return { data: { status } };
    } catch (error) {
      throw new Error(error.message);
    }
  }
};

// Export all Firebase APIs
export const firebaseAPI = {
  auth: firebaseAuthAPI,
  users: firebaseUserAPI,
  tasks: firebaseTaskAPI,
  documents: firebaseDocumentAPI,
  departments: firebaseDepartmentAPI,
  dashboard: firebaseDashboardAPI
};

export default firebaseAPI;