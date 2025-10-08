# Backend Server for OMS File Storage

## Overview
This backend server handles file uploads and storage locally instead of using Firebase Storage.

## Features
- ✅ File upload (single and multiple)
- ✅ File download
- ✅ File deletion
- ✅ File listing
- ✅ CORS enabled for localhost
- ✅ 10MB file size limit
- ✅ Support for PDF, DOC, DOCX, XLS, XLSX, images, and text files

## Installation

```bash
cd backend
npm install
```

## Running the Server

### Development (with auto-reload)
```bash
npm run dev
```

### Production
```bash
npm start
```

The server will start on http://localhost:3001

## API Endpoints

### 1. Health Check
```
GET /api/health
```
Response:
```json
{
  "status": "OK",
  "message": "Backend server is running"
}
```

### 2. Upload Single File
```
POST /api/upload
Content-Type: multipart/form-data

Body:
- file: [file]
- userId: [string] (optional)
```
Response:
```json
{
  "success": true,
  "file": {
    "url": "http://localhost:3001/uploads/documents/filename.pdf",
    "path": "documents/filename.pdf",
    "name": "original-name.pdf",
    "size": 12345,
    "type": "application/pdf",
    "filename": "userId_timestamp_filename.pdf"
  }
}
```

### 3. Upload Multiple Files
```
POST /api/upload-multiple
Content-Type: multipart/form-data

Body:
- files: [file array]
- userId: [string] (optional)
```

### 4. Get File Info
```
GET /api/files/:filename
```

### 5. Delete File
```
DELETE /api/files/:filename
```

### 6. List All Files
```
GET /api/files
```

## File Storage
Files are stored in: `backend/uploads/documents/`

File naming format: `userId_timestamp_originalFileName`

## Security
- File type validation
- File size limit (10MB)
- CORS protection
- Sanitized filenames

## Allowed File Types
- PDF (.pdf)
- Word (.doc, .docx)
- Excel (.xls, .xlsx)
- Images (.jpg, .jpeg, .png, .gif)
- Text (.txt)
