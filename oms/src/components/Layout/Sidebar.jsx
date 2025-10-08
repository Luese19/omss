import React, { useState } from 'react';
import { useNavigate, useLocation } from 'react-router-dom';
import {
  Drawer,
  List,
  ListItem,
  ListItemButton,
  ListItemIcon,
  ListItemText,
  Divider,
  Box,
  Typography,
  IconButton,
  useTheme,
  useMediaQuery,
  Avatar,
  Chip,
} from '@mui/material';
import {
  Dashboard as DashboardIcon,
  People as PeopleIcon,
  Business as BusinessIcon,
  Task as TaskIcon,
  Description as DocumentIcon,
  Assessment as ReportIcon,
  Settings as SettingsIcon,
  SystemUpdate as SystemIcon,
  Person as ProfileIcon,
  ChevronLeft as ChevronLeftIcon,
  AccountTree as DepartmentTasksIcon,
  ManageAccounts as ManageDepartmentsIcon,
  Logout as LogoutIcon,
  LocalHospital as LocalHospital,
  AccountBalance as AccountBalance,
  Security as Security,
  SportsSoccer as SportsSoccer,
} from '@mui/icons-material';

// Hooks and context
import { useAuth } from '../../context/AuthContext';
import { useDepartment } from '../../context/DepartmentContext';

// Constants
import { ROUTES } from '../../constants';

const drawerWidth = 280;

const Sidebar = () => {
  const theme = useTheme();
  const isMobile = useMediaQuery(theme.breakpoints.down('md'));
  const [_mobileOpen, setMobileOpen] = useState(false);
  const [collapsed, _setCollapsed] = useState(false);

  const navigate = useNavigate();
  const location = useLocation();
  const { hasPermission, hasRole, user } = useAuth();
  const { currentDepartment, departmentConfig, getDepartmentModules, getDepartmentPermissions, hasDepartmentAccess } = useDepartment();

  const handleNavigation = (path) => {
    navigate(path);
    if (isMobile) {
      setMobileOpen(false);
    }
  };

  // Navigation items
  const navigationItems = [
    {
      text: 'Dashboard',
      icon: <DashboardIcon />,
      path: ROUTES.DASHBOARD,
      permission: null,
    },
    {
      text: 'Profile',
      icon: <ProfileIcon />,
      path: ROUTES.PROFILE,
      permission: null,
    },
  ];

  const managementItems = [
    {
      text: 'Users',
      icon: <PeopleIcon />,
      path: ROUTES.USERS,
      permission: 'user:read',
    },
    {
      text: 'Departments',
      icon: <BusinessIcon />,
      path: ROUTES.DEPARTMENTS,
      permission: 'department:read',
    },
    {
      text: 'Manage Departments',
      icon: <ManageDepartmentsIcon />,
      path: ROUTES.DEPARTMENTS_MANAGE,
      permission: 'department:read',
      roles: ['admin', 'super_admin'],
    },
    {
      text: 'Tasks',
      icon: <TaskIcon />,
      path: ROUTES.TASKS,
      permission: 'task:read',
    },
    {
      text: 'Tasks by Department',
      icon: <DepartmentTasksIcon />,
      path: ROUTES.TASKS_BY_DEPARTMENT,
      permission: 'task:read',
      roles: ['admin', 'super_admin'],
    },
    {
      text: 'Documents',
      icon: <DocumentIcon />,
      path: ROUTES.DOCUMENTS,
      permission: 'document:read',
    },
  ];

  // Department-specific dashboards
  const departmentItems = [
    {
      text: 'Captain Office',
      icon: <BusinessIcon />,
      path: '/departments/captain-office',
      permission: null,
      color: '#1976d2',
    },
    {
      text: 'Health Station',
      icon: <LocalHospital />,
      path: '/departments/health-station',
      permission: null,
      color: '#2e7d32',
    },
    {
      text: 'Treasurer Office',
      icon: <AccountBalance />,
      path: '/departments/treasurer-office',
      permission: null,
      color: '#ed6c02',
    },
    {
      text: 'Tanod Office',
      icon: <Security />,
      path: '/departments/tanod-office',
      permission: null,
      color: '#d32f2f',
    },
    {
      text: 'Youth & Sports',
      icon: <SportsSoccer />,
      path: '/departments/youth-sports-admin',
      permission: null,
      color: '#ff6b35',
    },
    {
      text: 'Secretary Office',
      icon: <BusinessIcon />,
      path: '/departments/secretary-office',
      permission: null,
      color: '#7b1fa2',
    },
    {
      text: 'DRRM Office',
      icon: <Security />,
      path: '/departments/drrm-office',
      permission: null,
      color: '#f57c00',
    },
    {
      text: 'Economic Dev',
      icon: <BusinessIcon />,
      path: '/departments/economic-development',
      permission: null,
      color: '#ff9800',
    },
    {
      text: 'Environment',
      icon: <BusinessIcon />,
      path: '/departments/environmental-management',
      permission: null,
      color: '#4caf50',
    },
    {
      text: 'IT Office',
      icon: <BusinessIcon />,
      path: '/departments/it-office',
      permission: null,
      color: '#9c27b0',
    },
    {
      text: 'Infrastructure',
      icon: <BusinessIcon />,
      path: '/departments/infrastructure-office',
      permission: null,
      color: '#795548',
    },
    {
      text: 'Lupon Office',
      icon: <BusinessIcon />,
      path: '/departments/lupon-office',
      permission: null,
      color: '#607d8b',
    },
    {
      text: 'Public Info',
      icon: <BusinessIcon />,
      path: '/departments/public-info-office',
      permission: null,
      color: '#e91e63',
    },
    {
      text: 'PWD Affairs',
      icon: <BusinessIcon />,
      path: '/departments/pwd-office',
      permission: null,
      color: '#2196f3',
    },
    {
      text: 'Records Office',
      icon: <BusinessIcon />,
      path: '/departments/records-office',
      permission: null,
      color: '#ff5722',
    },
    {
      text: 'Sangguniang',
      icon: <BusinessIcon />,
      path: '/departments/sangguniang-office',
      permission: null,
      color: '#9c27b0',
    },
    {
      text: 'Senior Affairs',
      icon: <BusinessIcon />,
      path: '/departments/senior-office',
      permission: null,
      color: '#ffc107',
    },
    {
      text: 'Social Services',
      icon: <BusinessIcon />,
      path: '/departments/social-services-office',
      permission: null,
      color: '#e91e63',
    },
  ];

  const adminItems = [
    {
      text: 'Reports',
      icon: <ReportIcon />,
      path: ROUTES.REPORTS,
      permission: 'report:read',
    },
    {
      text: 'Settings',
      icon: <SettingsIcon />,
      path: ROUTES.SETTINGS,
      permission: 'system:update',
    },
    {
      text: 'System',
      icon: <SystemIcon />,
      path: ROUTES.SYSTEM,
      permission: 'system:config',
      roles: ['super_admin'],
    },
  ];

  // Filter navigation items based on department permissions and user role
  const isAdmin = hasRole('admin') || hasRole('super_admin');
  const departmentModules = getDepartmentModules();
  const departmentPermissions = getDepartmentPermissions();

  const filteredNavigationItems = navigationItems.filter(item => {
    if (!item.permission) return true;
    if (isAdmin) return hasPermission(item.permission);

    // For department users, check if they have the required permission in their department
    return departmentPermissions.includes(item.permission);
  });

  const filteredManagementItems = managementItems.filter(item => {
    if (!isAdmin && item.roles && item.roles.some(role => hasRole(role))) return false;

    if (!item.permission) return true;
    if (isAdmin) return hasPermission(item.permission);

    // For department users, check if they have the required permission in their department
    return departmentPermissions.includes(item.permission);
  });

  const filteredAdminItems = adminItems.filter(item =>
    (!item.permission || hasPermission(item.permission)) &&
    (!item.roles || item.roles.some(role => hasRole(role)))
  );

  // Filter department items based on user access
  const filteredDepartmentItems = departmentItems.filter(item => {
    if (isAdmin) return true; // Admins can see all departments
    return hasDepartmentAccess(item.path.replace('/departments/', ''));
  });

  const drawerContent = (
    <Box sx={{ height: '100%', display: 'flex', flexDirection: 'column', background: 'linear-gradient(180deg, #ffffff 0%, #f8fafc 100%)' }}>
      {/* Header */}
      <Box sx={{ p: 3, textAlign: 'center', borderBottom: '1px solid rgba(0,0,0,0.08)' }}>
        <Typography
          variant="h6"
          component="div"
          sx={{
            fontWeight: 800,
            background: 'linear-gradient(45deg, #2196F3 30%, #21CBF3 90%)',
            WebkitBackgroundClip: 'text',
            WebkitTextFillColor: 'transparent',
            letterSpacing: '0.5px',
            mb: 1,
          }}
        >
          {!collapsed ? 'BRGY SAN PEDRO' : 'BSP'}
        </Typography>
        {!collapsed && (
          <Typography variant="caption" color="text.secondary" sx={{ fontWeight: 500 }}>
            Pateros
          </Typography>
        )}
        {/* Department indicator for non-admin users */}
        {user && !isAdmin && departmentConfig && !collapsed && (
          <Box sx={{ mt: 1 }}>
            <Chip
              label={departmentConfig.name}
              size="small"
              sx={{
                backgroundColor: departmentConfig.color,
                color: 'white',
                fontSize: '0.7rem',
                height: '20px',
                '& .MuiChip-label': { px: 1 }
              }}
            />
          </Box>
        )}
      </Box>

      <Box sx={{ flexGrow: 1, overflowY: 'auto', p: 1 }}>
        {/* Main Navigation */}
        <List sx={{ py: 1 }}>
          {filteredNavigationItems.map((item) => (
            <ListItem key={item.path} disablePadding sx={{ mb: 0.5 }}>
              <ListItemButton
                selected={location.pathname === item.path}
                onClick={() => handleNavigation(item.path)}
                sx={{
                  minHeight: 44,
                  justifyContent: collapsed ? 'center' : 'initial',
                  px: collapsed ? 2 : 2.5,
                  borderRadius: '8px',
                  mx: 0.5,
                  transition: 'all 0.2s ease-in-out',
                  '&.Mui-selected': {
                    background: 'linear-gradient(45deg, #2196F3 30%, #21CBF3 90%)',
                    color: 'white',
                    '&:hover': {
                      background: 'linear-gradient(45deg, #1976D2 30%, #00BCD4 90%)',
                    },
                    '& .MuiListItemIcon-root': {
                      color: 'white',
                    },
                  },
                  '&:hover': {
                    backgroundColor: 'rgba(33, 150, 243, 0.08)',
                    transform: 'translateX(2px)',
                  },
                }}
              >
                <ListItemIcon
                  sx={{
                    minWidth: 0,
                    mr: collapsed ? 0 : 2,
                    justifyContent: 'center',
                    color: location.pathname === item.path ? 'white' : 'primary.main',
                  }}
                >
                  {item.icon}
                </ListItemIcon>
                {!collapsed && (
                  <ListItemText
                    primary={item.text}
                    sx={{
                      '& .MuiListItemText-primary': {
                        fontSize: '0.875rem',
                        fontWeight: location.pathname === item.path ? 600 : 500,
                      },
                    }}
                  />
                )}
              </ListItemButton>
            </ListItem>
          ))}
        </List>

        {/* Management Section */}
        {filteredManagementItems.length > 0 && (
          <>
            <Divider sx={{ mx: 2, my: 2, borderColor: 'rgba(0,0,0,0.08)' }} />
            <Typography
              variant="overline"
              sx={{
                px: 2.5,
                py: 1,
                color: 'text.secondary',
                fontSize: '0.75rem',
                fontWeight: 600,
                letterSpacing: '0.5px',
                display: collapsed ? 'none' : 'block',
              }}
            >
              Management
            </Typography>
            <List sx={{ py: 0.5 }}>
              {filteredManagementItems.map((item) => (
                <ListItem key={item.path} disablePadding sx={{ mb: 0.5 }}>
                  <ListItemButton
                    selected={location.pathname.startsWith(item.path)}
                    onClick={() => handleNavigation(item.path)}
                    sx={{
                      minHeight: 44,
                      justifyContent: collapsed ? 'center' : 'initial',
                      px: collapsed ? 2 : 2.5,
                      borderRadius: '8px',
                      mx: 0.5,
                      transition: 'all 0.2s ease-in-out',
                      '&.Mui-selected': {
                        background: 'linear-gradient(45deg, #2196F3 30%, #21CBF3 90%)',
                        color: 'white',
                        '&:hover': {
                          background: 'linear-gradient(45deg, #1976D2 30%, #00BCD4 90%)',
                        },
                        '& .MuiListItemIcon-root': {
                          color: 'white',
                        },
                      },
                      '&:hover': {
                        backgroundColor: 'rgba(33, 150, 243, 0.08)',
                        transform: 'translateX(2px)',
                      },
                    }}
                  >
                    <ListItemIcon
                      sx={{
                        minWidth: 0,
                        mr: collapsed ? 0 : 2,
                        justifyContent: 'center',
                        color: location.pathname.startsWith(item.path) ? 'white' : 'primary.main',
                      }}
                    >
                      {item.icon}
                    </ListItemIcon>
                    {!collapsed && (
                      <ListItemText
                        primary={item.text}
                        sx={{
                          '& .MuiListItemText-primary': {
                            fontSize: '0.875rem',
                            fontWeight: location.pathname.startsWith(item.path) ? 600 : 500,
                          },
                        }}
                      />
                    )}
                  </ListItemButton>
                </ListItem>
              ))}
            </List>
          </>
        )}

        {/* Department Dashboards Section */}
        <Divider sx={{ mx: 2, my: 2, borderColor: 'rgba(0,0,0,0.08)' }} />
        <Typography
          variant="overline"
          sx={{
            px: 2.5,
            py: 1,
            color: 'text.secondary',
            fontSize: '0.75rem',
            fontWeight: 600,
            letterSpacing: '0.5px',
            display: collapsed ? 'none' : 'block',
          }}
        >
          Department Dashboards
        </Typography>
        <List sx={{ py: 0.5 }}>
          {filteredDepartmentItems.map((item) => (
            <ListItem key={item.path} disablePadding sx={{ mb: 0.5 }}>
              <ListItemButton
                selected={location.pathname === item.path}
                onClick={() => handleNavigation(item.path)}
                sx={{
                  minHeight: 44,
                  justifyContent: collapsed ? 'center' : 'initial',
                  px: collapsed ? 2 : 2.5,
                  borderRadius: '8px',
                  mx: 0.5,
                  transition: 'all 0.2s ease-in-out',
                  '&.Mui-selected': {
                    background: `linear-gradient(45deg, ${item.color} 30%, ${item.color} 90%)`,
                    color: 'white',
                    '&:hover': {
                      background: `linear-gradient(45deg, ${item.color} 30%, ${item.color} 90%)`,
                    },
                    '& .MuiListItemIcon-root': {
                      color: 'white',
                    },
                  },
                  '&:hover': {
                    backgroundColor: 'rgba(33, 150, 243, 0.08)',
                    transform: 'translateX(2px)',
                  },
                }}
              >
                <ListItemIcon
                  sx={{
                    minWidth: 0,
                    mr: collapsed ? 0 : 2,
                    justifyContent: 'center',
                    color: location.pathname === item.path ? 'white' : item.color,
                  }}
                >
                  {item.icon}
                </ListItemIcon>
                {!collapsed && (
                  <ListItemText
                    primary={item.text}
                    sx={{
                      '& .MuiListItemText-primary': {
                        fontSize: '0.875rem',
                        fontWeight: location.pathname === item.path ? 600 : 500,
                      },
                    }}
                  />
                )}
              </ListItemButton>
            </ListItem>
          ))}
        </List>

        {/* Administration Section */}
        {filteredAdminItems.length > 0 && (
          <>
            <Divider sx={{ mx: 2, my: 2, borderColor: 'rgba(0,0,0,0.08)' }} />
            <Typography
              variant="overline"
              sx={{
                px: 2.5,
                py: 1,
                color: 'text.secondary',
                fontSize: '0.75rem',
                fontWeight: 600,
                letterSpacing: '0.5px',
                display: collapsed ? 'none' : 'block',
              }}
            >
              Administration
            </Typography>
            <List sx={{ py: 0.5 }}>
              {filteredAdminItems.map((item) => (
                <ListItem key={item.path} disablePadding sx={{ mb: 0.5 }}>
                  <ListItemButton
                    selected={location.pathname.startsWith(item.path)}
                    onClick={() => handleNavigation(item.path)}
                    sx={{
                      minHeight: 44,
                      justifyContent: collapsed ? 'center' : 'initial',
                      px: collapsed ? 2 : 2.5,
                      borderRadius: '8px',
                      mx: 0.5,
                      transition: 'all 0.2s ease-in-out',
                      '&.Mui-selected': {
                        background: 'linear-gradient(45deg, #2196F3 30%, #21CBF3 90%)',
                        color: 'white',
                        '&:hover': {
                          background: 'linear-gradient(45deg, #1976D2 30%, #00BCD4 90%)',
                        },
                        '& .MuiListItemIcon-root': {
                          color: 'white',
                        },
                      },
                      '&:hover': {
                        backgroundColor: 'rgba(33, 150, 243, 0.08)',
                        transform: 'translateX(2px)',
                      },
                    }}
                  >
                    <ListItemIcon
                      sx={{
                        minWidth: 0,
                        mr: collapsed ? 0 : 2,
                        justifyContent: 'center',
                        color: location.pathname.startsWith(item.path) ? 'white' : 'primary.main',
                      }}
                    >
                      {item.icon}
                    </ListItemIcon>
                    {!collapsed && (
                      <ListItemText
                        primary={item.text}
                        sx={{
                          '& .MuiListItemText-primary': {
                            fontSize: '0.875rem',
                            fontWeight: location.pathname.startsWith(item.path) ? 600 : 500,
                          },
                        }}
                      />
                    )}
                  </ListItemButton>
                </ListItem>
              ))}
            </List>
          </>
        )}
      </Box>

      {/* User info at bottom */}
      {user && (
        <>
          <Divider sx={{ borderColor: 'rgba(0,0,0,0.08)' }} />
          <Box sx={{ p: 2.5 }}>
            <Box sx={{ display: 'flex', alignItems: 'center', gap: 2, mb: 1 }}>
              <Avatar
                sx={{
                  width: 36,
                  height: 36,
                  bgcolor: 'primary.main',
                  fontSize: '0.875rem',
                  fontWeight: 'medium',
                }}
              >
                {user.firstName?.[0]}{user.lastName?.[0]}
              </Avatar>
              {!collapsed && (
                <Box sx={{ flexGrow: 1, minWidth: 0 }}>
                  <Typography variant="body2" fontWeight="medium" noWrap>
                    {user.firstName} {user.lastName}
                  </Typography>
                  <Chip
                    label={user.role?.replace('_', ' ')}
                    size="small"
                    variant="outlined"
                    sx={{
                      height: '20px',
                      fontSize: '0.75rem',
                      '& .MuiChip-label': { px: 1 },
                    }}
                  />
                </Box>
              )}
            </Box>
            {!collapsed && (
              <Typography variant="caption" color="text.secondary" sx={{ fontSize: '0.75rem' }}>
                Online Management System
              </Typography>
            )}
          </Box>
        </>
      )}
    </Box>
  );

  return (
    <Drawer
      variant="permanent"
      sx={{
        width: collapsed ? 80 : drawerWidth,
        flexShrink: 0,
        '& .MuiDrawer-paper': {
          width: collapsed ? 80 : drawerWidth,
          boxSizing: 'border-box',
          borderRight: '1px solid rgba(0, 0, 0, 0.08)',
          boxShadow: '2px 0 8px rgba(0, 0, 0, 0.08)',
          transition: theme.transitions.create('width', {
            easing: theme.transitions.easing.sharp,
            duration: theme.transitions.duration.leavingScreen,
          }),
        },
      }}
    >
      {drawerContent}
    </Drawer>
  );
};

export default Sidebar;