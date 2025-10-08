import React, { createContext, useContext, useEffect } from 'react';
import { useDispatch, useSelector } from 'react-redux';
import { useNavigate } from 'react-router-dom';
import {
  loginUser,
  logoutUser,
  loadUserFromStorage,
  clearError,
  selectUser,
  selectToken,
  selectIsAuthenticated,
  selectIsLoading,
  selectError,
  selectPermissions,
  selectRole,
} from '../store/slices/authSlice';
import { ROUTES } from '../constants';

// Create context
const AuthContext = createContext();

// Auth provider component
export const AuthProvider = ({ children }) => {
  const dispatch = useDispatch();
  const navigate = useNavigate();

  const user = useSelector(selectUser);
  const token = useSelector(selectToken);
  const isAuthenticated = useSelector(selectIsAuthenticated);
  const isLoading = useSelector(selectIsLoading);
  const error = useSelector(selectError);
  const permissions = useSelector(selectPermissions);
  const role = useSelector(selectRole);

  // Load user from storage on mount
  useEffect(() => {
    const storedToken = localStorage.getItem('oms_token');
    if (storedToken && !isAuthenticated && !isLoading) {
      dispatch(loadUserFromStorage());
    }
  }, [dispatch, isAuthenticated, isLoading]);

  // Redirect based on authentication status
  useEffect(() => {
    if (!isLoading) {
      if (isAuthenticated && window.location.pathname === ROUTES.LOGIN) {
        navigate(ROUTES.DASHBOARD);
      } else if (!isAuthenticated && window.location.pathname !== ROUTES.LOGIN) {
        navigate(ROUTES.LOGIN);
      }
    }
  }, [isAuthenticated, isLoading, navigate]);

  // Authentication methods
  const login = async (credentials) => {
    const result = await dispatch(loginUser(credentials)).unwrap();
    navigate(ROUTES.DASHBOARD);
    return result;
  };

  const logout = async () => {
    try {
      await dispatch(logoutUser()).unwrap();
      navigate(ROUTES.LOGIN);
    } catch {
      // Even if API call fails, logout locally
      navigate(ROUTES.LOGIN);
    }
  };

  const clearAuthError = () => {
    dispatch(clearError());
  };

  // Permission checking
  const hasPermission = (permission) => {
    // Ensure permissions is an array
    const permissionsArray = Array.isArray(permissions) ? permissions : [];
    return permissionsArray.includes(permission);
  };

  const hasAnyPermission = (permissionList) => {
    // Ensure permissions is an array
    const permissionsArray = Array.isArray(permissions) ? permissions : [];
    return permissionList.some(permission => permissionsArray.includes(permission));
  };

  const hasRole = (roleName) => {
    return role === roleName;
  };

  const hasAnyRole = (roleList) => {
    return roleList.includes(role);
  };

  // Context value
  const value = {
    // State
    user,
    token,
    isAuthenticated,
    isLoading,
    error,
    permissions,
    role,

    // Methods
    login,
    logout,
    clearAuthError,

    // Permission checks
    hasPermission,
    hasAnyPermission,
    hasRole,
    hasAnyRole,
  };

  return (
    <AuthContext.Provider value={value}>
      {children}
    </AuthContext.Provider>
  );
};

// Custom hook to use auth context
export const useAuth = () => {
  const context = useContext(AuthContext);
  if (!context) {
    throw new Error('useAuth must be used within an AuthProvider');
  }
  return context;
};

export default AuthContext;