import React, { useState, useEffect } from 'react';
import {
  Box,
  Card,
  CardContent,
  Typography,
  Button,
  Dialog,
  DialogTitle,
  DialogContent,
  DialogActions,
  TextField,
  IconButton,
  List,
  ListItem,
  ListItemText,
  ListItemSecondaryAction,
  Chip,
  Alert,
  LinearProgress,
  FormControl,
  InputLabel,
  Select,
  MenuItem,
  Checkbox,
  FormControlLabel,
  Grid,
  Divider,
} from '@mui/material';
import {
  CloudUpload as UploadIcon,
  GetApp as DownloadIcon,
  Share as ShareIcon,
  Delete as DeleteIcon,
  Visibility as ViewIcon,
  Search as SearchIcon,
  Add as AddIcon,
  Close as CloseIcon,
} from '@mui/icons-material';
import { documentService } from '../../services/documentService';

const DocumentManager = ({ department, userRole = 'staff' }) => {
  const [documents, setDocuments] = useState([]);
  const [loading, setLoading] = useState(false);
  const [uploadDialog, setUploadDialog] = useState(false);
  const [shareDialog, setShareDialog] = useState(false);
  const [selectedFile, setSelectedFile] = useState(null);
  const [uploadFiles, setUploadFiles] = useState([]);
  const [searchQuery, setSearchQuery] = useState('');
  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');
  const [selectedDepartments, setSelectedDepartments] = useState([]);
  const [documentToShare, setDocumentToShare] = useState(null);

  const departments = [
    { value: 'captain-office', label: 'Captain Office' },
    { value: 'secretary-office', label: 'Secretary Office' },
    { value: 'treasurer-office', label: 'Treasurer Office' },
    { value: 'tanod-office', label: 'Tanod Office' },
    { value: 'health-station', label: 'Health Station' },
    { value: 'social-services', label: 'Social Services' },
    { value: 'emergency-response', label: 'Emergency Response' },
    { value: 'public-works', label: 'Public Works' },
    { value: 'agriculture', label: 'Agriculture' },
    { value: 'education', label: 'Education' },
    { value: 'youth-sports', label: 'Youth and Sports' },
    { value: 'senior-citizen', label: 'Senior Citizen Affairs' },
  ];

  useEffect(() => {
    loadDocuments();
  }, [department, searchQuery]);

  const loadDocuments = async () => {
    try {
      setLoading(true);
      const filters = department ? { department } : {};
      
      let result;
      if (searchQuery) {
        result = await documentService.searchDocuments(searchQuery, filters);
      } else {
        result = await documentService.getDocuments(filters);
      }
      
      setDocuments(result.documents || []);
    } catch (error) {
      setError('Failed to load documents: ' + error.message);
    } finally {
      setLoading(false);
    }
  };

  const handleFileUpload = async () => {
    if (!uploadFiles.length) {
      setError('Please select files to upload');
      return;
    }

    try {
      setLoading(true);
      const metadata = {
        department: department || 'general',
        userId: 'current-user', // This should come from auth context
        uploadedBy: userRole,
      };

      if (uploadFiles.length === 1) {
        await documentService.uploadFile(uploadFiles[0], metadata);
      } else {
        await documentService.uploadFiles(uploadFiles, metadata);
      }

      setSuccess('Files uploaded successfully!');
      setUploadDialog(false);
      setUploadFiles([]);
      loadDocuments();
    } catch (error) {
      setError('Upload failed: ' + error.message);
    } finally {
      setLoading(false);
    }
  };

  const handleDownload = async (filename) => {
    try {
      await documentService.downloadDocument(filename);
      setSuccess('File downloaded successfully!');
    } catch (error) {
      setError('Download failed: ' + error.message);
    }
  };

  const handleDelete = async (filename) => {
    if (!window.confirm('Are you sure you want to delete this document?')) {
      return;
    }

    try {
      await documentService.deleteDocument(filename);
      setSuccess('Document deleted successfully!');
      loadDocuments();
    } catch (error) {
      setError('Delete failed: ' + error.message);
    }
  };

  const handleShare = async () => {
    if (!selectedDepartments.length) {
      setError('Please select departments to share with');
      return;
    }

    try {
      await documentService.shareDocument(documentToShare.filename, selectedDepartments);
      setSuccess('Document shared successfully!');
      setShareDialog(false);
      setSelectedDepartments([]);
      setDocumentToShare(null);
    } catch (error) {
      setError('Share failed: ' + error.message);
    }
  };

  const openShareDialog = (document) => {
    setDocumentToShare(document);
    setShareDialog(true);
  };

  const formatFileSize = (bytes) => {
    if (bytes === 0) return '0 Bytes';
    const k = 1024;
    const sizes = ['Bytes', 'KB', 'MB', 'GB'];
    const i = Math.floor(Math.log(bytes) / Math.log(k));
    return parseFloat((bytes / Math.pow(k, i)).toFixed(2)) + ' ' + sizes[i];
  };

  const getFileIcon = (filename) => {
    const extension = filename.split('.').pop().toLowerCase();
    switch (extension) {
      case 'pdf':
        return '📄';
      case 'doc':
      case 'docx':
        return '📝';
      case 'xls':
      case 'xlsx':
        return '📊';
      case 'ppt':
      case 'pptx':
        return '📋';
      case 'jpg':
      case 'jpeg':
      case 'png':
      case 'gif':
        return '🖼️';
      default:
        return '📁';
    }
  };

  return (
    <Box>
      {/* Header */}
      <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', mb: 3 }}>
        <Typography variant="h5">Document Manager</Typography>
        <Button
          variant="contained"
          startIcon={<UploadIcon />}
          onClick={() => setUploadDialog(true)}
          disabled={loading}
        >
          Upload Documents
        </Button>
      </Box>

      {/* Search */}
      <Box sx={{ display: 'flex', gap: 2, mb: 3 }}>
        <TextField
          fullWidth
          label="Search documents"
          value={searchQuery}
          onChange={(e) => setSearchQuery(e.target.value)}
          InputProps={{
            endAdornment: (
              <IconButton>
                <SearchIcon />
              </IconButton>
            ),
          }}
        />
      </Box>

      {/* Alerts */}
      {error && (
        <Alert severity="error" sx={{ mb: 2 }} onClose={() => setError('')}>
          {error}
        </Alert>
      )}
      {success && (
        <Alert severity="success" sx={{ mb: 2 }} onClose={() => setSuccess('')}>
          {success}
        </Alert>
      )}

      {/* Loading */}
      {loading && <LinearProgress sx={{ mb: 2 }} />}

      {/* Documents List */}
      <Card>
        <CardContent>
          <Typography variant="h6" gutterBottom>
            Documents {department && `- ${departments.find(d => d.value === department)?.label || department}`}
          </Typography>
          
          {documents.length === 0 ? (
            <Typography color="textSecondary">No documents found</Typography>
          ) : (
            <List>
              {documents.map((doc, index) => (
                <ListItem key={index} divider>
                  <ListItemText
                    primary={
                      <Box sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
                        <span>{getFileIcon(doc.name)}</span>
                        <Typography variant="subtitle1">{doc.name}</Typography>
                        {doc.shared && <Chip label="Shared" size="small" color="primary" />}
                      </Box>
                    }
                    secondary={
                      <Box>
                        <Typography variant="body2" color="textSecondary">
                          Size: {formatFileSize(doc.size)} • Type: {doc.type}
                        </Typography>
                        <Typography variant="body2" color="textSecondary">
                          Department: {doc.department} • Uploaded: {new Date(doc.uploadDate).toLocaleDateString()}
                        </Typography>
                      </Box>
                    }
                  />
                  <ListItemSecondaryAction>
                    <Box sx={{ display: 'flex', gap: 1 }}>
                      <IconButton
                        size="small"
                        onClick={() => window.open(documentService.getPreviewUrl(doc.filename), '_blank')}
                        title="View"
                      >
                        <ViewIcon />
                      </IconButton>
                      <IconButton
                        size="small"
                        onClick={() => handleDownload(doc.filename)}
                        title="Download"
                      >
                        <DownloadIcon />
                      </IconButton>
                      <IconButton
                        size="small"
                        onClick={() => openShareDialog(doc)}
                        title="Share"
                      >
                        <ShareIcon />
                      </IconButton>
                      {userRole === 'admin' && (
                        <IconButton
                          size="small"
                          onClick={() => handleDelete(doc.filename)}
                          title="Delete"
                          color="error"
                        >
                          <DeleteIcon />
                        </IconButton>
                      )}
                    </Box>
                  </ListItemSecondaryAction>
                </ListItem>
              ))}
            </List>
          )}
        </CardContent>
      </Card>

      {/* Upload Dialog */}
      <Dialog open={uploadDialog} onClose={() => setUploadDialog(false)} maxWidth="sm" fullWidth>
        <DialogTitle>Upload Documents</DialogTitle>
        <DialogContent>
          <input
            type="file"
            multiple
            onChange={(e) => setUploadFiles(Array.from(e.target.files))}
            style={{ width: '100%', padding: '10px', marginTop: '10px' }}
          />
          {uploadFiles.length > 0 && (
            <Box sx={{ mt: 2 }}>
              <Typography variant="subtitle2">Selected Files:</Typography>
              {uploadFiles.map((file, index) => (
                <Typography key={index} variant="body2" color="textSecondary">
                  • {file.name} ({formatFileSize(file.size)})
                </Typography>
              ))}
            </Box>
          )}
        </DialogContent>
        <DialogActions>
          <Button onClick={() => setUploadDialog(false)}>Cancel</Button>
          <Button onClick={handleFileUpload} variant="contained" disabled={loading || !uploadFiles.length}>
            Upload
          </Button>
        </DialogActions>
      </Dialog>

      {/* Share Dialog */}
      <Dialog open={shareDialog} onClose={() => setShareDialog(false)} maxWidth="sm" fullWidth>
        <DialogTitle>Share Document</DialogTitle>
        <DialogContent>
          {documentToShare && (
            <Box sx={{ mb: 2 }}>
              <Typography variant="subtitle1">Sharing: {documentToShare.name}</Typography>
              <Divider sx={{ my: 2 }} />
              <Typography variant="subtitle2">Select Departments:</Typography>
              <Grid container spacing={1} sx={{ mt: 1 }}>
                {departments
                  .filter(dept => dept.value !== department)
                  .map((dept) => (
                    <Grid item xs={12} sm={6} key={dept.value}>
                      <FormControlLabel
                        control={
                          <Checkbox
                            checked={selectedDepartments.includes(dept.value)}
                            onChange={(e) => {
                              if (e.target.checked) {
                                setSelectedDepartments([...selectedDepartments, dept.value]);
                              } else {
                                setSelectedDepartments(selectedDepartments.filter(d => d !== dept.value));
                              }
                            }}
                          />
                        }
                        label={dept.label}
                      />
                    </Grid>
                  ))}
              </Grid>
            </Box>
          )}
        </DialogContent>
        <DialogActions>
          <Button onClick={() => setShareDialog(false)}>Cancel</Button>
          <Button onClick={handleShare} variant="contained" disabled={!selectedDepartments.length}>
            Share
          </Button>
        </DialogActions>
      </Dialog>
    </Box>
  );
};

export default DocumentManager;