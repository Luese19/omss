import { initializeApp } from 'firebase/app';
import { getAuth, signInWithEmailAndPassword } from 'firebase/auth';
import { getFirestore, doc, updateDoc, getDoc } from 'firebase/firestore';
import dotenv from 'dotenv';

// Load environment variables
dotenv.config();

// Firebase config from environment
const firebaseConfig = {
  apiKey: process.env.FIREBASE_API_KEY,
  authDomain: process.env.FIREBASE_AUTH_DOMAIN,
  projectId: process.env.FIREBASE_PROJECT_ID,
  storageBucket: process.env.FIREBASE_STORAGE_BUCKET,
  messagingSenderId: process.env.FIREBASE_MESSAGING_SENDER_ID,
  appId: process.env.FIREBASE_APP_ID
};

// Initialize Firebase
const app = initializeApp(firebaseConfig);
const auth = getAuth(app);
const db = getFirestore(app);

const ADMIN_EMAIL = 'admin@dilg-sanjuan.gov.ph';

const ADMIN_PERMISSIONS = [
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

async function updateAdminPermissions() {
  try {
    console.log('=== Updating Admin Permissions ===\n');

    // Sign in as admin to get access
    const userCredential = await signInWithEmailAndPassword(auth, ADMIN_EMAIL, 'Admin@123');
    const user = userCredential.user;
    
    console.log('✓ Authenticated as admin:', user.uid);

    // Get current user document
    const userRef = doc(db, 'users', user.uid);
    const userDoc = await getDoc(userRef);
    
    if (!userDoc.exists()) {
      throw new Error('Admin user document not found in Firestore');
    }

    console.log('✓ Found admin user document');
    
    // Update permissions to new format
    await updateDoc(userRef, {
      permissions: ADMIN_PERMISSIONS,
      updatedAt: new Date()
    });

    console.log('✓ Admin permissions updated successfully!');
    console.log('\nNew permissions:');
    ADMIN_PERMISSIONS.forEach(permission => {
      console.log(`  - ${permission}`);
    });

    console.log('\n🎉 Admin can now delete tasks!');
    console.log('Please refresh the browser or log out and log back in to see the changes.');

  } catch (error) {
    console.error('❌ Error updating admin permissions:', error.message);
    
    if (error.code === 'auth/user-not-found') {
      console.log('\n💡 Admin user not found. Please run createDefaultAdmin.js first.');
    } else if (error.code === 'auth/wrong-password') {
      console.log('\n💡 Wrong password. Using default password: Admin@123');
    } else if (error.code === 'auth/invalid-credential') {
      console.log('\n💡 Invalid credentials. Please check the admin email and password.');
    }
  }
}

updateAdminPermissions();