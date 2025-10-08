import express from 'express';
import multer from 'multer';
import cors from 'cors';
import path from 'path';
import { fileURLToPath } from 'url';
import fs from 'fs';
import dotenv from 'dotenv';

dotenv.config();

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const app = express();
const PORT = process.env.PORT || 3001;

// Middleware
app.use(cors({
  origin: ['http://localhost:3000', 'http://localhost:3001', 'http://localhost:3002', 'http://localhost:5173', 'http://127.0.0.1:3000', 'http://127.0.0.1:3001', 'http://127.0.0.1:3002'],
  credentials: true
}));
app.use(express.json());
app.use(express.urlencoded({ extended: true }));

// Create uploads directory if it doesn't exist
const uploadsDir = path.join(__dirname, 'uploads', 'documents');
if (!fs.existsSync(uploadsDir)) {
  fs.mkdirSync(uploadsDir, { recursive: true });
}

// Serve static files from uploads directory
app.use('/uploads', express.static(path.join(__dirname, 'uploads')));

// Configure multer for file uploads
const storage = multer.diskStorage({
  destination: (req, file, cb) => {
    cb(null, uploadsDir);
  },
  filename: (req, file, cb) => {
    // Create unique filename: userId_timestamp_originalName
    const userId = req.body.userId || 'anonymous';
    const timestamp = Date.now();
    const sanitizedFileName = file.originalname.replace(/[^a-zA-Z0-9.-]/g, '_');
    const filename = `${userId}_${timestamp}_${sanitizedFileName}`;
    cb(null, filename);
  }
});

// File filter to accept common document types
const fileFilter = (req, file, cb) => {
  const allowedTypes = [
    'application/pdf',
    'application/msword',
    'application/vnd.openxmlformats-officedocument.wordprocessingml.document',
    'application/vnd.ms-excel',
    'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet',
    'image/jpeg',
    'image/jpg',
    'image/png',
    'image/gif',
    'text/plain'
  ];

  if (allowedTypes.includes(file.mimetype)) {
    cb(null, true);
  } else {
    cb(new Error('Invalid file type. Allowed types: PDF, DOC, DOCX, XLS, XLSX, JPG, PNG, GIF, TXT'), false);
  }
};

const upload = multer({
  storage: storage,
  fileFilter: fileFilter,
  limits: {
    fileSize: 10 * 1024 * 1024 // 10MB limit
  }
});

// Routes

// Health check
app.get('/api/health', (req, res) => {
  res.json({ status: 'OK', message: 'Backend server is running' });
});

// Upload file
app.post('/api/upload', upload.single('file'), (req, res) => {
  try {
    if (!req.file) {
      return res.status(400).json({ error: 'No file uploaded' });
    }

    // Store metadata
    const metadata = {
      department: req.body.department || 'general',
      userId: req.body.userId || 'anonymous',
      uploadedBy: req.body.uploadedBy || 'unknown',
      shared: false,
      sharedWith: [],
      uploadedAt: new Date()
    };
    
    documentMetadata.set(req.file.filename, metadata);

    const fileUrl = `http://localhost:${PORT}/uploads/documents/${req.file.filename}`;
    
    res.json({
      success: true,
      file: {
        url: fileUrl,
        path: `documents/${req.file.filename}`,
        name: req.file.originalname,
        size: req.file.size,
        type: req.file.mimetype,
        filename: req.file.filename,
        ...metadata
      }
    });
  } catch (error) {
    console.error('Upload error:', error);
    res.status(500).json({ error: error.message });
  }
});

// Upload multiple files
app.post('/api/upload-multiple', upload.array('files', 10), (req, res) => {
  try {
    if (!req.files || req.files.length === 0) {
      return res.status(400).json({ error: 'No files uploaded' });
    }

    const metadata = {
      department: req.body.department || 'general',
      userId: req.body.userId || 'anonymous',
      uploadedBy: req.body.uploadedBy || 'unknown',
      shared: false,
      sharedWith: [],
      uploadedAt: new Date()
    };

    const files = req.files.map(file => {
      // Store metadata for each file
      documentMetadata.set(file.filename, metadata);
      
      return {
        url: `http://localhost:${PORT}/uploads/documents/${file.filename}`,
        path: `documents/${file.filename}`,
        name: file.originalname,
        size: file.size,
        type: file.mimetype,
        filename: file.filename,
        ...metadata
      };
    });

    res.json({
      success: true,
      files: files
    });
  } catch (error) {
    console.error('Upload error:', error);
    res.status(500).json({ error: error.message });
  }
});

// Get file info
app.get('/api/files/:filename', (req, res) => {
  try {
    const filename = req.params.filename;
    const filePath = path.join(uploadsDir, filename);

    if (!fs.existsSync(filePath)) {
      return res.status(404).json({ error: 'File not found' });
    }

    const stats = fs.statSync(filePath);
    const fileUrl = `http://localhost:${PORT}/uploads/documents/${filename}`;

    res.json({
      success: true,
      file: {
        url: fileUrl,
        path: `documents/${filename}`,
        name: filename,
        size: stats.size,
        createdAt: stats.birthtime,
        modifiedAt: stats.mtime
      }
    });
  } catch (error) {
    console.error('Get file error:', error);
    res.status(500).json({ error: error.message });
  }
});

// Delete file
app.delete('/api/files/:filename', (req, res) => {
  try {
    const filename = req.params.filename;
    const filePath = path.join(uploadsDir, filename);

    if (!fs.existsSync(filePath)) {
      return res.status(404).json({ error: 'File not found' });
    }

    fs.unlinkSync(filePath);

    res.json({
      success: true,
      message: 'File deleted successfully'
    });
  } catch (error) {
    console.error('Delete file error:', error);
    res.status(500).json({ error: error.message });
  }
});

// Simple in-memory storage for document metadata (in production, use a database)
let documentMetadata = new Map();

// List all files
app.get('/api/files', (req, res) => {
  try {
    const files = fs.readdirSync(uploadsDir);
    
    const fileList = files.map(filename => {
      const filePath = path.join(uploadsDir, filename);
      const stats = fs.statSync(filePath);
      const metadata = documentMetadata.get(filename) || {};
      
      return {
        url: `http://localhost:${PORT}/uploads/documents/${filename}`,
        path: `documents/${filename}`,
        name: filename.replace(/^[^_]*_[^_]*_/, ''), // Remove userId_timestamp_ prefix
        filename: filename,
        size: stats.size,
        type: path.extname(filename).toLowerCase().substring(1),
        createdAt: stats.birthtime,
        modifiedAt: stats.mtime,
        uploadDate: stats.birthtime,
        ...metadata
      };
    });

    res.json({
      success: true,
      files: fileList
    });
  } catch (error) {
    console.error('List files error:', error);
    res.status(500).json({ error: error.message });
  }
});

// Get documents with filtering
app.get('/api/documents', (req, res) => {
  try {
    const { department, shared, search } = req.query;
    const files = fs.readdirSync(uploadsDir);
    
    let fileList = files.map(filename => {
      const filePath = path.join(uploadsDir, filename);
      const stats = fs.statSync(filePath);
      const metadata = documentMetadata.get(filename) || {};
      
      return {
        url: `http://localhost:${PORT}/uploads/documents/${filename}`,
        path: `documents/${filename}`,
        name: filename.replace(/^[^_]*_[^_]*_/, ''), // Remove userId_timestamp_ prefix
        filename: filename,
        size: stats.size,
        type: path.extname(filename).toLowerCase().substring(1),
        uploadDate: stats.birthtime,
        department: metadata.department || 'general',
        shared: metadata.shared || false,
        sharedWith: metadata.sharedWith || [],
        uploadedBy: metadata.uploadedBy || 'unknown',
        ...metadata
      };
    });

    // Apply filters
    if (department) {
      fileList = fileList.filter(file => 
        file.department === department || 
        (file.sharedWith && file.sharedWith.includes(department))
      );
    }

    if (shared === 'true') {
      fileList = fileList.filter(file => file.shared);
    }

    if (search) {
      const searchLower = search.toLowerCase();
      fileList = fileList.filter(file => 
        file.name.toLowerCase().includes(searchLower) ||
        file.department.toLowerCase().includes(searchLower)
      );
    }

    res.json({
      success: true,
      documents: fileList
    });
  } catch (error) {
    console.error('Get documents error:', error);
    res.status(500).json({ error: error.message });
  }
});

// Search documents
app.get('/api/documents/search', (req, res) => {
  try {
    const { query, department } = req.query;
    
    if (!query) {
      return res.status(400).json({ error: 'Search query is required' });
    }

    const files = fs.readdirSync(uploadsDir);
    const searchLower = query.toLowerCase();
    
    let fileList = files
      .map(filename => {
        const filePath = path.join(uploadsDir, filename);
        const stats = fs.statSync(filePath);
        const metadata = documentMetadata.get(filename) || {};
        
        return {
          url: `http://localhost:${PORT}/uploads/documents/${filename}`,
          path: `documents/${filename}`,
          name: filename.replace(/^[^_]*_[^_]*_/, ''),
          filename: filename,
          size: stats.size,
          type: path.extname(filename).toLowerCase().substring(1),
          uploadDate: stats.birthtime,
          department: metadata.department || 'general',
          shared: metadata.shared || false,
          sharedWith: metadata.sharedWith || [],
          ...metadata
        };
      })
      .filter(file => 
        file.name.toLowerCase().includes(searchLower) ||
        file.department.toLowerCase().includes(searchLower) ||
        file.type.toLowerCase().includes(searchLower)
      );

    if (department) {
      fileList = fileList.filter(file => 
        file.department === department || 
        (file.sharedWith && file.sharedWith.includes(department))
      );
    }

    res.json({
      success: true,
      documents: fileList
    });
  } catch (error) {
    console.error('Search documents error:', error);
    res.status(500).json({ error: error.message });
  }
});

// Get document metadata
app.get('/api/documents/:filename/metadata', (req, res) => {
  try {
    const filename = req.params.filename;
    const filePath = path.join(uploadsDir, filename);

    if (!fs.existsSync(filePath)) {
      return res.status(404).json({ error: 'Document not found' });
    }

    const stats = fs.statSync(filePath);
    const metadata = documentMetadata.get(filename) || {};

    res.json({
      success: true,
      metadata: {
        filename,
        name: filename.replace(/^[^_]*_[^_]*_/, ''),
        size: stats.size,
        type: path.extname(filename).toLowerCase().substring(1),
        uploadDate: stats.birthtime,
        modifiedDate: stats.mtime,
        ...metadata
      }
    });
  } catch (error) {
    console.error('Get metadata error:', error);
    res.status(500).json({ error: error.message });
  }
});

// Share document
app.post('/api/documents/:filename/share', (req, res) => {
  try {
    const filename = req.params.filename;
    const { departments } = req.body;
    const filePath = path.join(uploadsDir, filename);

    if (!fs.existsSync(filePath)) {
      return res.status(404).json({ error: 'Document not found' });
    }

    if (!departments || !Array.isArray(departments)) {
      return res.status(400).json({ error: 'Departments array is required' });
    }

    // Update metadata
    const currentMetadata = documentMetadata.get(filename) || {};
    const updatedMetadata = {
      ...currentMetadata,
      shared: true,
      sharedWith: [...(currentMetadata.sharedWith || []), ...departments],
      sharedAt: new Date()
    };

    // Remove duplicates
    updatedMetadata.sharedWith = [...new Set(updatedMetadata.sharedWith)];
    
    documentMetadata.set(filename, updatedMetadata);

    res.json({
      success: true,
      message: 'Document shared successfully',
      sharedWith: updatedMetadata.sharedWith
    });
  } catch (error) {
    console.error('Share document error:', error);
    res.status(500).json({ error: error.message });
  }
});

// Delete document
app.delete('/api/documents/:filename', (req, res) => {
  try {
    const filename = req.params.filename;
    const filePath = path.join(uploadsDir, filename);

    if (!fs.existsSync(filePath)) {
      return res.status(404).json({ error: 'Document not found' });
    }

    fs.unlinkSync(filePath);
    documentMetadata.delete(filename);

    res.json({
      success: true,
      message: 'Document deleted successfully'
    });
  } catch (error) {
    console.error('Delete document error:', error);
    res.status(500).json({ error: error.message });
  }
});

// Error handling middleware
app.use((error, req, res, next) => {
  if (error instanceof multer.MulterError) {
    if (error.code === 'LIMIT_FILE_SIZE') {
      return res.status(400).json({ error: 'File size too large. Maximum size is 10MB' });
    }
    return res.status(400).json({ error: error.message });
  }
  
  res.status(500).json({ error: error.message });
});

// Start server
app.listen(PORT, () => {
  console.log(`✅ Backend server running on http://localhost:${PORT}`);
  console.log(`📁 Files will be stored in: ${uploadsDir}`);
  console.log(`🌐 File access URL: http://localhost:${PORT}/uploads/documents/`);
});
