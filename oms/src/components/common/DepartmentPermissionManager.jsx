import React, { useState, useEffect } from 'react';
import {
  Box,
  Card,
  CardContent,
  Typography,
  Switch,
  FormControlLabel,
  Grid,
  Chip,
  Accordion,
  AccordionSummary,
  AccordionDetails,
  Button,
  Alert,
  Divider,
  TextField,
  Autocomplete
} from '@mui/material';
import {
  ExpandMore as ExpandMoreIcon,
  Security as SecurityIcon,
  Business as BusinessIcon,
  Person as PersonIcon
} from '@mui/icons-material';
import { useAuth } from '../../context/AuthContext';
import { useDepartment } from '../../context/DepartmentContext';
import {
  getDepartmentPermissions,
  hasDepartmentPermission,
  validateDepartmentPermission,
  getUserPermissionsWithDepartment
} from '../../utils/permissions';

/**
 * Department Permission Manager Component
 * Provides UI for managing department-specific permissions
 */
const DepartmentPermissionManager = ({
  targetUser = null,
  targetDepartment = null,
  onPermissionChange = null,
  readOnly = false
}) => {
  const { user: currentUser } = useAuth();
  const { currentDepartment, departmentConfig, departmentConfigs } = useDepartment();

  const [selectedUser, setSelectedUser] = useState(targetUser);
  const [selectedDepartment, setSelectedDepartment] = useState(targetDepartment || currentDepartment);
  const [userPermissions, setUserPermissions] = useState([]);
  const [availablePermissions, setAvailablePermissions] = useState([]);
  const [permissionChanges, setPermissionChanges] = useState({});

  // Permission categories for better organization
  const permissionCategories = {
    'User Management': {
      icon: <PersonIcon />,
      permissions: [
        'user:create', 'user:read', 'user:update', 'user:delete'
      ]
    },
    'Department Management': {
      icon: <BusinessIcon />,
      permissions: [
        'department:create', 'department:read', 'department:update', 'department:delete', 'department:assign'
      ]
    },
    'Task Management': {
      icon: <SecurityIcon />,
      permissions: [
        'task:create', 'task:read', 'task:update', 'task:delete', 'task:assign', 'task:approve'
      ]
    },
    'Document Management': {
      icon: <SecurityIcon />,
      permissions: [
        'document:create', 'document:read', 'document:update', 'document:delete', 'document:approve'
      ]
    },
    'System Management': {
      icon: <SecurityIcon />,
      permissions: [
        'system:read', 'system:update', 'system:config'
      ]
    },
    'Report Management': {
      icon: <SecurityIcon />,
      permissions: [
        'report:read', 'report:create', 'report:export'
      ]
    }
  };

  // Load permissions when user or department changes
  useEffect(() => {
    if (selectedUser && selectedDepartment) {
      loadUserPermissions();
      loadAvailablePermissions();
    }
  }, [selectedUser, selectedDepartment]);

  const loadUserPermissions = () => {
    if (!selectedUser) return;

    const permissions = getUserPermissionsWithDepartment(selectedUser);
    setUserPermissions(permissions);

    // Also load department-specific permissions
    const deptPermissions = getDepartmentPermissions(selectedDepartment);
    setUserPermissions(prev => [...new Set([...prev, ...deptPermissions])]);
  };

  const loadAvailablePermissions = () => {
    if (!selectedDepartment) return;

    // Get base permissions plus department-specific permissions
    const basePermissions = Object.values(permissionCategories).flatMap(cat => cat.permissions);
    const departmentPermissions = getDepartmentPermissions(selectedDepartment);
    const allPermissions = [...new Set([...basePermissions, ...departmentPermissions])];

    setAvailablePermissions(allPermissions);
  };

  const handlePermissionToggle = (permission) => {
    if (readOnly) return;

    const newPermissions = userPermissions.includes(permission)
      ? userPermissions.filter(p => p !== permission)
      : [...userPermissions, permission];

    setUserPermissions(newPermissions);

    // Track changes
    setPermissionChanges(prev => ({
      ...prev,
      [permission]: !userPermissions.includes(permission)
    }));

    // Notify parent component
    if (onPermissionChange) {
      onPermissionChange(permission, !userPermissions.includes(permission));
    }
  };

  const handleBulkPermissionToggle = (permissions, enabled) => {
    if (readOnly) return;

    let newPermissions;
    if (enabled) {
      newPermissions = [...new Set([...userPermissions, ...permissions])];
    } else {
      newPermissions = userPermissions.filter(p => !permissions.includes(p));
    }

    setUserPermissions(newPermissions);

    // Track changes
    const changes = {};
    permissions.forEach(permission => {
      changes[permission] = enabled;
    });
    setPermissionChanges(prev => ({ ...prev, ...changes }));

    // Notify parent component
    if (onPermissionChange) {
      permissions.forEach(permission => {
        onPermissionChange(permission, enabled);
      });
    }
  };

  const getPermissionStatus = (permission) => {
    const hasPermission = userPermissions.includes(permission);
    const validation = validateDepartmentPermission(selectedUser, permission, selectedDepartment);

    return {
      hasPermission,
      validation,
      isValid: validation.allowed,
      reason: validation.reason
    };
  };

  const savePermissionChanges = () => {
    if (readOnly || Object.keys(permissionChanges).length === 0) return;

    // Here you would typically save to backend
    console.log('Saving permission changes:', permissionChanges);

    // Reset changes after save
    setPermissionChanges({});
  };

  if (!selectedUser) {
    return (
      <Alert severity="info">
        Please select a user to manage permissions.
      </Alert>
    );
  }

  if (!selectedDepartment) {
    return (
      <Alert severity="info">
        Please select a department to manage permissions.
      </Alert>
    );
  }

  return (
    <Box>
      {/* Header with user and department info */}
      <Card sx={{ mb: 3 }}>
        <CardContent>
          <Grid container spacing={2} alignItems="center">
            <Grid item xs={12} md={6}>
              <Typography variant="h6" gutterBottom>
                Permission Management
              </Typography>
              <Typography variant="body2" color="text.secondary">
                Managing permissions for: <strong>{selectedUser.firstName} {selectedUser.lastName}</strong>
              </Typography>
              <Typography variant="body2" color="text.secondary">
                Department: <strong>{departmentConfig?.name || selectedDepartment}</strong>
              </Typography>
            </Grid>
            <Grid item xs={12} md={6}>
              <Box display="flex" gap={1} flexWrap="wrap">
                <Chip
                  label={`Role: ${selectedUser.role}`}
                  color="primary"
                  variant="outlined"
                />
                <Chip
                  label={`Status: ${selectedUser.status}`}
                  color={selectedUser.status === 'active' ? 'success' : 'default'}
                  variant="outlined"
                />
                {selectedUser.departmentId && (
                  <Chip
                    label={`Department: ${selectedUser.departmentId}`}
                    color="secondary"
                    variant="outlined"
                  />
                )}
              </Box>
            </Grid>
          </Grid>
        </CardContent>
      </Card>

      {/* Permission Categories */}
      {Object.entries(permissionCategories).map(([categoryName, categoryInfo]) => (
        <Accordion key={categoryName} defaultExpanded={categoryName === 'Task Management'}>
          <AccordionSummary expandIcon={<ExpandMoreIcon />}>
            <Box display="flex" alignItems="center" gap={1}>
              {categoryInfo.icon}
              <Typography variant="h6">{categoryName}</Typography>
              <Chip
                label={`${categoryInfo.permissions.filter(p => userPermissions.includes(p)).length}/${categoryInfo.permissions.length}`}
                size="small"
                color="primary"
                variant="outlined"
              />
            </Box>
          </AccordionSummary>
          <AccordionDetails>
            <Box mb={2}>
              <Button
                size="small"
                variant="outlined"
                onClick={() => handleBulkPermissionToggle(categoryInfo.permissions, true)}
                disabled={readOnly}
              >
                Enable All
              </Button>
              <Button
                size="small"
                variant="outlined"
                onClick={() => handleBulkPermissionToggle(categoryInfo.permissions, false)}
                disabled={readOnly}
                sx={{ ml: 1 }}
              >
                Disable All
              </Button>
            </Box>

            <Grid container spacing={2}>
              {categoryInfo.permissions.map(permission => {
                const status = getPermissionStatus(permission);
                return (
                  <Grid item xs={12} sm={6} md={4} key={permission}>
                    <FormControlLabel
                      control={
                        <Switch
                          checked={status.hasPermission}
                          onChange={() => handlePermissionToggle(permission)}
                          disabled={readOnly}
                          color="primary"
                        />
                      }
                      label={
                        <Box>
                          <Typography variant="body2">
                            {permission.replace(':', ' - ').replace('_', ' ')}
                          </Typography>
                          {status.validation.reason !== 'admin_access' && (
                            <Chip
                              label={status.isValid ? 'Valid' : 'Restricted'}
                              size="small"
                              color={status.isValid ? 'success' : 'warning'}
                              variant="outlined"
                              sx={{ mt: 0.5 }}
                            />
                          )}
                        </Box>
                      }
                    />
                  </Grid>
                );
              })}
            </Grid>
          </AccordionDetails>
        </Accordion>
      ))}

      {/* Department-specific permissions */}
      {selectedDepartment && (
        <Accordion>
          <AccordionSummary expandIcon={<ExpandMoreIcon />}>
            <Box display="flex" alignItems="center" gap={1}>
              <BusinessIcon />
              <Typography variant="h6">
                {departmentConfig?.name || selectedDepartment} Permissions
              </Typography>
              <Chip
                label={`${getDepartmentPermissions(selectedDepartment).filter(p => userPermissions.includes(p)).length} active`}
                size="small"
                color="secondary"
                variant="outlined"
              />
            </Box>
          </AccordionSummary>
          <AccordionDetails>
            <Grid container spacing={2}>
              {getDepartmentPermissions(selectedDepartment).map(permission => {
                const status = getPermissionStatus(permission);
                return (
                  <Grid item xs={12} sm={6} md={4} key={permission}>
                    <FormControlLabel
                      control={
                        <Switch
                          checked={status.hasPermission}
                          onChange={() => handlePermissionToggle(permission)}
                          disabled={readOnly}
                          color="secondary"
                        />
                      }
                      label={
                        <Box>
                          <Typography variant="body2">
                            {permission.replace(':', ' - ').replace('_', ' ')}
                          </Typography>
                          <Chip
                            label="Department Specific"
                            size="small"
                            color="secondary"
                            variant="outlined"
                            sx={{ mt: 0.5 }}
                          />
                        </Box>
                      }
                    />
                  </Grid>
                );
              })}
            </Grid>
          </AccordionDetails>
        </Accordion>
      )}

      {/* Save Changes */}
      {!readOnly && Object.keys(permissionChanges).length > 0 && (
        <Box mt={3} display="flex" justifyContent="flex-end">
          <Button
            variant="contained"
            color="primary"
            onClick={savePermissionChanges}
          >
            Save Permission Changes ({Object.keys(permissionChanges).length})
          </Button>
        </Box>
      )}
    </Box>
  );
};

export default DepartmentPermissionManager;