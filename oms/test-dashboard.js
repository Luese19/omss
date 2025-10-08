// Simple test to verify dashboard API methods work without index errors
import { firebaseDashboardAPI } from './src/services/firebaseAPI.js';

async function testDashboardAPIs() {
  console.log('Testing Dashboard APIs...');
  
  try {
    // Test dashboard stats
    console.log('Testing getDashboardStats...');
    const stats = await firebaseDashboardAPI.getDashboardStats();
    console.log('✅ Dashboard stats:', stats.data);
  } catch (error) {
    console.log('❌ Dashboard stats error:', error.message);
  }

  try {
    // Test recent activities
    console.log('Testing getRecentActivities...');
    const activities = await firebaseDashboardAPI.getRecentActivities();
    console.log('✅ Recent activities:', activities.data.length, 'items');
  } catch (error) {
    console.log('❌ Recent activities error:', error.message);
  }

  try {
    // Test upcoming tasks
    console.log('Testing getUpcomingTasks...');
    const tasks = await firebaseDashboardAPI.getUpcomingTasks();
    console.log('✅ Upcoming tasks:', tasks.data.length, 'items');
  } catch (error) {
    console.log('❌ Upcoming tasks error:', error.message);
  }

  try {
    // Test pending documents
    console.log('Testing getPendingDocuments...');
    const documents = await firebaseDashboardAPI.getPendingDocuments();
    console.log('✅ Pending documents:', documents.data.length, 'items');
  } catch (error) {
    console.log('❌ Pending documents error:', error.message);
  }
}

// Run the test
testDashboardAPIs();