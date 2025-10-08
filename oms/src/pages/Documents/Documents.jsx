import React from 'react';
import { Box, Typography } from '@mui/material';
import { useSearchParams } from 'react-router-dom';
import DocumentManager from '../../components/common/DocumentManager';
import {
  Add as AddIcon,
  Search as SearchIcon,
  FilterList as FilterIcon,
  MoreVert as MoreIcon,
  Edit as EditIcon,
  Delete as DeleteIcon,
  Upload as UploadIcon,
  Download as DownloadIcon,
  Visibility as PreviewIcon,
  CheckCircle as ApproveIcon,
  Cancel as RejectIcon,
  Archive as ArchiveIcon,
  Description as DocumentIcon,
  Image as ImageIcon,
  PictureAsPdf as PdfIcon,
  InsertDriveFile as FileIcon,
} from '@mui/icons-material';

// Redux actions and selectors
import {
  fetchDocuments,
  createDocument,
  updateDocument,
  deleteDocument,
  uploadDocument,
  approveDocument,
  rejectDocument,
  archiveDocument,
  clearError,
  setFilters,
  setSorting,
  setUploadProgress
} from '../../store/slices/documentSlice';
import {
  selectDocuments,
  selectIsLoading,
  selectError,
  selectTotalCount,
  selectCurrentPage,
  selectFilters,
  selectSortBy,
  selectSortOrder,
  selectUploadProgress
} from '../../store/slices/documentSlice';

// Hooks and context
import { useAuth } from '../../context/AuthContext';

// Utils
import { format } from 'date-fns';

// Constants
import { DOCUMENT_STATUS, DOCUMENT_TYPE } from '../../types';

const Documents = () => {
  const dispatch = useDispatch();
  const { user, hasPermission } = useAuth();
  const navigate = useNavigate();
  const params = useParams();
  const location = useLocation();

  // Redux state
  const documents = useSelector(selectDocuments);
  const isLoading = useSelector(selectIsLoading);
  const error = useSelector(selectError);
  const totalCount = useSelector(selectTotalCount);
  const currentPage = useSelector(selectCurrentPage);
  const filters = useSelector(selectFilters);
  const sortBy = useSelector(selectSortBy);
  const sortOrder = useSelector(selectSortOrder);
  const uploadProgress = useSelector(selectUploadProgress);

  // Local state
  const [searchQuery, setSearchQuery] = useState('');
  const [showFilters, setShowFilters] = useState(false);
  const [documentDialog, setDocumentDialog] = useState({ open: false, document: null, mode: 'create' });
  const [uploadDialog, setUploadDialog] = useState({ open: false });
  const [deleteDialog, setDeleteDialog] = useState({ open: false, document: null });
  const [statusMenu, setStatusMenu] = useState({ anchorEl: null, document: null });
  const [previewDialog, setPreviewDialog] = useState({ open: false, document: null });
  const [snackbar, setSnackbar] = useState({ open: false, message: '', severity: 'success' });

  // Filter state
  const [localFilters, setLocalFilters] = useState({
    status: '',
    type: '',
    category: '',
  });

  // Handle URL parameters to auto-open dialogs
  useEffect(() => {
    const path = location.pathname;
    const documentId = params.id;

    if (path === '/documents/upload') {
      // Open upload dialog
      setUploadDialog({ open: true });
    } else if (path.match(/^\/documents\/[^/]+$/) && documentId && documentId !== 'upload') {
      // View document detail - find document from loaded documents
      const document = documents.find(d => d.id === documentId);
      if (document) {
        setPreviewDialog({ open: true, document });
      } else {
        // Document not found in current list, try to load it
        loadDocuments();
      }
    }
  }, [location.pathname, params.id, documents]);

  // Load documents on component mount and when filters change
  useEffect(() => {
    loadDocuments();
  }, [currentPage, sortBy, sortOrder, filters]);

  // Debounced search
  useEffect(() => {
    const timer = setTimeout(() => {
      if (searchQuery !== filters.search) {
        dispatch(setFilters({ ...filters, search: searchQuery }));
      }
    }, 500);

    return () => clearTimeout(timer);
  }, [searchQuery, filters, dispatch]);

  const loadDocuments = () => {
    dispatch(fetchDocuments({
      page: currentPage,
      limit: 10,
      filters,
      sortBy,
      sortOrder
    }));
  };

  const handleSearchChange = (event) => {
    setSearchQuery(event.target.value);
  };

  const handleFilterChange = (filterType, value) => {
    const newFilters = { ...localFilters, [filterType]: value };
    setLocalFilters(newFilters);
  };

  const applyFilters = () => {
    dispatch(setFilters(localFilters));
    setShowFilters(false);
  };

  const clearFilters = () => {
    setLocalFilters({ status: '', type: '', category: '' });
    dispatch(setFilters({}));
    setShowFilters(false);
  };

  const handleSort = (field) => {
    const newSortOrder = sortBy === field && sortOrder === 'asc' ? 'desc' : 'asc';
    dispatch(setSorting({ sortBy: field, sortOrder: newSortOrder }));
  };

  const handlePageChange = (event, newPage) => {
    dispatch(fetchDocuments({
      page: newPage + 1,
      limit: 10,
      filters,
      sortBy,
      sortOrder
    }));
  };

  const handleCreateDocument = () => {
    setDocumentDialog({ open: true, document: null, mode: 'create' });
  };

  const handleEditDocument = (document) => {
    setDocumentDialog({ open: true, document, mode: 'edit' });
  };

  const handleDeleteDocument = (document) => {
    setDeleteDialog({ open: true, document });
  };

  const handleUploadDocument = () => {
    setUploadDialog({ open: true });
  };

  const handleStatusMenuOpen = (event, document) => {
    setStatusMenu({ anchorEl: event.currentTarget, document });
  };

  const handleStatusMenuClose = () => {
    setStatusMenu({ anchorEl: null, document: null });
  };

  const handleStatusChange = async (status, reason = '') => {
    try {
      if (status === DOCUMENT_STATUS.APPROVED) {
        await dispatch(approveDocument(statusMenu.document.id)).unwrap();
        setSnackbar({
          open: true,
          message: 'Document approved successfully',
          severity: 'success'
        });
      } else if (status === DOCUMENT_STATUS.REJECTED) {
        await dispatch(rejectDocument({
          documentId: statusMenu.document.id,
          reason
        })).unwrap();
        setSnackbar({
          open: true,
          message: 'Document rejected successfully',
          severity: 'success'
        });
      } else if (status === DOCUMENT_STATUS.ARCHIVED) {
        await dispatch(archiveDocument(statusMenu.document.id)).unwrap();
        setSnackbar({
          open: true,
          message: 'Document archived successfully',
          severity: 'success'
        });
      }
    } catch (error) {
      setSnackbar({
        open: true,
        message: 'Failed to update document status',
        severity: 'error'
      });
    }
    handleStatusMenuClose();
  };

  const handleDocumentSubmit = async (documentData) => {
    try {
      if (documentDialog.mode === 'create') {
        await dispatch(createDocument(documentData)).unwrap();
        setSnackbar({
          open: true,
          message: 'Document created successfully',
          severity: 'success'
        });
      } else {
        await dispatch(updateDocument({
          documentId: documentDialog.document.id,
          documentData
        })).unwrap();
        setSnackbar({
          open: true,
          message: 'Document updated successfully',
          severity: 'success'
        });
      }
      setDocumentDialog({ open: false, document: null, mode: 'create' });
      loadDocuments();
    } catch (error) {
      setSnackbar({
        open: true,
        message: error || 'Failed to save document',
        severity: 'error'
      });
    }
  };

  const handleFileUpload = async (file, metadata) => {
    try {
      await dispatch(uploadDocument({ file, metadata })).unwrap();
      setSnackbar({
        open: true,
        message: 'Document uploaded successfully',
        severity: 'success'
      });
      setUploadDialog({ open: false });
      navigate('/documents');
      loadDocuments();
    } catch (error) {
      setSnackbar({
        open: true,
        message: 'Failed to upload document',
        severity: 'error'
      });
    }
  };

  const handleDeleteConfirm = async () => {
    try {
      await dispatch(deleteDocument(deleteDialog.document.id)).unwrap();
      setSnackbar({
        open: true,
        message: 'Document deleted successfully',
        severity: 'success'
      });
      setDeleteDialog({ open: false, document: null });
      loadDocuments();
    } catch (error) {
      setSnackbar({
        open: true,
        message: 'Failed to delete document',
        severity: 'error'
      });
    }
  };

  const handlePreviewDocument = (document) => {
    setPreviewDialog({ open: true, document });
  };

  const getStatusColor = (status) => {
    switch (status) {
      case DOCUMENT_STATUS.APPROVED:
        return 'success';
      case DOCUMENT_STATUS.REJECTED:
        return 'error';
      case DOCUMENT_STATUS.PENDING_REVIEW:
        return 'warning';
      case DOCUMENT_STATUS.DRAFT:
        return 'default';
      case DOCUMENT_STATUS.ARCHIVED:
        return 'grey';
      default:
        return 'default';
    }
  };

  const getFileIcon = (fileType) => {
    if (fileType?.startsWith('image/')) {
      return <ImageIcon />;
    } else if (fileType === 'application/pdf') {
      return <PdfIcon />;
    } else {
      return <FileIcon />;
    }
  };

  const formatFileSize = (bytes) => {
    if (bytes === 0) return '0 Bytes';
    const k = 1024;
    const sizes = ['Bytes', 'KB', 'MB', 'GB'];
    const i = Math.floor(Math.log(bytes) / Math.log(k));
    return parseFloat((bytes / Math.pow(k, i)).toFixed(2)) + ' ' + sizes[i];
  };

  return (
    <Box>
      {/* Header */}
      <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', mb: 4 }}>
        <Box>
          <Typography
            variant="h4"
            gutterBottom
            sx={{
              fontWeight: 600,
              color: 'text.primary',
              mb: 1,
            }}
          >
            Document Management
          </Typography>
          <Typography variant="body1" color="text.secondary" sx={{ fontSize: '1rem', fontWeight: 400 }}>
            Manage and organize barangay documents efficiently
          </Typography>
        </Box>
        <Box sx={{ display: 'flex', gap: 2 }}>
          {hasPermission('document:create') && (
            <>
              <Button
                variant="outlined"
                startIcon={<UploadIcon />}
                onClick={handleUploadDocument}
                sx={{
                  borderRadius: '8px',
                  px: 3,
                  textTransform: 'none',
                  fontWeight: 500,
                }}
              >
                Upload Document
              </Button>
              <Button
                variant="contained"
                startIcon={<AddIcon />}
                onClick={handleCreateDocument}
                sx={{
                  borderRadius: '8px',
                  px: 3,
                  py: 1.5,
                  fontSize: '0.875rem',
                  fontWeight: 500,
                  textTransform: 'none',
                  backgroundColor: 'primary.main',
                  boxShadow: '0 2px 8px rgba(33, 150, 243, 0.2)',
                  '&:hover': {
                    backgroundColor: 'primary.dark',
                    boxShadow: '0 4px 12px rgba(33, 150, 243, 0.3)',
                    transform: 'translateY(-1px)',
                  },
                }}
              >
                Create Document
              </Button>
            </>
          )}
        </Box>
      </Box>

      {/* Error Alert */}
      {error && (
        <Alert severity="error" sx={{ mb: 3 }} onClose={() => dispatch(clearError())}>
          {error}
        </Alert>
      )}

      {/* Upload Progress */}
      {uploadProgress > 0 && uploadProgress < 100 && (
        <Box sx={{ mb: 3 }}>
          <Typography variant="body2" gutterBottom>
            Uploading document... {uploadProgress}%
          </Typography>
          <LinearProgress variant="determinate" value={uploadProgress} />
        </Box>
      )}

      {/* Search and Filters */}
      <Card
        sx={{
          mb: 3,
          borderRadius: '12px',
          border: '1px solid',
          borderColor: 'divider',
          boxShadow: '0 1px 3px rgba(0, 0, 0, 0.1)',
        }}
      >
        <CardContent sx={{ p: 3 }}>
          <Box sx={{ display: 'flex', gap: 2, mb: 2 }}>
            <TextField
              fullWidth
              placeholder="Search documents by name, type, or category..."
              value={searchQuery}
              onChange={handleSearchChange}
              sx={{
                '& .MuiOutlinedInput-root': {
                  borderRadius: '8px',
                  backgroundColor: 'background.paper',
                },
              }}
              InputProps={{
                startAdornment: (
                  <InputAdornment position="start">
                    <SearchIcon sx={{ color: 'text.secondary' }} />
                  </InputAdornment>
                ),
              }}
            />
            <Button
              variant={showFilters ? 'contained' : 'outlined'}
              startIcon={<FilterIcon />}
              onClick={() => setShowFilters(!showFilters)}
              sx={{
                borderRadius: '8px',
                px: 3,
                textTransform: 'none',
                fontWeight: 500,
                minWidth: '120px',
              }}
            >
              {showFilters ? 'Hide Filters' : 'Show Filters'}
            </Button>
          </Box>

          {/* Filter Panel */}
          {showFilters && (
            <Box sx={{ display: 'flex', gap: 2, mb: 2, p: 2, backgroundColor: 'action.hover', borderRadius: '8px' }}>
              <FormControl sx={{ minWidth: 150 }}>
                <InputLabel>Status</InputLabel>
                <Select
                  value={localFilters.status}
                  label="Status"
                  onChange={(e) => handleFilterChange('status', e.target.value)}
                  sx={{ borderRadius: '8px' }}
                >
                  <MenuItem value="">All Status</MenuItem>
                  {Object.values(DOCUMENT_STATUS).map(status => (
                    <MenuItem key={status} value={status}>{status}</MenuItem>
                  ))}
                </Select>
              </FormControl>

              <FormControl sx={{ minWidth: 150 }}>
                <InputLabel>Type</InputLabel>
                <Select
                  value={localFilters.type}
                  label="Type"
                  onChange={(e) => handleFilterChange('type', e.target.value)}
                  sx={{ borderRadius: '8px' }}
                >
                  <MenuItem value="">All Types</MenuItem>
                  {Object.values(DOCUMENT_TYPE).map(type => (
                    <MenuItem key={type} value={type}>{type}</MenuItem>
                  ))}
                </Select>
              </FormControl>

              <FormControl sx={{ minWidth: 150 }}>
                <InputLabel>Category</InputLabel>
                <Select
                  value={localFilters.category}
                  label="Category"
                  onChange={(e) => handleFilterChange('category', e.target.value)}
                  sx={{ borderRadius: '8px' }}
                >
                  <MenuItem value="">All Categories</MenuItem>
                  <MenuItem value="Administrative">Administrative</MenuItem>
                  <MenuItem value="Financial">Financial</MenuItem>
                  <MenuItem value="Legal">Legal</MenuItem>
                  <MenuItem value="HR">HR</MenuItem>
                  <MenuItem value="Operations">Operations</MenuItem>
                </Select>
              </FormControl>

              <Box sx={{ display: 'flex', gap: 1 }}>
                <Button variant="contained" onClick={applyFilters} sx={{ borderRadius: '6px' }}>
                  Apply
                </Button>
                <Button variant="outlined" onClick={clearFilters} sx={{ borderRadius: '6px' }}>
                  Clear
                </Button>
              </Box>
            </Box>
          )}
        </CardContent>
      </Card>

      {/* Documents Table */}
      <TableContainer component={Paper}>
        <Table>
          <TableHead>
            <TableRow>
              <TableCell>Document</TableCell>
              <TableCell>Type</TableCell>
              <TableCell>Category</TableCell>
              <TableCell>Status</TableCell>
              <TableCell>Size</TableCell>
              <TableCell>Uploaded</TableCell>
              <TableCell align="center">Actions</TableCell>
            </TableRow>
          </TableHead>
          <TableBody>
            {isLoading ? (
              // Loading skeletons
              Array.from({ length: 5 }).map((_, index) => (
                <TableRow key={index}>
                  <TableCell>
                    <Box sx={{ display: 'flex', alignItems: 'center', gap: 2 }}>
                      <Skeleton variant="rectangular" width={24} height={24} />
                      <Box>
                        <Skeleton variant="text" width={150} height={20} />
                        <Skeleton variant="text" width="100" height={16} />
                      </Box>
                    </Box>
                  </TableCell>
                  <TableCell><Skeleton variant="text" width={80} height={20} /></TableCell>
                  <TableCell><Skeleton variant="text" width={100} height={20} /></TableCell>
                  <TableCell><Skeleton variant="text" width={80} height={20} /></TableCell>
                  <TableCell><Skeleton variant="text" width={60} height={16} /></TableCell>
                  <TableCell><Skeleton variant="text" width={100} height={16} /></TableCell>
                  <TableCell><Skeleton variant="circular" width={32} height={32} /></TableCell>
                </TableRow>
              ))
            ) : documents && documents.length > 0 ? (
              documents.map((document) => (
                <TableRow key={document.id} hover>
                  <TableCell>
                    <Box sx={{ display: 'flex', alignItems: 'center', gap: 2 }}>
                      {getFileIcon(document.fileType)}
                      <Box>
                        <Typography variant="subtitle2" sx={{ fontWeight: 'medium' }}>
                          {document.fileName || document.title}
                        </Typography>
                        <Typography variant="body2" color="text.secondary">
                          {document.description?.substring(0, 60)}
                          {document.description?.length > 60 ? '...' : ''}
                        </Typography>
                      </Box>
                    </Box>
                  </TableCell>
                  <TableCell>
                    <Chip
                      label={document.type || 'other'}
                      size="small"
                      variant="outlined"
                    />
                  </TableCell>
                  <TableCell>
                    <Typography variant="body2">
                      {document.category || 'Uncategorized'}
                    </Typography>
                  </TableCell>
                  <TableCell>
                    <Chip
                      label={document.status || 'draft'}
                      size="small"
                      color={getStatusColor(document.status)}
                    />
                  </TableCell>
                  <TableCell>
                    <Typography variant="body2">
                      {document.fileSize ? formatFileSize(document.fileSize) : 'N/A'}
                    </Typography>
                  </TableCell>
                  <TableCell>
                    <Typography variant="body2">
                      {document.createdAt ? (() => {
                        try {
                          const date = new Date(document.createdAt);
                          return isNaN(date.getTime()) ? 'N/A' : format(date, 'MMM dd, yyyy');
                        } catch (error) {
                          console.error('Date format error:', error);
                          return 'N/A';
                        }
                      })() : 'N/A'}
                    </Typography>
                    <Typography variant="caption" color="text.secondary">
                      by {document.uploadedByName || 'Unknown'}
                    </Typography>
                  </TableCell>
                  <TableCell align="center">
                    <Box sx={{ display: 'flex', gap: 1 }}>
                      {document.fileUrl && (
                        <>
                          <Tooltip title="Preview">
                            <IconButton
                              size="small"
                              onClick={() => handlePreviewDocument(document)}
                            >
                              <PreviewIcon />
                            </IconButton>
                          </Tooltip>
                          <Tooltip title="Download">
                            <IconButton
                              size="small"
                              onClick={() => window.open(document.fileUrl, '_blank')}
                            >
                              <DownloadIcon />
                            </IconButton>
                          </Tooltip>
                        </>
                      )}
                      <IconButton
                        size="small"
                        onClick={(e) => handleStatusMenuOpen(e, document)}
                      >
                        <MoreIcon />
                      </IconButton>
                    </Box>
                  </TableCell>
                </TableRow>
              ))
            ) : (
              <TableRow>
                <TableCell colSpan={7} align="center">
                  <Typography variant="body2" color="text.secondary">
                    No documents found. Upload your first document to get started!
                  </Typography>
                </TableCell>
              </TableRow>
            )}
          </TableBody>
        </Table>
        <TablePagination
          rowsPerPageOptions={[10]}
          component="div"
          count={totalCount}
          rowsPerPage={10}
          page={currentPage - 1}
          onPageChange={handlePageChange}
        />
      </TableContainer>

      {/* Status Menu */}
      <Menu
        anchorEl={statusMenu.anchorEl}
        open={Boolean(statusMenu.anchorEl)}
        onClose={handleStatusMenuClose}
      >
        {hasPermission('document:update') && (
          <MenuItem onClick={() => handleEditDocument(statusMenu.document)}>
            <EditIcon sx={{ mr: 1 }} />
            Edit Document
          </MenuItem>
        )}
        {hasPermission('document:approve') && statusMenu.document?.status === DOCUMENT_STATUS.PENDING_REVIEW && (
          <>
            <MenuItem onClick={() => handleStatusChange(DOCUMENT_STATUS.APPROVED)}>
              <ApproveIcon sx={{ mr: 1 }} />
              Approve
            </MenuItem>
            <MenuItem onClick={() => handleStatusChange(DOCUMENT_STATUS.REJECTED, 'Rejected by user')}>
              <RejectIcon sx={{ mr: 1 }} />
              Reject
            </MenuItem>
          </>
        )}
        <MenuItem onClick={() => handleStatusChange(DOCUMENT_STATUS.ARCHIVED)}>
          <ArchiveIcon sx={{ mr: 1 }} />
          Archive
        </MenuItem>
        {hasPermission('document:delete') && (
          <MenuItem onClick={() => handleDeleteDocument(statusMenu.document)} sx={{ color: 'error.main' }}>
            <DeleteIcon sx={{ mr: 1 }} />
            Delete Document
          </MenuItem>
        )}
      </Menu>

      {/* Document Form Dialog */}
      <DocumentFormDialog
        open={documentDialog.open}
        document={documentDialog.document}
        mode={documentDialog.mode}
        onClose={() => setDocumentDialog({ open: false, document: null, mode: 'create' })}
        onSubmit={handleDocumentSubmit}
      />

      {/* Upload Dialog */}
      <UploadDialog
        open={uploadDialog.open}
        onClose={() => {
          setUploadDialog({ open: false });
          navigate('/documents');
        }}
        onUpload={handleFileUpload}
      />

      {/* Preview Dialog */}
      <PreviewDialog
        open={previewDialog.open}
        document={previewDialog.document}
        onClose={() => {
          setPreviewDialog({ open: false, document: null });
          navigate('/documents');
        }}
      />

      {/* Delete Confirmation Dialog */}
      <Dialog
        open={deleteDialog.open}
        onClose={() => setDeleteDialog({ open: false, document: null })}
      >
        <DialogTitle>Delete Document</DialogTitle>
        <DialogContent>
          <Typography>
            Are you sure you want to delete document "{deleteDialog.document?.fileName || deleteDialog.document?.title}"?
            This action cannot be undone.
          </Typography>
        </DialogContent>
        <DialogActions>
          <Button onClick={() => setDeleteDialog({ open: false, document: null })}>
            Cancel
          </Button>
          <Button onClick={handleDeleteConfirm} color="error" variant="contained">
            Delete
          </Button>
        </DialogActions>
      </Dialog>

      {/* Snackbar for notifications */}
      <Snackbar
        open={snackbar.open}
        autoHideDuration={4000}
        onClose={() => setSnackbar({ ...snackbar, open: false })}
      >
        <Alert
          onClose={() => setSnackbar({ ...snackbar, open: false })}
          severity={snackbar.severity}
          sx={{ width: '100%' }}
        >
          {snackbar.message}
        </Alert>
      </Snackbar>
    </Box>
  );
};

// Document Form Dialog Component
const DocumentFormDialog = ({ open, document, mode, onClose, onSubmit }) => {
  const [formData, setFormData] = useState({
    title: '',
    description: '',
    type: 'other',
    category: '',
    status: 'draft',
  });

  const [errors, setErrors] = useState({});
  const [isSubmitting, setIsSubmitting] = useState(false);

  useEffect(() => {
    if (document && mode === 'edit') {
      setFormData({
        title: document.title || '',
        description: document.description || '',
        type: document.type || 'other',
        category: document.category || '',
        status: document.status || 'draft',
      });
    } else {
      setFormData({
        title: '',
        description: '',
        type: 'other',
        category: '',
        status: 'draft',
      });
    }
    setErrors({});
  }, [document, mode]);

  const handleChange = (field, value) => {
    setFormData(prev => ({ ...prev, [field]: value }));
    if (errors[field]) {
      setErrors(prev => ({ ...prev, [field]: '' }));
    }
  };

  const validateForm = () => {
    const newErrors = {};

    if (!formData.title.trim()) {
      newErrors.title = 'Title is required';
    }
    if (!formData.description.trim()) {
      newErrors.description = 'Description is required';
    }

    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  const handleSubmit = async () => {
    if (!validateForm()) return;

    setIsSubmitting(true);
    try {
      await onSubmit(formData);
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <Dialog open={open} onClose={onClose} maxWidth="sm" fullWidth>
      <DialogTitle>
        {mode === 'create' ? 'Create New Document' : 'Edit Document'}
      </DialogTitle>
      <DialogContent>
        <Grid container spacing={2} sx={{ mt: 1 }}>
          <Grid item xs={12}>
            <TextField
              fullWidth
              label="Title"
              value={formData.title}
              onChange={(e) => handleChange('title', e.target.value)}
              error={!!errors.title}
              helperText={errors.title}
            />
          </Grid>
          <Grid item xs={12}>
            <TextField
              fullWidth
              multiline
              rows={3}
              label="Description"
              value={formData.description}
              onChange={(e) => handleChange('description', e.target.value)}
              error={!!errors.description}
              helperText={errors.description}
            />
          </Grid>
          <Grid item xs={6}>
            <FormControl fullWidth>
              <InputLabel>Type</InputLabel>
              <Select
                value={formData.type}
                label="Type"
                onChange={(e) => handleChange('type', e.target.value)}
              >
                {Object.values(DOCUMENT_TYPE).map(type => (
                  <MenuItem key={type} value={type}>{type}</MenuItem>
                ))}
              </Select>
            </FormControl>
          </Grid>
          <Grid item xs={6}>
            <FormControl fullWidth>
              <InputLabel>Category</InputLabel>
              <Select
                value={formData.category}
                label="Category"
                onChange={(e) => handleChange('category', e.target.value)}
              >
                <MenuItem value="">Select Category</MenuItem>
                <MenuItem value="Administrative">Administrative</MenuItem>
                <MenuItem value="Financial">Financial</MenuItem>
                <MenuItem value="Legal">Legal</MenuItem>
                <MenuItem value="HR">HR</MenuItem>
                <MenuItem value="Operations">Operations</MenuItem>
              </Select>
            </FormControl>
          </Grid>
          <Grid item xs={12}>
            <FormControl fullWidth>
              <InputLabel>Status</InputLabel>
              <Select
                value={formData.status}
                label="Status"
                onChange={(e) => handleChange('status', e.target.value)}
              >
                {Object.values(DOCUMENT_STATUS).map(status => (
                  <MenuItem key={status} value={status}>{status}</MenuItem>
                ))}
              </Select>
            </FormControl>
          </Grid>
        </Grid>
      </DialogContent>
      <DialogActions>
        <Button onClick={onClose}>Cancel</Button>
        <Button
          onClick={handleSubmit}
          variant="contained"
          disabled={isSubmitting}
        >
          {isSubmitting ? 'Saving...' : (mode === 'create' ? 'Create' : 'Update')}
        </Button>
      </DialogActions>
    </Dialog>
  );
};

// Upload Dialog Component
const UploadDialog = ({ open, onClose, onUpload }) => {
  const [selectedFile, setSelectedFile] = useState(null);
  const [metadata, setMetadata] = useState({
    title: '',
    description: '',
    type: 'other',
    category: '',
  });
  const [isUploading, setIsUploading] = useState(false);

  const handleFileSelect = (event) => {
    const file = event.target.files[0];
    if (file) {
      setSelectedFile(file);
      // Auto-fill title if empty
      if (!metadata.title) {
        setMetadata(prev => ({
          ...prev,
          title: file.name.replace(/\.[^/.]+$/, '')
        }));
      }
    }
  };

  const handleMetadataChange = (field, value) => {
    setMetadata(prev => ({ ...prev, [field]: value }));
  };

  const handleUpload = async () => {
    if (!selectedFile) return;

    setIsUploading(true);
    try {
      await onUpload(selectedFile, metadata);
      setSelectedFile(null);
      setMetadata({ title: '', description: '', type: 'other', category: '' });
    } finally {
      setIsUploading(false);
    }
  };

  return (
    <Dialog open={open} onClose={onClose} maxWidth="sm" fullWidth>
      <DialogTitle>Upload Document</DialogTitle>
      <DialogContent>
        <Box sx={{ mb: 3 }}>
          <input
            accept=".pdf,.doc,.docx,.txt,.jpg,.jpeg,.png"
            style={{ display: 'none' }}
            id="file-upload"
            type="file"
            onChange={handleFileSelect}
          />
          <label htmlFor="file-upload">
            <Button
              variant="outlined"
              component="span"
              fullWidth
              sx={{ py: 3 }}
            >
              <UploadIcon sx={{ mr: 1 }} />
              {selectedFile ? selectedFile.name : 'Select File to Upload'}
            </Button>
          </label>
        </Box>

        {selectedFile && (
          <Grid container spacing={2}>
            <Grid item xs={12}>
              <TextField
                fullWidth
                label="Document Title"
                value={metadata.title}
                onChange={(e) => handleMetadataChange('title', e.target.value)}
              />
            </Grid>
            <Grid item xs={12}>
              <TextField
                fullWidth
                multiline
                rows={2}
                label="Description"
                value={metadata.description}
                onChange={(e) => handleMetadataChange('description', e.target.value)}
              />
            </Grid>
            <Grid item xs={6}>
              <FormControl fullWidth>
                <InputLabel>Type</InputLabel>
                <Select
                  value={metadata.type}
                  label="Type"
                  onChange={(e) => handleMetadataChange('type', e.target.value)}
                >
                  {Object.values(DOCUMENT_TYPE).map(type => (
                    <MenuItem key={type} value={type}>{type}</MenuItem>
                  ))}
                </Select>
              </FormControl>
            </Grid>
            <Grid item xs={6}>
              <FormControl fullWidth>
                <InputLabel>Category</InputLabel>
                <Select
                  value={metadata.category}
                  label="Category"
                  onChange={(e) => handleMetadataChange('category', e.target.value)}
                >
                  <MenuItem value="">Select Category</MenuItem>
                  <MenuItem value="Administrative">Administrative</MenuItem>
                  <MenuItem value="Financial">Financial</MenuItem>
                  <MenuItem value="Legal">Legal</MenuItem>
                  <MenuItem value="HR">HR</MenuItem>
                  <MenuItem value="Operations">Operations</MenuItem>
                </Select>
              </FormControl>
            </Grid>
          </Grid>
        )}
      </DialogContent>
      <DialogActions>
        <Button onClick={onClose}>Cancel</Button>
        <Button
          onClick={handleUpload}
          variant="contained"
          disabled={!selectedFile || isUploading}
        >
          {isUploading ? 'Uploading...' : 'Upload'}
        </Button>
      </DialogActions>
    </Dialog>
  );
};

// Preview Dialog Component
const PreviewDialog = ({ open, document, onClose }) => {
  if (!document) return null;

  return (
    <Dialog open={open} onClose={onClose} maxWidth="md" fullWidth>
      <DialogTitle>
        {document.fileName || document.title}
      </DialogTitle>
      <DialogContent>
        {document.fileType?.startsWith('image/') ? (
          <Box sx={{ textAlign: 'center' }}>
            <img
              src={document.fileUrl}
              alt={document.fileName}
              style={{ maxWidth: '100%', maxHeight: '400px' }}
            />
          </Box>
        ) : (
          <Box sx={{ height: 400, display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
            <Typography variant="body1" color="text.secondary">
              Preview not available for this file type.
            </Typography>
          </Box>
        )}

        <Box sx={{ mt: 3 }}>
          <Typography variant="h6" gutterBottom>Document Details</Typography>
          <Grid container spacing={2}>
            <Grid item xs={6}>
              <Typography variant="body2" color="text.secondary">Type</Typography>
              <Typography variant="body1">{document.type || 'Other'}</Typography>
            </Grid>
            <Grid item xs={6}>
              <Typography variant="body2" color="text.secondary">Category</Typography>
              <Typography variant="body1">{document.category || 'Uncategorized'}</Typography>
            </Grid>
            <Grid item xs={6}>
              <Typography variant="body2" color="text.secondary">Status</Typography>
              <Typography variant="body1">{document.status || 'Draft'}</Typography>
            </Grid>
            <Grid item xs={6}>
              <Typography variant="body2" color="text.secondary">Size</Typography>
              <Typography variant="body1">
                {document.fileSize ? `${(document.fileSize / 1024 / 1024).toFixed(2)} MB` : 'N/A'}
              </Typography>
            </Grid>
          </Grid>
        </Box>
      </DialogContent>
      <DialogActions>
        <Button onClick={onClose}>Close</Button>
        {document.fileUrl && (
          <Button
            variant="contained"
            onClick={() => window.open(document.fileUrl, '_blank')}
          >
            <DownloadIcon sx={{ mr: 1 }} />
            Download
          </Button>
        )}
      </DialogActions>
    </Dialog>
  );
};

export default Documents;