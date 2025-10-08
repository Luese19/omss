import api from './api';

class DocumentService {
  constructor() {
    this.baseURL = import.meta.env.VITE_BACKEND_URL || 'http://localhost:3005';
  }

  // Upload a single file
  async uploadFile(file, metadata = {}) {
    try {
      const formData = new FormData();
      formData.append('file', file);
      
      // Add metadata
      Object.keys(metadata).forEach(key => {
        formData.append(key, metadata[key]);
      });

      const response = await fetch(`${this.baseURL}/api/upload`, {
        method: 'POST',
        body: formData,
      });

      if (!response.ok) {
        throw new Error(`Upload failed: ${response.statusText}`);
      }

      return await response.json();
    } catch (error) {
      console.error('Upload error:', error);
      throw error;
    }
  }

  // Upload multiple files
  async uploadFiles(files, metadata = {}) {
    try {
      const formData = new FormData();
      
      files.forEach(file => {
        formData.append('files', file);
      });
      
      // Add metadata
      Object.keys(metadata).forEach(key => {
        formData.append(key, metadata[key]);
      });

      const response = await fetch(`${this.baseURL}/api/upload-multiple`, {
        method: 'POST',
        body: formData,
      });

      if (!response.ok) {
        throw new Error(`Upload failed: ${response.statusText}`);
      }

      return await response.json();
    } catch (error) {
      console.error('Multiple upload error:', error);
      throw error;
    }
  }

  // Get all documents
  async getDocuments(filters = {}) {
    try {
      const queryParams = new URLSearchParams(filters).toString();
      const response = await fetch(`${this.baseURL}/api/documents?${queryParams}`);
      
      if (!response.ok) {
        throw new Error(`Failed to fetch documents: ${response.statusText}`);
      }

      return await response.json();
    } catch (error) {
      console.error('Get documents error:', error);
      throw error;
    }
  }

  // Get documents by department
  async getDocumentsByDepartment(department) {
    return this.getDocuments({ department });
  }

  // Get shared documents
  async getSharedDocuments() {
    return this.getDocuments({ shared: true });
  }

  // Download a document
  async downloadDocument(filename) {
    try {
      const response = await fetch(`${this.baseURL}/uploads/documents/${filename}`);
      
      if (!response.ok) {
        throw new Error(`Download failed: ${response.statusText}`);
      }

      const blob = await response.blob();
      
      // Create download link
      const url = window.URL.createObjectURL(blob);
      const a = document.createElement('a');
      a.href = url;
      a.download = filename;
      document.body.appendChild(a);
      a.click();
      window.URL.revokeObjectURL(url);
      document.body.removeChild(a);
      
      return true;
    } catch (error) {
      console.error('Download error:', error);
      throw error;
    }
  }

  // Delete a document
  async deleteDocument(filename) {
    try {
      const response = await fetch(`${this.baseURL}/api/documents/${filename}`, {
        method: 'DELETE',
      });

      if (!response.ok) {
        throw new Error(`Delete failed: ${response.statusText}`);
      }

      return await response.json();
    } catch (error) {
      console.error('Delete error:', error);
      throw error;
    }
  }

  // Share document with other departments
  async shareDocument(filename, departments = []) {
    try {
      const response = await fetch(`${this.baseURL}/api/documents/${filename}/share`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({ departments }),
      });

      if (!response.ok) {
        throw new Error(`Share failed: ${response.statusText}`);
      }

      return await response.json();
    } catch (error) {
      console.error('Share error:', error);
      throw error;
    }
  }

  // Get document metadata
  async getDocumentMetadata(filename) {
    try {
      const response = await fetch(`${this.baseURL}/api/documents/${filename}/metadata`);
      
      if (!response.ok) {
        throw new Error(`Failed to get metadata: ${response.statusText}`);
      }

      return await response.json();
    } catch (error) {
      console.error('Get metadata error:', error);
      throw error;
    }
  }

  // Search documents
  async searchDocuments(query, filters = {}) {
    try {
      const searchParams = { query, ...filters };
      const queryString = new URLSearchParams(searchParams).toString();
      const response = await fetch(`${this.baseURL}/api/documents/search?${queryString}`);
      
      if (!response.ok) {
        throw new Error(`Search failed: ${response.statusText}`);
      }

      return await response.json();
    } catch (error) {
      console.error('Search error:', error);
      throw error;
    }
  }

  // Get file preview URL
  getPreviewUrl(filename) {
    return `${this.baseURL}/uploads/documents/${filename}`;
  }

  // Check if server is available
  async checkServerHealth() {
    try {
      const response = await fetch(`${this.baseURL}/api/health`);
      return response.ok;
    } catch (error) {
      console.error('Server health check failed:', error);
      return false;
    }
  }
}

// Export singleton instance
export const documentService = new DocumentService();
export default documentService;