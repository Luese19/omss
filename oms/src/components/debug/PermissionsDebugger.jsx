// Debug component to check user permissions
import React from 'react';
import { useAuth } from '../context/AuthContext';
import { Box, Typography, Paper, Chip } from '@mui/material';

const PermissionsDebugger = () => {
  const { user, permissions, role, hasPermission } = useAuth();

  return (
    <Paper sx={{ p: 3, m: 2, backgroundColor: '#f5f5f5' }}>
      <Typography variant="h6" gutterBottom>
        🔍 User Permissions Debug Info
      </Typography>
      
      <Box sx={{ mb: 2 }}>
        <Typography variant="subtitle2">
          <strong>User:</strong> {user?.email} ({role})
        </Typography>
      </Box>

      <Box sx={{ mb: 2 }}>
        <Typography variant="subtitle2" gutterBottom>
          <strong>All Permissions:</strong>
        </Typography>
        <Box sx={{ display: 'flex', flexWrap: 'wrap', gap: 1 }}>
          {permissions && permissions.length > 0 ? (
            permissions.map((permission, index) => (
              <Chip 
                key={index} 
                label={permission} 
                size="small" 
                color={permission.includes('task:delete') ? 'error' : 'default'}
                variant={permission.includes('task:delete') ? 'filled' : 'outlined'}
              />
            ))
          ) : (
            <Typography color="error">No permissions found!</Typography>
          )}
        </Box>
      </Box>

      <Box sx={{ mb: 2 }}>
        <Typography variant="subtitle2">
          <strong>Task Delete Permission Check:</strong>{' '}
          <Chip 
            label={hasPermission('task:delete') ? '✅ HAS Permission' : '❌ NO Permission'} 
            color={hasPermission('task:delete') ? 'success' : 'error'}
          />
        </Typography>
      </Box>

      <Box>
        <Typography variant="subtitle2">
          <strong>Raw Permissions Data:</strong>
        </Typography>
        <pre style={{ fontSize: '12px', backgroundColor: '#fff', padding: '8px', borderRadius: '4px' }}>
          {JSON.stringify({ permissions, role, user: user?.email }, null, 2)}
        </pre>
      </Box>
    </Paper>
  );
};

export default PermissionsDebugger;