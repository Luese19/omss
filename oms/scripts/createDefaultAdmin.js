/**
 * Quick Admin Account Creator
 * This script creates a default admin account for testing/initial setup
 * 
 * Default credentials:
 * Email: admin@dilg-sanjuan.gov.ph
 * Password: Admin@123
 */

import { initializeApp } from 'firebase/app';
import { getAuth, createUserWithEmailAndPassword } from 'firebase/auth';
import { getFirestore, doc, setDoc, serverTimestamp } from 'firebase/firestore';
import dotenv from 'dotenv';

// Load environment variables
dotenv.config();

// Firebase configuration
const firebaseConfig = {
  apiKey: process.env.VITE_FIREBASE_API_KEY,
  authDomain: process.env.VITE_FIREBASE_AUTH_DOMAIN,
  projectId: process.env.VITE_FIREBASE_PROJECT_ID,
  storageBucket: process.env.VITE_FIREBASE_STORAGE_BUCKET,
  messagingSenderId: process.env.VITE_FIREBASE_MESSAGING_SENDER_ID,
  appId: process.env.VITE_FIREBASE_APP_ID
};

// Default admin credentials (you can change these)
const DEFAULT_ADMIN = {
  email: 'admin@dilg-sanjuan.gov.ph',
  password: 'Admin@123',
  firstName: 'System',
  lastName: 'Administrator',
  position: 'System Administrator',
  department: 'IT Department',
  phoneNumber: '+63 XXX XXX XXXX'
};

async function createDefaultAdmin() {
  try {
    console.log('=== DILG San Juan OMS - Quick Admin Setup ===\n');
    
    // Initialize Firebase
    const app = initializeApp(firebaseConfig);
    const auth = getAuth(app);
    const db = getFirestore(app);

    console.log('Creating admin account with default credentials...');
    console.log(`Email: ${DEFAULT_ADMIN.email}`);
    console.log(`Password: ${DEFAULT_ADMIN.password}\n`);

    // Create user in Firebase Authentication
    const userCredential = await createUserWithEmailAndPassword(
      auth,
      DEFAULT_ADMIN.email,
      DEFAULT_ADMIN.password
    );
    const user = userCredential.user;

    console.log('✓ Authentication account created');
    console.log(`  UID: ${user.uid}`);

    // Create admin profile in Firestore
    const adminProfile = {
      uid: user.uid,
      email: DEFAULT_ADMIN.email,
      firstName: DEFAULT_ADMIN.firstName,
      lastName: DEFAULT_ADMIN.lastName,
      displayName: `${DEFAULT_ADMIN.firstName} ${DEFAULT_ADMIN.lastName}`,
      role: 'admin',
      position: DEFAULT_ADMIN.position,
      department: DEFAULT_ADMIN.department,
      phoneNumber: DEFAULT_ADMIN.phoneNumber,
      status: 'active',
      emailVerified: false,
      createdAt: serverTimestamp(),
      updatedAt: serverTimestamp(),
      lastLogin: null,
      profileImage: '',
      permissions: [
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
      ],
      metadata: {
        createdBy: 'system',
        createdMethod: 'quick-setup-script',
        createdAt: new Date().toISOString()
      }
    };

    await setDoc(doc(db, 'users', user.uid), adminProfile);

    console.log('✓ Admin profile created in Firestore');
    
    console.log('\n=== SUCCESS ===');
    console.log('Admin account has been created successfully!\n');
    console.log('Login Credentials:');
    console.log(`  Email: ${DEFAULT_ADMIN.email}`);
    console.log(`  Password: ${DEFAULT_ADMIN.password}`);
    console.log(`  Role: admin`);
    console.log('\n⚠️  IMPORTANT: Change the password after first login!\n');

    process.exit(0);

  } catch (error) {
    console.error('\n❌ Error creating admin account:', error.message);
    console.error('Error code:', error.code);
    
    if (error.code === 'auth/email-already-in-use') {
      console.error('\n💡 Solution: The admin account already exists.');
      console.error('   You can login with: admin@dilg-sanjuan.gov.ph');
    } else if (error.code === 'auth/weak-password') {
      console.error('\n💡 Solution: Update the password to be at least 6 characters.');
    } else if (error.code === 'auth/invalid-email') {
      console.error('\n💡 Solution: Check the email format in the script.');
    } else if (error.message.includes('VITE_FIREBASE')) {
      console.error('\n💡 Solution: Make sure your .env file exists with Firebase credentials.');
      console.error('   Check FIREBASE_CONNECTION_GUIDE.md for setup instructions.');
    }

    process.exit(1);
  }
}

// Run the script
createDefaultAdmin();
