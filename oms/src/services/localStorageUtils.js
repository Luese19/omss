// Local Storage Utility - Uses local backend server for file storage
// This replaces Firebase Storage with a local Express server

const BACKEND_URL = import.meta.env.VITE_BACKEND_URL || 'http://localhost:3001';

/**
 * Upload a file to the local backend server
 * @param {File} file - The file to upload
 * @param {string} path - The path where to store the file (used for organization)
 * @param {string} userId - The ID of the user uploading the file
 * @returns {Promise<Object>} - Upload result with file URL and metadata
 */
export const uploadFile = async (file, path = 'documents', userId = 'anonymous') => {
  try {
    if (!file) {
      throw new Error('No file provided');
    }

    // Validate file size (10MB limit)
    const maxSize = 10 * 1024 * 1024; // 10MB
    if (file.size > maxSize) {
      throw new Error('File size exceeds 10MB limit');
    }

    // Create form data
    const formData = new FormData();
    formData.append('file', file);
    formData.append('userId', userId);
    formData.append('path', path);

    // Upload to backend
    const response = await fetch(`${BACKEND_URL}/api/upload`, {
      method: 'POST',
      body: formData,
    });

    if (!response.ok) {
      const error = await response.json();
      throw new Error(error.error || 'Upload failed');
    }

    const result = await response.json();

    if (!result.success) {
      throw new Error('Upload failed');
    }

    return {
      url: result.file.url,
      path: result.file.path,
      name: result.file.name,
      size: result.file.size,
      type: result.file.type,
      filename: result.file.filename
    };
  } catch (error) {
    console.error('Upload error:', error);
    throw new Error(`Failed to upload file: ${error.message}`);
  }
};

/**
 * Upload multiple files to the local backend server
 * @param {File[]} files - Array of files to upload
 * @param {string} path - The path where to store the files
 * @param {string} userId - The ID of the user uploading the files
 * @returns {Promise<Object[]>} - Array of upload results
 */
export const uploadMultipleFiles = async (files, path = 'documents', userId = 'anonymous') => {
  try {
    if (!files || files.length === 0) {
      throw new Error('No files provided');
    }

    // Create form data
    const formData = new FormData();
    files.forEach(file => {
      formData.append('files', file);
    });
    formData.append('userId', userId);
    formData.append('path', path);

    // Upload to backend
    const response = await fetch(`${BACKEND_URL}/api/upload-multiple`, {
      method: 'POST',
      body: formData,
    });

    if (!response.ok) {
      const error = await response.json();
      throw new Error(error.error || 'Upload failed');
    }

    const result = await response.json();

    if (!result.success) {
      throw new Error('Upload failed');
    }

    return result.files.map(file => ({
      url: file.url,
      path: file.path,
      name: file.name,
      size: file.size,
      type: file.type,
      filename: file.filename
    }));
  } catch (error) {
    console.error('Upload error:', error);
    throw new Error(`Failed to upload files: ${error.message}`);
  }
};

/**
 * Delete a file from the local backend server
 * @param {string} filePath - The path/filename of the file to delete
 * @returns {Promise<Object>} - Deletion result
 */
export const deleteFile = async (filePath) => {
  try {
    if (!filePath) {
      throw new Error('No file path provided');
    }

    // Extract filename from path (e.g., "documents/file.pdf" -> "file.pdf")
    const filename = filePath.split('/').pop();

    const response = await fetch(`${BACKEND_URL}/api/files/${filename}`, {
      method: 'DELETE',
    });

    if (!response.ok) {
      const error = await response.json();
      throw new Error(error.error || 'Delete failed');
    }

    const result = await response.json();
    return result;
  } catch (error) {
    console.error('Delete error:', error);
    throw new Error(`Failed to delete file: ${error.message}`);
  }
};

/**
 * Get file information from the local backend server
 * @param {string} filePath - The path/filename of the file
 * @returns {Promise<Object>} - File information
 */
export const getFileInfo = async (filePath) => {
  try {
    if (!filePath) {
      throw new Error('No file path provided');
    }

    // Extract filename from path
    const filename = filePath.split('/').pop();

    const response = await fetch(`${BACKEND_URL}/api/files/${filename}`);

    if (!response.ok) {
      const error = await response.json();
      throw new Error(error.error || 'Failed to get file info');
    }

    const result = await response.json();
    return result.file;
  } catch (error) {
    console.error('Get file info error:', error);
    throw new Error(`Failed to get file info: ${error.message}`);
  }
};

/**
 * Get download URL for a file
 * @param {string} filePath - The path/filename of the file
 * @returns {string} - Direct download URL
 */
export const getDownloadURL = (filePath) => {
  if (!filePath) {
    throw new Error('No file path provided');
  }

  // If it's already a full URL, return it
  if (filePath.startsWith('http')) {
    return filePath;
  }

  // Extract filename from path
  const filename = filePath.split('/').pop();
  return `${BACKEND_URL}/uploads/documents/${filename}`;
};

/**
 * List all files from the local backend server
 * @returns {Promise<Object[]>} - Array of file information
 */
export const listFiles = async () => {
  try {
    const response = await fetch(`${BACKEND_URL}/api/files`);

    if (!response.ok) {
      const error = await response.json();
      throw new Error(error.error || 'Failed to list files');
    }

    const result = await response.json();
    return result.files;
  } catch (error) {
    console.error('List files error:', error);
    throw new Error(`Failed to list files: ${error.message}`);
  }
};

/**
 * Check if backend server is available
 * @returns {Promise<boolean>} - True if backend is available
 */
export const checkBackendHealth = async () => {
  try {
    const response = await fetch(`${BACKEND_URL}/api/health`);
    const result = await response.json();
    return result.status === 'OK';
  } catch (error) {
    console.error('Backend health check failed:', error);
    return false;
  }
};

export default {
  uploadFile,
  uploadMultipleFiles,
  deleteFile,
  getFileInfo,
  getDownloadURL,
  listFiles,
  checkBackendHealth
};
