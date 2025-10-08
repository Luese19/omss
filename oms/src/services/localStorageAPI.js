// Local Backend Storage API
// This replaces Firebase Storage with a local Express server

const BACKEND_URL = import.meta.env.VITE_BACKEND_URL || 'http://localhost:3001';

export const localStorageAPI = {
  /**
   * Upload a single file to the local backend
   * @param {File} file - The file to upload
   * @param {string} userId - The user ID (optional)
   * @returns {Promise<Object>} Upload result with file URL and metadata
   */
  uploadFile: async (file, userId = null) => {
    try {
      const formData = new FormData();
      formData.append('file', file);
      if (userId) {
        formData.append('userId', userId);
      }

      const response = await fetch(`${BACKEND_URL}/api/upload`, {
        method: 'POST',
        body: formData,
      });

      if (!response.ok) {
        const error = await response.json();
        throw new Error(error.error || 'Upload failed');
      }

      const data = await response.json();
      return data.file;
    } catch (error) {
      console.error('Upload error:', error);
      throw error;
    }
  },

  /**
   * Upload multiple files to the local backend
   * @param {FileList|Array<File>} files - The files to upload
   * @param {string} userId - The user ID (optional)
   * @returns {Promise<Array<Object>>} Upload results
   */
  uploadFiles: async (files, userId = null) => {
    try {
      const formData = new FormData();
      Array.from(files).forEach(file => {
        formData.append('files', file);
      });
      if (userId) {
        formData.append('userId', userId);
      }

      const response = await fetch(`${BACKEND_URL}/api/upload-multiple`, {
        method: 'POST',
        body: formData,
      });

      if (!response.ok) {
        const error = await response.json();
        throw new Error(error.error || 'Upload failed');
      }

      const data = await response.json();
      return data.files;
    } catch (error) {
      console.error('Multiple upload error:', error);
      throw error;
    }
  },

  /**
   * Upload file with progress tracking
   * @param {File} file - The file to upload
   * @param {Function} onProgress - Progress callback (receives percentage 0-100)
   * @param {string} userId - The user ID (optional)
   * @returns {Promise<Object>} Upload result
   */
  uploadFileWithProgress: (file, onProgress, userId = null) => {
    return new Promise((resolve, reject) => {
      const xhr = new XMLHttpRequest();

      xhr.upload.addEventListener('progress', (e) => {
        if (e.lengthComputable) {
          const percentComplete = (e.loaded / e.total) * 100;
          onProgress(percentComplete);
        }
      });

      xhr.addEventListener('load', () => {
        if (xhr.status === 200) {
          const data = JSON.parse(xhr.responseText);
          resolve(data.file);
        } else {
          const error = JSON.parse(xhr.responseText);
          reject(new Error(error.error || 'Upload failed'));
        }
      });

      xhr.addEventListener('error', () => {
        reject(new Error('Upload failed'));
      });

      const formData = new FormData();
      formData.append('file', file);
      if (userId) {
        formData.append('userId', userId);
      }

      xhr.open('POST', `${BACKEND_URL}/api/upload`);
      xhr.send(formData);
    });
  },

  /**
   * Delete a file from the local backend
   * @param {string} filename - The filename to delete (not the full path)
   * @returns {Promise<Object>} Delete result
   */
  deleteFile: async (filename) => {
    try {
      // Extract filename from path if full path is provided
      const fileNameOnly = filename.split('/').pop();

      const response = await fetch(`${BACKEND_URL}/api/files/${fileNameOnly}`, {
        method: 'DELETE',
      });

      if (!response.ok) {
        const error = await response.json();
        throw new Error(error.error || 'Delete failed');
      }

      return await response.json();
    } catch (error) {
      console.error('Delete error:', error);
      throw error;
    }
  },

  /**
   * Get file information
   * @param {string} filename - The filename
   * @returns {Promise<Object>} File metadata
   */
  getFileInfo: async (filename) => {
    try {
      const fileNameOnly = filename.split('/').pop();

      const response = await fetch(`${BACKEND_URL}/api/files/${fileNameOnly}`);

      if (!response.ok) {
        const error = await response.json();
        throw new Error(error.error || 'Get file info failed');
      }

      const data = await response.json();
      return data.file;
    } catch (error) {
      console.error('Get file info error:', error);
      throw error;
    }
  },

  /**
   * List all files
   * @returns {Promise<Array<Object>>} List of files
   */
  listFiles: async () => {
    try {
      const response = await fetch(`${BACKEND_URL}/api/files`);

      if (!response.ok) {
        const error = await response.json();
        throw new Error(error.error || 'List files failed');
      }

      const data = await response.json();
      return data.files;
    } catch (error) {
      console.error('List files error:', error);
      throw error;
    }
  },

  /**
   * Check if backend server is running
   * @returns {Promise<boolean>} True if backend is available
   */
  checkHealth: async () => {
    try {
      const response = await fetch(`${BACKEND_URL}/api/health`);
      const data = await response.json();
      return data.status === 'OK';
    } catch (error) {
      console.error('Backend health check failed:', error);
      return false;
    }
  }
};

export default localStorageAPI;
