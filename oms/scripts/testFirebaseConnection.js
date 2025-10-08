/**
 * Firebase Connection Test Utility
 * This script helps diagnose Firebase connection issues
 */

import { initializeApp } from 'firebase/app';
import { getAuth } from 'firebase/auth';
import { getFirestore, collection, getDocs } from 'firebase/firestore';
import dotenv from 'dotenv';

// Load environment variables
dotenv.config();

console.log('=== Firebase Connection Test ===\n');

// Check environment variables
console.log('1. Checking Environment Variables...');
const requiredEnvVars = [
  'VITE_FIREBASE_API_KEY',
  'VITE_FIREBASE_AUTH_DOMAIN',
  'VITE_FIREBASE_PROJECT_ID',
  'VITE_FIREBASE_STORAGE_BUCKET',
  'VITE_FIREBASE_MESSAGING_SENDER_ID',
  'VITE_FIREBASE_APP_ID'
];

let allEnvVarsPresent = true;
requiredEnvVars.forEach(varName => {
  const value = process.env[varName];
  if (!value) {
    console.error(`   ❌ ${varName} is missing`);
    allEnvVarsPresent = false;
  } else {
    // Mask sensitive data
    const maskedValue = varName === 'VITE_FIREBASE_API_KEY' 
      ? value.substring(0, 10) + '...' 
      : value;
    console.log(`   ✅ ${varName}: ${maskedValue}`);
  }
});

if (!allEnvVarsPresent) {
  console.error('\n❌ Some environment variables are missing!');
  console.error('Please create a .env file with all required Firebase credentials.\n');
  process.exit(1);
}

console.log('\n2. Initializing Firebase...');

const firebaseConfig = {
  apiKey: process.env.VITE_FIREBASE_API_KEY,
  authDomain: process.env.VITE_FIREBASE_AUTH_DOMAIN,
  projectId: process.env.VITE_FIREBASE_PROJECT_ID,
  storageBucket: process.env.VITE_FIREBASE_STORAGE_BUCKET,
  messagingSenderId: process.env.VITE_FIREBASE_MESSAGING_SENDER_ID,
  appId: process.env.VITE_FIREBASE_APP_ID
};

try {
  const app = initializeApp(firebaseConfig);
  console.log('   ✅ Firebase app initialized successfully');
  console.log(`   Project ID: ${firebaseConfig.projectId}`);

  // Test Auth
  console.log('\n3. Testing Firebase Authentication...');
  getAuth(app);
  console.log('   ✅ Firebase Auth initialized');
  console.log(`   Auth Domain: ${firebaseConfig.authDomain}`);

  // Test Firestore
  console.log('\n4. Testing Firestore Database...');
  const db = getFirestore(app);
  console.log('   ✅ Firestore initialized');

  // Try to read from a collection (this tests permissions)
  console.log('\n5. Testing Firestore Permissions...');
  try {
    const usersRef = collection(db, 'users');
    const snapshot = await getDocs(usersRef);
    console.log(`   ✅ Successfully connected to Firestore`);
    console.log(`   Users collection: ${snapshot.size} documents found`);
  } catch (error) {
    console.error('   ⚠️  Firestore read test failed:', error.code);
    if (error.code === 'permission-denied') {
      console.log('   💡 This might be due to security rules. Check Firebase Console → Firestore → Rules');
    }
  }

  console.log('\n=== Connection Test Summary ===');
  console.log('✅ Firebase configuration is valid');
  console.log('✅ All services are initialized');
  console.log('\n📋 Next Steps:');
  console.log('1. Create an admin account: npm run create-admin');
  console.log('2. Start the dev server: npm run dev');
  console.log('3. Try logging in with the admin credentials');
  console.log('\n💡 Common Issues:');
  console.log('- If login fails with 400 error, the user might not exist yet');
  console.log('- Run "npm run create-admin" to create your first admin account');
  console.log('- Check Firebase Console → Authentication to verify users');
  console.log('- Check Firebase Console → Firestore to verify database');

} catch (error) {
  console.error('\n❌ Firebase initialization failed!');
  console.error('Error:', error.message);
  console.error('\n💡 Possible Solutions:');
  console.error('1. Verify your Firebase project exists in Firebase Console');
  console.error('2. Check that all credentials in .env are correct');
  console.error('3. Ensure the API key is valid and not restricted');
  console.error('4. Check that Firebase services are enabled in your project');
  process.exit(1);
}

process.exit(0);
