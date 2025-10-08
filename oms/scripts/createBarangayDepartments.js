import { initializeApp } from 'firebase/app';
import { getFirestore, collection, doc, setDoc, serverTimestamp, getDocs } from 'firebase/firestore';
import { createInterface } from 'readline/promises';
import dotenv from 'dotenv';

// Load environment variables
dotenv.config();

// Firebase configuration from environment variables
const firebaseConfig = {
  apiKey: process.env.VITE_FIREBASE_API_KEY,
  authDomain: process.env.VITE_FIREBASE_AUTH_DOMAIN,
  projectId: process.env.VITE_FIREBASE_PROJECT_ID,
  storageBucket: process.env.VITE_FIREBASE_STORAGE_BUCKET,
  messagingSenderId: process.env.VITE_FIREBASE_MESSAGING_SENDER_ID,
  appId: process.env.VITE_FIREBASE_APP_ID
};

// Comprehensive list of barangay offices and departments
const BARANGAY_DEPARTMENTS = [
  // Executive Department
  {
    id: 'barangay-captain-office',
    name: 'Barangay Captain Office',
    description: 'Main executive office of the barangay',
    type: 'executive',
    status: 'active',
    positions: ['Barangay Captain', 'Executive Assistant', 'Administrative Assistant']
  },
  
  // Legislative Department
  {
    id: 'sangguniang-barangay',
    name: 'Sangguniang Barangay',
    description: 'Legislative body of the barangay',
    type: 'legislative',
    status: 'active',
    positions: ['Kagawad', 'Committee Chairperson', 'Secretary']
  },

  // Administrative Offices
  {
    id: 'barangay-secretary-office',
    name: 'Barangay Secretary Office',
    description: 'Handles administrative and clerical functions',
    type: 'administrative',
    status: 'active',
    positions: ['Barangay Secretary', 'Assistant Secretary', 'Records Officer', 'Clerk']
  },
  {
    id: 'barangay-treasurer-office',
    name: 'Barangay Treasurer Office',
    description: 'Manages barangay finances and collections',
    type: 'administrative',
    status: 'active',
    positions: ['Barangay Treasurer', 'Assistant Treasurer', 'Collection Officer', 'Bookkeeper']
  },

  // Public Safety and Order
  {
    id: 'barangay-tanod',
    name: 'Barangay Tanod',
    description: 'Peace and order maintenance',
    type: 'public_safety',
    status: 'active',
    positions: ['Chief Tanod', 'Barangay Tanod', 'Security Officer', 'Night Watchman']
  },
  {
    id: 'lupon-tagapamayapa',
    name: 'Lupon Tagapamayapa',
    description: 'Barangay justice system and mediation',
    type: 'justice',
    status: 'active',
    positions: ['Lupon Chairman', 'Lupon Member', 'Pangkat Chairman', 'Conciliator']
  },
  {
    id: 'disaster-risk-reduction',
    name: 'Disaster Risk Reduction and Management Office',
    description: 'Emergency preparedness and disaster response',
    type: 'public_safety',
    status: 'active',
    positions: ['DRRM Officer', 'Emergency Coordinator', 'Safety Officer', 'Rescue Personnel']
  },

  // Health Services
  {
    id: 'barangay-health-station',
    name: 'Barangay Health Station',
    description: 'Primary healthcare services',
    type: 'health',
    status: 'active',
    positions: ['Barangay Health Worker', 'Midwife', 'Barangay Nutrition Scholar', 'Health Aide']
  },

  // Social Services
  {
    id: 'social-services',
    name: 'Social Services Office',
    description: 'Community welfare and assistance programs',
    type: 'social',
    status: 'active',
    positions: ['Social Worker', 'Community Organizer', 'Program Coordinator', 'Case Worker']
  },
  {
    id: 'senior-citizen-affairs',
    name: 'Senior Citizen Affairs Office',
    description: 'Services for elderly residents',
    type: 'social',
    status: 'active',
    positions: ['Senior Citizen Coordinator', 'Program Officer', 'Activity Coordinator']
  },
  {
    id: 'pwd-affairs',
    name: 'Persons with Disability Affairs Office',
    description: 'Services for persons with disabilities',
    type: 'social',
    status: 'active',
    positions: ['PWD Coordinator', 'Accessibility Officer', 'Program Assistant']
  },

  // Youth and Sports
  {
    id: 'youth-development',
    name: 'Youth Development Office',
    description: 'Youth programs and activities',
    type: 'youth',
    status: 'active',
    positions: ['Youth Development Officer', 'SK Coordinator', 'Sports Coordinator', 'Program Assistant']
  },

  // Economic Development
  {
    id: 'economic-development',
    name: 'Economic Development Office',
    description: 'Business and livelihood programs',
    type: 'economic',
    status: 'active',
    positions: ['Economic Development Officer', 'Business Permit Officer', 'Livelihood Coordinator']
  },

  // Environmental Management
  {
    id: 'environmental-management',
    name: 'Environmental Management Office',
    description: 'Environmental protection and waste management',
    type: 'environmental',
    status: 'active',
    positions: ['Environmental Officer', 'Waste Management Coordinator', 'Sanitation Inspector']
  },

  // Infrastructure and Public Works
  {
    id: 'infrastructure-public-works',
    name: 'Infrastructure and Public Works Office',
    description: 'Infrastructure projects and maintenance',
    type: 'infrastructure',
    status: 'active',
    positions: ['Engineering Aide', 'Project Supervisor', 'Maintenance Worker', 'Construction Foreman']
  },

  // Information Technology
  {
    id: 'information-technology',
    name: 'Information Technology Office',
    description: 'IT services and digital governance',
    type: 'technology',
    status: 'active',
    positions: ['IT Officer', 'System Administrator', 'Web Developer', 'Technical Support']
  },

  // Records and Information
  {
    id: 'records-information',
    name: 'Records and Information Office',
    description: 'Document management and information services',
    type: 'administrative',
    status: 'active',
    positions: ['Records Officer', 'Information Officer', 'Document Controller', 'Archivist']
  },

  // Public Information
  {
    id: 'public-information',
    name: 'Public Information Office',
    description: 'Communication and public relations',
    type: 'communication',
    status: 'active',
    positions: ['Information Officer', 'Public Relations Officer', 'Communication Assistant']
  }
];

// Initialize Firebase
const app = initializeApp(firebaseConfig);
const db = getFirestore(app);

const rl = createInterface({
  input: process.stdin,
  output: process.stdout,
});

async function checkExistingDepartments() {
  console.log('Checking existing departments...');
  const departmentsRef = collection(db, 'departments');
  const snapshot = await getDocs(departmentsRef);
  
  if (snapshot.empty) {
    console.log('No existing departments found.');
    return [];
  }
  
  const existingDepts = [];
  snapshot.forEach(doc => {
    existingDepts.push({ id: doc.id, ...doc.data() });
  });
  
  console.log(`Found ${existingDepts.length} existing departments:`);
  existingDepts.forEach(dept => {
    console.log(`  - ${dept.name} (${dept.id})`);
  });
  
  return existingDepts;
}

async function createBarangayDepartments() {
  try {
    console.log('=== Barangay Departments Setup ===\n');
    
    // Check for existing departments
    const existingDepts = await checkExistingDepartments();
    
    if (existingDepts.length > 0) {
      const overwrite = await rl.question('\nExisting departments found. Do you want to proceed? This will add new departments but keep existing ones. (y/N): ');
      if (overwrite.toLowerCase() !== 'y' && overwrite.toLowerCase() !== 'yes') {
        console.log('Operation cancelled.');
        process.exit(0);
      }
    }

    console.log('\nCreating barangay departments...\n');

    let created = 0;
    let skipped = 0;

    for (const department of BARANGAY_DEPARTMENTS) {
      try {
        // Check if department already exists
        const existingDept = existingDepts.find(d => d.id === department.id);
        
        if (existingDept) {
          console.log(`⏭️  Skipping ${department.name} (already exists)`);
          skipped++;
          continue;
        }

        const departmentDoc = {
          name: department.name,
          description: department.description,
          type: department.type,
          status: department.status,
          positions: department.positions,
          manager: null,
          employees: [],
          createdAt: serverTimestamp(),
          updatedAt: serverTimestamp(),
          metadata: {
            createdBy: 'system',
            createdMethod: 'barangay-setup-script',
            createdAt: new Date().toISOString()
          }
        };

        await setDoc(doc(db, 'departments', department.id), departmentDoc);
        console.log(`✅ Created: ${department.name}`);
        created++;

      } catch (error) {
        console.error(`❌ Failed to create ${department.name}:`, error.message);
      }
    }

    console.log('\n=== SUMMARY ===');
    console.log(`📊 Total departments in list: ${BARANGAY_DEPARTMENTS.length}`);
    console.log(`✅ Successfully created: ${created}`);
    console.log(`⏭️  Skipped (already exist): ${skipped}`);
    console.log(`❌ Failed: ${BARANGAY_DEPARTMENTS.length - created - skipped}`);

    if (created > 0) {
      console.log('\n🎉 Barangay departments have been set up successfully!');
      console.log('\nThe following types of offices are now available:');
      const types = [...new Set(BARANGAY_DEPARTMENTS.map(d => d.type))];
      types.forEach(type => {
        console.log(`  - ${type.replace('_', ' ').toUpperCase()}`);
      });
    }

  } catch (error) {
    console.error('\n❌ Error during setup:', error);
  } finally {
    rl.close();
    process.exit(0);
  }
}

// Handle process termination
process.on('SIGINT', () => {
  console.log('\n\n⚠️  Process interrupted by user');
  rl.close();
  process.exit(1);
});

// Run the script
createBarangayDepartments().catch(console.error);