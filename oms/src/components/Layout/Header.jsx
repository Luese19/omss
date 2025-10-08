import React, { useState } from 'react';
import {
  AppBar,
  Toolbar,
  Typography,
  IconButton,
  Avatar,
  Menu,
  MenuItem,
  ListItemIcon,
  ListItemText,
  Badge,
  Box,
  Chip,
  useTheme,
  useMediaQuery,
} from '@mui/material';
import {
  Notifications as NotificationsIcon,
  AccountCircle as AccountIcon,
  Logout as LogoutIcon,
  Settings as SettingsIcon,
  Person as PersonIcon,
  Brightness6 as ThemeIcon,
  Language as LanguageIcon,
} from '@mui/icons-material';

// Hooks and context
import { useAuth } from '../../context/AuthContext';

// Utils
import { format } from 'date-fns';

const Header = () => {
  const theme = useTheme();
  const isMobile = useMediaQuery(theme.breakpoints.down('md'));
  const { user, logout, hasPermission } = useAuth();

  const [anchorEl, setAnchorEl] = useState(null);
  const [notificationsAnchorEl, setNotificationsAnchorEl] = useState(null);
  const [notifications] = useState([
    { id: 1, message: 'New task assigned', time: new Date(), unread: true },
    { id: 2, message: 'Document approved', time: new Date(), unread: true },
    { id: 3, message: 'System maintenance scheduled', time: new Date(), unread: false },
  ]);

  const handleProfileMenuOpen = (event) => {
    setAnchorEl(event.currentTarget);
  };

  const handleProfileMenuClose = () => {
    setAnchorEl(null);
  };

  const handleNotificationsMenuOpen = (event) => {
    setNotificationsAnchorEl(event.currentTarget);
  };

  const handleNotificationsMenuClose = () => {
    setNotificationsAnchorEl(null);
  };

  const handleLogout = () => {
    handleProfileMenuClose();
    logout();
  };

  const handleProfile = () => {
    handleProfileMenuClose();
    // Navigate to profile page
  };

  const handleSettings = () => {
    handleProfileMenuClose();
    // Navigate to settings page
  };

  const unreadCount = notifications.filter(n => n.unread).length;

  return (
    <AppBar
      position="fixed"
      sx={{
        width: { md: `calc(100% - ${theme.components?.MuiDrawer?.styleOverrides?.paper?.width || '280px'})` },
        ml: { md: `${theme.components?.MuiDrawer?.styleOverrides?.paper?.width || '280px'}` },
        zIndex: theme.zIndex.drawer + 1,
      }}
    >
      <Toolbar>
        {/* Spacer for mobile menu button */}
        <Box sx={{ width: isMobile ? 48 : 0 }} />

        {/* Page title - could be dynamic based on current route */}
        <Typography variant="h6" noWrap component="div" sx={{ flexGrow: 1 }}>
          Welcome back, {user?.firstName || 'User'}!
        </Typography>

        {/* Current time and date */}
        <Box sx={{ display: { xs: 'none', sm: 'block' }, mr: 2 }}>
          <Typography variant="body2" color="inherit">
            {format(new Date(), 'MMM dd, yyyy HH:mm')}
          </Typography>
        </Box>

        {/* User role badge */}
        {user?.role && (
          <Chip
            label={user.role}
            size="small"
            color="secondary"
            sx={{ mr: 2, display: { xs: 'none', sm: 'flex' } }}
          />
        )}

        {/* Notifications */}
        {hasPermission('notification:read') && (
          <IconButton
            color="inherit"
            onClick={handleNotificationsMenuOpen}
            sx={{ mr: 1 }}
          >
            <Badge badgeContent={unreadCount} color="error">
              <NotificationsIcon />
            </Badge>
          </IconButton>
        )}

        {/* Profile menu */}
        <IconButton
          color="inherit"
          onClick={handleProfileMenuOpen}
          sx={{ ml: 1 }}
        >
          <Avatar
            sx={{ width: 32, height: 32, bgcolor: 'primary.main' }}
            src={user?.avatar}
          >
            {user?.firstName?.[0]}{user?.lastName?.[0]}
          </Avatar>
        </IconButton>
      </Toolbar>

      {/* Profile Menu */}
      <Menu
        anchorEl={anchorEl}
        open={Boolean(anchorEl)}
        onClose={handleProfileMenuClose}
        onClick={handleProfileMenuClose}
        transformOrigin={{ horizontal: 'right', vertical: 'top' }}
        anchorOrigin={{ horizontal: 'right', vertical: 'bottom' }}
      >
        <MenuItem onClick={handleProfile}>
          <ListItemIcon>
            <PersonIcon fontSize="small" />
          </ListItemIcon>
          <ListItemText>Profile</ListItemText>
        </MenuItem>

        <MenuItem onClick={handleSettings}>
          <ListItemIcon>
            <SettingsIcon fontSize="small" />
          </ListItemIcon>
          <ListItemText>Settings</ListItemText>
        </MenuItem>

        <MenuItem onClick={handleLogout}>
          <ListItemIcon>
            <LogoutIcon fontSize="small" />
          </ListItemIcon>
          <ListItemText>Logout</ListItemText>
        </MenuItem>
      </Menu>

      {/* Notifications Menu */}
      <Menu
        anchorEl={notificationsAnchorEl}
        open={Boolean(notificationsAnchorEl)}
        onClose={handleNotificationsMenuClose}
        transformOrigin={{ horizontal: 'right', vertical: 'top' }}
        anchorOrigin={{ horizontal: 'right', vertical: 'bottom' }}
        PaperProps={{
          sx: { width: 320, maxHeight: 400 },
        }}
      >
        {notifications.length === 0 ? (
          <MenuItem disabled>
            <ListItemText primary="No notifications" />
          </MenuItem>
        ) : (
          notifications.map((notification) => (
            <MenuItem key={notification.id} sx={{ whiteSpace: 'normal' }}>
              <ListItemText
                primary={notification.message}
                secondary={format(notification.time, 'MMM dd, HH:mm')}
                primaryTypographyProps={{
                  variant: 'body2',
                  color: notification.unread ? 'text.primary' : 'text.secondary',
                }}
                secondaryTypographyProps={{
                  variant: 'caption',
                }}
              />
              {notification.unread && (
                <Box
                  sx={{
                    width: 8,
                    height: 8,
                    borderRadius: '50%',
                    bgcolor: 'primary.main',
                    ml: 1,
                  }}
                />
              )}
            </MenuItem>
          ))
        )}
      </Menu>
    </AppBar>
  );
};

export default Header;