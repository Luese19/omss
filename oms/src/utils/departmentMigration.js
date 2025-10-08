/**
 * Department Migration Utilities
 * Helps migrate existing data to department-isolated structure
 */

import { collections, dbUtils, serverTimestamp } from '../services/firebase';
import { addDepartmentIsolation, getCurrentDepartmentId, isAdminUser } from './departmentIsolation';

/**
 * Migration configuration for each collection
 */
const MIGRATION_CONFIG = {
  [collections.TASKS]: {
    departmentFields: ['departmentId', 'department'],
    userFields: ['assignedTo', 'createdBy'],
    requiredFields: ['title', 'status'],
    defaultDepartmentField: 'departmentId'
  },
  [collections.DOCUMENTS]: {
    departmentFields: ['departmentId', 'department'],
    userFields: ['uploadedBy', 'createdBy'],
    requiredFields: ['fileName', 'status'],
    defaultDepartmentField: 'departmentId'
  },
  [collections.COMMENTS]: {
    departmentFields: ['departmentId'],
    userFields: ['userId'],
    requiredFields: ['content'],
    defaultDepartmentField: 'departmentId'
  },
  [collections.ACTIVITIES]: {
    departmentFields: ['departmentId'],
    userFields: ['userId'],
    requiredFields: ['type'],
    defaultDepartmentField: 'departmentId'
  },
  [collections.SERVICE_REQUESTS]: {
    departmentFields: ['departmentId'],
    userFields: ['requesterId', 'assignedTo'],
    requiredFields: ['requestNumber', 'title'],
    defaultDepartmentField: 'departmentId'
  },
  [collections.INCIDENTS]: {
    departmentFields: ['departmentId'],
    userFields: ['reporterId', 'assignedTo'],
    requiredFields: ['incidentNumber', 'title'],
    defaultDepartmentField: 'departmentId'
  },
  [collections.HEALTH_RECORDS]: {
    departmentFields: ['departmentId'],
    userFields: ['patientId', 'providerId'],
    requiredFields: ['recordType'],
    defaultDepartmentField: 'departmentId'
  },
  [collections.FINANCIAL_RECORDS]: {
    departmentFields: ['departmentId'],
    userFields: ['approvedBy'],
    requiredFields: ['transactionNumber', 'amount'],
    defaultDepartmentField: 'departmentId'
  }
};

/**
 * Migrate a single document to department-isolated structure
 * @param {string} collectionName - Name of the collection
 * @param {Object} document - Document data to migrate
 * @param {Object} options - Migration options
 * @returns {Object} Migrated document
 */
export const migrateDocument = async (collectionName, document, options = {}) => {
  const config = MIGRATION_CONFIG[collectionName];
  if (!config) {
    throw new Error(`No migration config found for collection: ${collectionName}`);
  }

  const {
    autoAssignDepartment = true,
    preserveOriginalData = true,
    currentUser = null,
    targetDepartmentId = null
  } = options;

  // Create migrated document
  const migratedDocument = { ...document };

  // Add department isolation if not present
  if (autoAssignDepartment && !migratedDocument.departmentId) {
    let departmentId = targetDepartmentId;

    // Try to infer department from existing fields
    if (!departmentId) {
      for (const field of config.departmentFields) {
        if (migratedDocument[field]) {
          departmentId = migratedDocument[field];
          break;
        }
      }
    }

    // If still no department, use current user's department (for admin operations)
    if (!departmentId && currentUser) {
      departmentId = currentUser.departmentId;
    }

    // Apply department isolation
    if (departmentId) {
      const isolatedData = addDepartmentIsolation(
        { departmentId },
        { currentUser, requireDepartmentId: false }
      );
      Object.assign(migratedDocument, isolatedData);
    }
  }

  // Add migration metadata
  migratedDocument.migratedAt = serverTimestamp();
  migratedDocument.migratedBy = currentUser?.uid || 'system';
  migratedDocument.migrationVersion = '1.0';

  // Preserve original data if requested
  if (preserveOriginalData) {
    migratedDocument.originalData = { ...document };
  }

  return migratedDocument;
};

/**
 * Migrate an entire collection to department-isolated structure
 * @param {string} collectionName - Name of the collection to migrate
 * @param {Object} options - Migration options
 * @returns {Object} Migration results
 */
export const migrateCollection = async (collectionName, options = {}) => {
  const {
    dryRun = true,
    batchSize = 50,
    currentUser = null,
    departmentMapping = {}
  } = options;

  console.log(`Starting migration for collection: ${collectionName} (dry run: ${dryRun})`);

  try {
    // Get all documents in the collection
    const documents = await dbUtils.getDocs(collectionName, []);
    console.log(`Found ${documents.length} documents to migrate`);

    const results = {
      total: documents.length,
      migrated: 0,
      skipped: 0,
      errors: 0,
      errorsList: []
    };

    // Process documents in batches
    for (let i = 0; i < documents.length; i += batchSize) {
      const batch = documents.slice(i, i + batchSize);
      console.log(`Processing batch ${Math.floor(i / batchSize) + 1} of ${Math.ceil(documents.length / batchSize)}`);

      for (const doc of batch) {
        try {
          // Check if document already has department isolation
          if (doc.departmentId && !options.forceRemigrate) {
            results.skipped++;
            continue;
          }

          // Determine target department
          let targetDepartmentId = null;
          if (departmentMapping[doc.id]) {
            targetDepartmentId = departmentMapping[doc.id];
          }

          // Migrate the document
          const migratedData = await migrateDocument(collectionName, doc, {
            currentUser,
            targetDepartmentId,
            autoAssignDepartment: true
          });

          if (!dryRun) {
            // Update the document in Firebase
            await dbUtils.updateDoc(collectionName, doc.id, migratedData);
          }

          results.migrated++;
        } catch (error) {
          console.error(`Error migrating document ${doc.id}:`, error);
          results.errors++;
          results.errorsList.push({
            documentId: doc.id,
            error: error.message
          });
        }
      }
    }

    console.log(`Migration completed for ${collectionName}:`, results);
    return results;

  } catch (error) {
    console.error(`Migration failed for collection ${collectionName}:`, error);
    throw new Error(`Migration failed: ${error.message}`);
  }
};

/**
 * Create department-specific indexes for better query performance
 * @param {string} collectionName - Name of the collection
 * @param {Array} indexFields - Fields to create indexes for
 * @returns {Promise} Promise that resolves when indexes are created
 */
export const createDepartmentIndexes = async (collectionName, indexFields = []) => {
  const defaultIndexes = [
    { fields: ['departmentId', 'createdAt'] },
    { fields: ['departmentId', 'status'] },
    { fields: ['departmentId', 'updatedAt'] }
  ];

  const indexes = [...defaultIndexes, ...indexFields];

  console.log(`Creating indexes for ${collectionName}:`, indexes);

  // Note: In a real Firebase environment, you would create these indexes
  // through the Firebase Console or Firebase CLI
  // This is a placeholder for the index creation logic

  return {
    collection: collectionName,
    indexes,
    message: 'Index creation initiated. Please create these indexes in Firebase Console.'
  };
};

/**
 * Validate department isolation in a collection
 * @param {string} collectionName - Name of the collection to validate
 * @param {Object} options - Validation options
 * @returns {Object} Validation results
 */
export const validateDepartmentIsolation = async (collectionName, options = {}) => {
  const { sampleSize = 100 } = options;

  console.log(`Validating department isolation for ${collectionName}`);

  try {
    const documents = await dbUtils.getDocs(collectionName, [limit(sampleSize)]);

    const results = {
      total: documents.length,
      withDepartmentId: 0,
      withoutDepartmentId: 0,
      invalidDepartmentIds: 0,
      departmentIds: new Set()
    };

    documents.forEach(doc => {
      if (doc.departmentId) {
        results.withDepartmentId++;
        results.departmentIds.add(doc.departmentId);

        // Basic validation of department ID format
        if (typeof doc.departmentId === 'string' && doc.departmentId.length > 0) {
          // Valid department ID format
        } else {
          results.invalidDepartmentIds++;
        }
      } else {
        results.withoutDepartmentId++;
      }
    });

    results.departmentIds = Array.from(results.departmentIds);
    results.isolationPercentage = (results.withDepartmentId / results.total) * 100;

    console.log(`Validation results for ${collectionName}:`, results);
    return results;

  } catch (error) {
    console.error(`Validation failed for collection ${collectionName}:`, error);
    throw new Error(`Validation failed: ${error.message}`);
  }
};

/**
 * Generate migration report for all collections
 * @param {Object} options - Report options
 * @returns {Object} Migration report
 */
export const generateMigrationReport = async (options = {}) => {
  const collectionsToCheck = Object.keys(MIGRATION_CONFIG);

  const report = {
    generatedAt: new Date().toISOString(),
    collections: {},
    summary: {
      totalCollections: collectionsToCheck.length,
      fullyMigrated: 0,
      partiallyMigrated: 0,
      notMigrated: 0
    }
  };

  for (const collectionName of collectionsToCheck) {
    try {
      const validation = await validateDepartmentIsolation(collectionName, options);
      report.collections[collectionName] = validation;

      // Categorize migration status
      if (validation.withoutDepartmentId === 0) {
        report.summary.fullyMigrated++;
      } else if (validation.withDepartmentId > 0) {
        report.summary.partiallyMigrated++;
      } else {
        report.summary.notMigrated++;
      }
    } catch (error) {
      report.collections[collectionName] = {
        error: error.message,
        total: 0,
        withDepartmentId: 0,
        withoutDepartmentId: 0
      };
    }
  }

  return report;
};

/**
 * Batch migrate multiple collections
 * @param {Array} collectionNames - Names of collections to migrate
 * @param {Object} options - Migration options
 * @returns {Object} Batch migration results
 */
export const batchMigrateCollections = async (collectionNames, options = {}) => {
  const results = {};
  const { dryRun = true, currentUser = null } = options;

  console.log(`Starting batch migration for ${collectionNames.length} collections (dry run: ${dryRun})`);

  for (const collectionName of collectionNames) {
    try {
      results[collectionName] = await migrateCollection(collectionName, {
        ...options,
        currentUser
      });
    } catch (error) {
      results[collectionName] = {
        error: error.message,
        total: 0,
        migrated: 0,
        skipped: 0,
        errors: 1
      };
    }
  }

  return results;
};

export default {
  migrateDocument,
  migrateCollection,
  createDepartmentIndexes,
  validateDepartmentIsolation,
  generateMigrationReport,
  batchMigrateCollections,
  MIGRATION_CONFIG
};