import { createSlice, createAsyncThunk } from '@reduxjs/toolkit';
import { documentAPI } from '../../services/api';

// Helper function to transform Firestore Timestamp objects to serializable values
const transformDocumentForRedux = (document) => {
  if (!document) return document;

  const transformedDocument = { ...document };

  // Convert Firestore Timestamp objects to ISO strings for Redux serialization
  if (transformedDocument.createdAt && typeof transformedDocument.createdAt.toDate === 'function') {
    transformedDocument.createdAt = transformedDocument.createdAt.toDate().toISOString();
  }

  if (transformedDocument.updatedAt && typeof transformedDocument.updatedAt.toDate === 'function') {
    transformedDocument.updatedAt = transformedDocument.updatedAt.toDate().toISOString();
  }

  if (transformedDocument.approvedAt && typeof transformedDocument.approvedAt.toDate === 'function') {
    transformedDocument.approvedAt = transformedDocument.approvedAt.toDate().toISOString();
  }

  if (transformedDocument.rejectedAt && typeof transformedDocument.rejectedAt.toDate === 'function') {
    transformedDocument.rejectedAt = transformedDocument.rejectedAt.toDate().toISOString();
  }

  if (transformedDocument.archivedAt && typeof transformedDocument.archivedAt.toDate === 'function') {
    transformedDocument.archivedAt = transformedDocument.archivedAt.toDate().toISOString();
  }

  return transformedDocument;
};

// Initial state
const initialState = {
  documents: [],
  currentDocument: null,
  isLoading: false,
  error: null,
  totalCount: 0,
  currentPage: 1,
  filters: {},
  sortBy: 'createdAt',
  sortOrder: 'desc',
  uploadProgress: 0,
};

// Async thunks
export const fetchDocuments = createAsyncThunk(
  'documents/fetchDocuments',
  async ({ page = 1, limit = 10, filters = {}, sortBy = 'createdAt', sortOrder = 'desc' }, { rejectWithValue }) => {
    try {
      const response = await documentAPI.getDocuments({ page, limit, filters, sortBy, sortOrder });
      return {
        documents: response.data.documents,
        totalCount: response.data.totalCount,
        currentPage: page,
        filters,
        sortBy,
        sortOrder,
      };
    } catch (error) {
      return rejectWithValue(error.response?.data?.message || 'Failed to fetch documents');
    }
  }
);

export const fetchDocumentById = createAsyncThunk(
  'documents/fetchDocumentById',
  async (documentId, { rejectWithValue }) => {
    try {
      const response = await documentAPI.getDocumentById(documentId);
      return response.data;
    } catch (error) {
      return rejectWithValue(error.response?.data?.message || 'Failed to fetch document');
    }
  }
);

export const createDocument = createAsyncThunk(
  'documents/createDocument',
  async (documentData, { rejectWithValue }) => {
    try {
      const response = await documentAPI.createDocument(documentData);
      return response.data;
    } catch (error) {
      return rejectWithValue(error.response?.data?.message || 'Failed to create document');
    }
  }
);

export const updateDocument = createAsyncThunk(
  'documents/updateDocument',
  async ({ documentId, documentData }, { rejectWithValue }) => {
    try {
      const response = await documentAPI.updateDocument(documentId, documentData);
      return response.data;
    } catch (error) {
      return rejectWithValue(error.response?.data?.message || 'Failed to update document');
    }
  }
);

export const deleteDocument = createAsyncThunk(
  'documents/deleteDocument',
  async (documentId, { rejectWithValue }) => {
    try {
      await documentAPI.deleteDocument(documentId);
      return documentId;
    } catch (error) {
      return rejectWithValue(error.response?.data?.message || 'Failed to delete document');
    }
  }
);

export const uploadDocument = createAsyncThunk(
  'documents/uploadDocument',
  async ({ file, metadata }, { rejectWithValue }) => {
    try {
      const response = await documentAPI.uploadDocument(file, metadata);
      return response.data;
    } catch (error) {
      return rejectWithValue(error.response?.data?.message || 'Failed to upload document');
    }
  }
);

export const downloadDocument = createAsyncThunk(
  'documents/downloadDocument',
  async (documentId, { rejectWithValue }) => {
    try {
      const response = await documentAPI.downloadDocument(documentId);
      return { documentId, blob: response.data };
    } catch (error) {
      return rejectWithValue(error.response?.data?.message || 'Failed to download document');
    }
  }
);

export const approveDocument = createAsyncThunk(
  'documents/approveDocument',
  async (documentId, { rejectWithValue }) => {
    try {
      await documentAPI.approveDocument(documentId);
      return documentId;
    } catch (error) {
      return rejectWithValue(error.response?.data?.message || 'Failed to approve document');
    }
  }
);

export const rejectDocument = createAsyncThunk(
  'documents/rejectDocument',
  async ({ documentId, reason }, { rejectWithValue }) => {
    try {
      await documentAPI.rejectDocument(documentId, reason);
      return { documentId, reason };
    } catch (error) {
      return rejectWithValue(error.response?.data?.message || 'Failed to reject document');
    }
  }
);

export const archiveDocument = createAsyncThunk(
  'documents/archiveDocument',
  async (documentId, { rejectWithValue }) => {
    try {
      await documentAPI.archiveDocument(documentId);
      return documentId;
    } catch (error) {
      return rejectWithValue(error.response?.data?.message || 'Failed to archive document');
    }
  }
);

// Document slice
const documentSlice = createSlice({
  name: 'documents',
  initialState,
  reducers: {
    clearError: (state) => {
      state.error = null;
    },
    clearCurrentDocument: (state) => {
      state.currentDocument = null;
    },
    setFilters: (state, action) => {
      state.filters = action.payload;
    },
    setSorting: (state, action) => {
      state.sortBy = action.payload.sortBy;
      state.sortOrder = action.payload.sortOrder;
    },
    clearDocuments: (state) => {
      state.documents = [];
      state.totalCount = 0;
      state.currentPage = 1;
    },
    setUploadProgress: (state, action) => {
      state.uploadProgress = action.payload;
    },
  },
  extraReducers: (builder) => {
    builder
      // Fetch documents
      .addCase(fetchDocuments.pending, (state) => {
        state.isLoading = true;
        state.error = null;
      })
      .addCase(fetchDocuments.fulfilled, (state, action) => {
        // Transform documents to ensure all Firestore Timestamp objects are serializable
        state.documents = action.payload.documents.map(transformDocumentForRedux);
        state.totalCount = action.payload.totalCount;
        state.currentPage = action.payload.currentPage;
        state.filters = action.payload.filters;
        state.sortBy = action.payload.sortBy;
        state.sortOrder = action.payload.sortOrder;
        state.isLoading = false;
        state.error = null;
      })
      .addCase(fetchDocuments.rejected, (state, action) => {
        state.isLoading = false;
        state.error = action.payload;
      })

      // Fetch document by ID
      .addCase(fetchDocumentById.pending, (state) => {
        state.isLoading = true;
        state.error = null;
      })
      .addCase(fetchDocumentById.fulfilled, (state, action) => {
        // Transform the current document to ensure it's serializable
        state.currentDocument = transformDocumentForRedux(action.payload);
        state.isLoading = false;
        state.error = null;
      })
      .addCase(fetchDocumentById.rejected, (state, action) => {
        state.isLoading = false;
        state.error = action.payload;
      })

      // Create document
      .addCase(createDocument.pending, (state) => {
        state.isLoading = true;
        state.error = null;
      })
      .addCase(createDocument.fulfilled, (state, action) => {
        // Transform the new document to ensure it's serializable
        const transformedDocument = transformDocumentForRedux(action.payload);
        state.documents.unshift(transformedDocument);
        state.totalCount += 1;
        state.isLoading = false;
        state.error = null;
      })
      .addCase(createDocument.rejected, (state, action) => {
        state.isLoading = false;
        state.error = action.payload;
      })

      // Update document
      .addCase(updateDocument.pending, (state) => {
        state.isLoading = true;
        state.error = null;
      })
      .addCase(updateDocument.fulfilled, (state, action) => {
        // Transform the updated document to ensure it's serializable
        const updatedDocument = transformDocumentForRedux(action.payload);
        const index = state.documents.findIndex(doc => doc.id === updatedDocument.id);
        if (index !== -1) {
          state.documents[index] = updatedDocument;
        }
        if (state.currentDocument && state.currentDocument.id === updatedDocument.id) {
          state.currentDocument = updatedDocument;
        }
        state.isLoading = false;
        state.error = null;
      })
      .addCase(updateDocument.rejected, (state, action) => {
        state.isLoading = false;
        state.error = action.payload;
      })

      // Delete document
      .addCase(deleteDocument.pending, (state) => {
        state.isLoading = true;
        state.error = null;
      })
      .addCase(deleteDocument.fulfilled, (state, action) => {
        state.documents = state.documents.filter(doc => doc.id !== action.payload);
        state.totalCount -= 1;
        state.isLoading = false;
        state.error = null;
      })
      .addCase(deleteDocument.rejected, (state, action) => {
        state.isLoading = false;
        state.error = action.payload;
      })

      // Upload document
      .addCase(uploadDocument.pending, (state) => {
        state.isLoading = true;
        state.error = null;
        state.uploadProgress = 0;
      })
      .addCase(uploadDocument.fulfilled, (state, action) => {
        // Transform the uploaded document to ensure it's serializable
        const transformedDocument = transformDocumentForRedux(action.payload);
        state.documents.unshift(transformedDocument);
        state.totalCount += 1;
        state.isLoading = false;
        state.error = null;
        state.uploadProgress = 100;
      })
      .addCase(uploadDocument.rejected, (state, action) => {
        state.isLoading = false;
        state.error = action.payload;
        state.uploadProgress = 0;
      })

      // Approve document
      .addCase(approveDocument.fulfilled, (state, action) => {
        const document = state.documents.find(doc => doc.id === action.payload);
        if (document) {
          document.status = 'approved';
        }
        if (state.currentDocument && state.currentDocument.id === action.payload) {
          state.currentDocument.status = 'approved';
        }
      })

      // Reject document
      .addCase(rejectDocument.fulfilled, (state, action) => {
        const { documentId, reason } = action.payload;
        const document = state.documents.find(doc => doc.id === documentId);
        if (document) {
          document.status = 'rejected';
          document.rejectionReason = reason;
        }
        if (state.currentDocument && state.currentDocument.id === documentId) {
          state.currentDocument.status = 'rejected';
          state.currentDocument.rejectionReason = reason;
        }
      })

      // Archive document
      .addCase(archiveDocument.fulfilled, (state, action) => {
        const document = state.documents.find(doc => doc.id === action.payload);
        if (document) {
          document.status = 'archived';
        }
        if (state.currentDocument && state.currentDocument.id === action.payload) {
          state.currentDocument.status = 'archived';
        }
      });
  },
});

// Actions
export const { clearError, clearCurrentDocument, setFilters, setSorting, clearDocuments, setUploadProgress } = documentSlice.actions;

// Selectors
export const selectDocuments = (state) => state.documents.documents;
export const selectCurrentDocument = (state) => state.documents.currentDocument;
export const selectIsLoading = (state) => state.documents.isLoading;
export const selectError = (state) => state.documents.error;
export const selectTotalCount = (state) => state.documents.totalCount;
export const selectCurrentPage = (state) => state.documents.currentPage;
export const selectFilters = (state) => state.documents.filters;
export const selectSortBy = (state) => state.documents.sortBy;
export const selectSortOrder = (state) => state.documents.sortOrder;
export const selectUploadProgress = (state) => state.documents.uploadProgress;

export default documentSlice.reducer;