/**
 * Script to create an admin account in Firebase
 * Usage: node scripts/createAdminAccount.js
 */

import { initializeApp } from 'firebase/app';
import { getAuth, createUserWithEmailAndPassword } from 'firebase/auth';
import { getFirestore, doc, setDoc, serverTimestamp } from 'firebase/firestore';
import * as readline from 'readline';

// Firebase configuration - using direct values from .env
const firebaseConfig = {
  apiKey: "AIzaSyBvisur4vjBn2uVDR3H9F6LsGA_dQZd_TA",
  authDomain: "oms-for-brgy.firebaseapp.com",
  projectId: "oms-for-brgy",
  storageBucket: "oms-for-brgy.firebasestorage.app",
  messagingSenderId: "392149362095",
  appId: "1:392149362095:web:d9ae255afdfe1e634b3b5a"
};

// Initialize Firebase
const app = initializeApp(firebaseConfig);
const auth = getAuth(app);
const db = getFirestore(app);

// Create readline interface
const rl = readline.createInterface({
  input: process.stdin,
  output: process.stdout
});

// Helper function to prompt user input
const question = (query) => {
  return new Promise((resolve) => {
    rl.question(query, resolve);
  });
};

// Main function to create staff account
async function createStaffAccount() {
  try {
    console.log('=== Create Staff Account for DILG San Juan OMS ===\n');

    // Staff account details
    const email = 'staff@dilg.gov.ph';
    const password = 'staff123';
    const firstName = 'Staff';
    const lastName = 'User';
    const position = 'Operations Staff';
    const department = 'Operations';
    const phoneNumber = '';

    console.log('Using predefined staff account details:');
    console.log(`Email: ${email}`);
    console.log(`Password: ${password}`);
    console.log(`Name: ${firstName} ${lastName}`);
    console.log(`Position: ${position}`);
    console.log(`Department: ${department}\n`);

    console.log('\nCreating admin account...');

    // Create user in Firebase Authentication
    const userCredential = await createUserWithEmailAndPassword(auth, email, password);
    const user = userCredential.user;

    console.log('✓ User created in Authentication');

    // Create admin profile in Firestore
    const adminProfile = {
      uid: user.uid,
      email: email,
      firstName: firstName,
      lastName: lastName,
      displayName: `${firstName} ${lastName}`,
      role: 'employee', // Set as staff/employee
      position: position,
      department: department,
      phoneNumber: phoneNumber || '',
      status: 'active',
      emailVerified: false,
      createdAt: serverTimestamp(),
      updatedAt: serverTimestamp(),
      lastLogin: null,
      profileImage: '',
      permissions: [
        // Task management (staff permissions)
        'task:read', 'task:update',

        // Document management (staff permissions)
        'document:read', 'document:create',

        // Reports (staff permissions)
        'report:read'
      ],
      metadata: {
        createdBy: 'system',
        createdMethod: 'script'
      }
    };

    await setDoc(doc(db, 'users', user.uid), adminProfile);

    console.log('✓ Staff profile created in Firestore');
    console.log('\n=== Staff Account Created Successfully ===');
    console.log(`Email: ${email}`);
    console.log(`Name: ${firstName} ${lastName}`);
    console.log(`Role: employee`);
    console.log(`UID: ${user.uid}`);
    console.log('\nThe staff member can now login with the provided credentials.');
    console.log('Note: Email verification is recommended for security.');

  } catch (error) {
    console.error('\n❌ Error creating admin account:', error.message);
    
    if (error.code === 'auth/email-already-in-use') {
      console.error('This email is already registered. Please use a different email.');
    } else if (error.code === 'auth/weak-password') {
      console.error('Password is too weak. Please use at least 6 characters.');
    } else if (error.code === 'auth/invalid-email') {
      console.error('Invalid email format. Please check and try again.');
    }
  } finally {
    rl.close();
    process.exit(0);
  }
}

// Run the script
createStaffAccount();
