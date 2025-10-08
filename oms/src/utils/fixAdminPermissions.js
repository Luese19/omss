// Utility to fix admin permissions in localStorage
// This is a temporary fix to update the admin permissions format

const fixAdminPermissions = () => {
  try {
    const storedUser = localStorage.getItem('oms_user');
    if (!storedUser) {
      console.log('No user found in localStorage');
      return;
    }

    const user = JSON.parse(storedUser);
    console.log('Current user:', user.email, 'Role:', user.role);
    console.log('Current permissions:', user.permissions);

    // Check if user is admin and needs permission fix
    if ((user.role === 'admin' || user.role === 'super_admin') && user.email === 'admin@dilg.gov.ph') {
      
      // Define correct admin permissions
      const correctAdminPermissions = [
        // User management
        'user:create', 'user:read', 'user:update', 'user:delete',
        
        // Task management  
        'task:create', 'task:read', 'task:update', 'task:delete', 'task:assign', 'task:approve',
        
        // Document management
        'document:create', 'document:read', 'document:update', 'document:delete', 'document:approve',
        
        // Department management
        'department:create', 'department:read', 'department:update', 'department:delete', 'department:assign',
        
        // System management
        'system:read', 'system:update', 'system:config',
        
        // Reports
        'report:read', 'report:create', 'report:export'
      ];

      // Update user permissions
      const updatedUser = {
        ...user,
        permissions: correctAdminPermissions
      };

      // Save back to localStorage
      localStorage.setItem('oms_user', JSON.stringify(updatedUser));
      
      console.log('✅ Admin permissions fixed!');
      console.log('New permissions:', correctAdminPermissions);
      console.log('🔄 Please refresh the page to see changes.');
      
      return true;
    } else {
      console.log('User is not admin or doesn\'t need fixing');
      return false;
    }
  } catch (error) {
    console.error('Error fixing permissions:', error);
    return false;
  }
};

// Export for use in browser console
window.fixAdminPermissions = fixAdminPermissions;

export default fixAdminPermissions;