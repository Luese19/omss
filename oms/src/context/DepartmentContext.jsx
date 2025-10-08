import React, { createContext, useContext, useState, useEffect } from 'react';
import { useAuth } from './AuthContext';

const DepartmentContext = createContext();

export const useDepartment = () => {
  const context = useContext(DepartmentContext);
  if (!context) {
    throw new Error('useDepartment must be used within a DepartmentProvider');
  }
  return context;
};

export const DepartmentProvider = ({ children }) => {
  const { user } = useAuth();
  const [currentDepartment, setCurrentDepartment] = useState(null);
  const [departmentConfig, setDepartmentConfig] = useState(null);

  // Department configurations
  const departmentConfigs = {
    'captain-office': {
      id: 'captain-office',
      name: 'Barangay Captain Office',
      code: 'CAPTAIN',
      color: '#1976d2',
      modules: ['executive-orders', 'projects', 'constituent-requests', 'meetings', 'staff-assignments'],
      permissions: ['department:read', 'department:update', 'task:manage', 'document:manage']
    },
    'health-station': {
      id: 'health-station',
      name: 'Barangay Health Station',
      code: 'HEALTH',
      color: '#2e7d32',
      modules: ['patient-records', 'consultations', 'vaccinations', 'medicine-inventory', 'referrals'],
      permissions: ['health:read', 'health:update', 'patient:manage', 'medical:manage']
    },
    'treasurer-office': {
      id: 'treasurer-office',
      name: 'Barangay Treasurer Office',
      code: 'TREASURER',
      color: '#ed6c02',
      modules: ['transactions', 'budget', 'receipts', 'tax-records', 'financial-reports'],
      permissions: ['finance:read', 'finance:update', 'budget:manage', 'tax:manage']
    },
    'tanod-office': {
      id: 'tanod-office',
      name: 'Barangay Tanod Office',
      code: 'TANOD',
      color: '#d32f2f',
      modules: ['patrol-logs', 'incident-reports', 'officer-schedule', 'equipment-tracker', 'security-reports'],
      permissions: ['security:read', 'security:update', 'patrol:manage', 'incident:manage']
    },
    'youth-sports': {
      id: 'youth-sports',
      name: 'Youth and Sports',
      code: 'YOUTH',
      color: '#ff6b35',
      modules: ['programs', 'events', 'participants', 'volunteers', 'achievements'],
      permissions: ['youth:read', 'youth:update', 'sports:manage', 'events:manage']
    },
    'secretary-office': {
      id: 'secretary-office',
      name: 'Barangay Secretary Office',
      code: 'SECRETARY',
      color: '#7b1fa2',
      modules: ['ordinances', 'resolutions', 'document-requests', 'calendar-events', 'archives'],
      permissions: ['document:read', 'document:update', 'ordinance:manage', 'records:manage']
    }
  };

  // Set current department when user changes
  useEffect(() => {
    if (user?.departmentId) {
      const department = departmentConfigs[user.departmentId] || departmentConfigs['captain-office'];
      setCurrentDepartment(user.departmentId);
      setDepartmentConfig(department);
    }
  }, [user]);

  const switchDepartment = (departmentId) => {
    if (departmentConfigs[departmentId]) {
      setCurrentDepartment(departmentId);
      setDepartmentConfig(departmentConfigs[departmentId]);
    }
  };

  const hasDepartmentAccess = (departmentId) => {
    return user?.departmentId === departmentId || user?.role === 'super_admin' || user?.role === 'admin';
  };

  const getDepartmentModules = () => {
    return departmentConfig?.modules || [];
  };

  const getDepartmentPermissions = () => {
    return departmentConfig?.permissions || [];
  };

  const value = {
    currentDepartment,
    departmentConfig,
    departmentConfigs,
    switchDepartment,
    hasDepartmentAccess,
    getDepartmentModules,
    getDepartmentPermissions
  };

  return (
    <DepartmentContext.Provider value={value}>
      {children}
    </DepartmentContext.Provider>
  );
};

export default DepartmentContext;