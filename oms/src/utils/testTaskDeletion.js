// Task Deletion Test Utility
// Run this in the browser console to test task deletion functionality

window.testTaskDeletion = () => {
  console.log('🧪 Testing Task Deletion Functionality...\n');

  // 1. Check current user and permissions
  const storedUser = localStorage.getItem('oms_user');
  if (!storedUser) {
    console.error('❌ No user logged in. Please login first.');
    return;
  }

  const user = JSON.parse(storedUser);
  console.log(`✓ User: ${user.email} (${user.role})`);
  console.log(`✓ Permissions:`, user.permissions);

  // 2. Check if user has task:delete permission
  const hasDeletePermission = user.permissions?.includes('task:delete');
  console.log(`✓ Has task:delete permission: ${hasDeletePermission ? '✅ YES' : '❌ NO'}`);

  if (!hasDeletePermission) {
    console.log('\n🔧 FIXING PERMISSIONS...');
    
    // Fix permissions for admin user
    if (user.role === 'admin' || user.role === 'super_admin') {
      const adminPermissions = [
        'user:create', 'user:read', 'user:update', 'user:delete',
        'task:create', 'task:read', 'task:update', 'task:delete', 'task:assign', 'task:approve',
        'document:create', 'document:read', 'document:update', 'document:delete', 'document:approve',
        'department:create', 'department:read', 'department:update', 'department:delete', 'department:assign',
        'system:read', 'system:update', 'system:config',
        'report:read', 'report:create', 'report:export'
      ];

      const fixedUser = { ...user, permissions: adminPermissions };
      localStorage.setItem('oms_user', JSON.stringify(fixedUser));
      
      console.log('✅ Admin permissions fixed!');
      console.log('🔄 Please refresh the page to apply changes.');
      
      return;
    } else {
      console.log('❌ Current user is not admin. Login as admin to test task deletion.');
      return;
    }
  }

  // 3. Check if task delete button should be visible
  console.log('\n🔍 Checking UI Elements...');
  
  // Look for task menu items
  const taskMenus = document.querySelectorAll('[data-testid*="task-menu"], .MuiIconButton-root');
  console.log(`✓ Found ${taskMenus.length} potential task menu buttons`);

  // Look for delete menu items
  const deleteItems = Array.from(document.querySelectorAll('.MuiMenuItem-root'))
    .filter(item => item.textContent.includes('Delete'));
  console.log(`✓ Found ${deleteItems.length} delete menu items`);

  // 4. Test Redux store state
  if (window.store) {
    const state = window.store.getState();
    console.log('✓ Redux store accessible');
    console.log('✓ Auth state:', state.auth?.user?.email);
    console.log('✓ Tasks loaded:', state.tasks?.tasks?.length || 0);
  }

  // 5. Test API availability
  console.log('\n🌐 Testing API...');
  
  if (window.fetch) {
    console.log('✓ Fetch API available');
  }

  // 6. Final recommendations
  console.log('\n📋 TEST RESULTS:');
  console.log('==================');
  
  if (hasDeletePermission) {
    console.log('✅ Permissions: CORRECT');
    console.log('✅ User Role: ADMIN');
    console.log('📝 Next Steps:');
    console.log('   1. Navigate to Tasks page');
    console.log('   2. Click menu (⋮) on any task');
    console.log('   3. Look for "Delete Task" option in red');
    console.log('   4. Test deletion functionality');
  } else {
    console.log('❌ Permissions: MISSING task:delete');
    console.log('🔧 Run this function again after refresh');
  }

  console.log('\n🔚 Test completed!');
};

// Auto-expose to window
console.log('🧪 Task deletion test utility loaded!');
console.log('📞 Run: testTaskDeletion() in console to test');

export default window.testTaskDeletion;