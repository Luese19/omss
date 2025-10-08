# Local Backend File Storage Implementation

## Overview
This project now uses a **local Node.js/Express backend** for file storage instead of Firebase Storage, eliminating CORS issues and payment requirements.

## Architecture

```
Frontend (React + Vite) → Backend API (Express) → Local File System
         Port: 3002            Port: 3001         /backend/uploads/
```

## What Changed

### ✅ Added
1. **Backend Server** (`/backend/`)
   - Express server with file upload API
   - Multer for handling multipart/form-data
   - Local file storage in `/backend/uploads/documents/`
   - CORS enabled for localhost

2. **Local Storage API** (`/src/services/localStorageAPI.js`)
   - Upload single/multiple files
   - Delete files
   - Get file info
   - List all files
   - Progress tracking

3. **Updated Frontend**
   - `firebaseAPI.js` now uses `localStorageAPI` instead of Firebase Storage
   - Documents are stored locally but metadata still goes to Firestore

### 🔄 Unchanged
- Firebase Authentication (still used)
- Firestore Database (still used for metadata)
- All React components (no changes needed)
- User authentication flow

## Setup & Installation

### 1. Install Backend Dependencies
```bash
cd backend
npm install
```

### 2. Start Both Servers

**Option A: Use the startup script (Recommended)**
```powershell
.\start-servers.ps1
```

**Option B: Manual start**

Terminal 1 - Backend:
```bash
cd backend
npm start
```

Terminal 2 - Frontend:
```bash
cd dilg-san-juan-oms
npm run dev
```

### 3. Verify Setup

1. Backend should be running on: http://localhost:3001
2. Frontend should be running on: http://localhost:3002
3. Test health check: http://localhost:3001/api/health

## File Upload Flow

1. **User uploads file** in frontend
2. **Frontend sends** file to `POST /api/upload`
3. **Backend saves** file to `/backend/uploads/documents/`
4. **Backend returns** file URL and metadata
5. **Frontend stores** metadata in Firestore
6. **File accessible** at `http://localhost:3001/uploads/documents/{filename}`

## API Endpoints

### Backend API

- `GET  /api/health` - Health check
- `POST /api/upload` - Upload single file
- `POST /api/upload-multiple` - Upload multiple files
- `GET  /api/files/:filename` - Get file info
- `DELETE /api/files/:filename` - Delete file
- `GET  /api/files` - List all files

### File Naming Convention
Files are stored as: `{userId}_{timestamp}_{originalFileName}`

Example: `MO5e1kVK1KgCD8qeoR0ZEaD9zzq1_1759821253034_document.pdf`

## Features

### ✅ Advantages
- **No CORS issues** - Backend and frontend communicate directly
- **No payment required** - Completely free local storage
- **Fast uploads** - Local network speeds
- **Full control** - Direct access to uploaded files
- **No quotas** - Limited only by disk space
- **Easy debugging** - Files visible in `/backend/uploads/`

### ⚠️ Limitations
- Files stored locally (not cloud-based)
- Need to backup `/backend/uploads/` directory
- Backend server must be running
- Files not accessible if server is down

### 📁 File Storage Location
```
D:\OMS\backend\uploads\documents\
```

## Security Features

- File type validation (PDF, DOC, DOCX, XLS, XLSX, images, TXT)
- File size limit: 10MB
- Filename sanitization
- CORS protection
- User ID tracking

## Troubleshooting

### Upload fails with "Failed to fetch"
**Solution:** Make sure backend server is running
```bash
cd backend
npm start
```

### Port 3001 already in use
**Solution:** Change port in `/backend/.env`
```
PORT=3005
```
Then update frontend `.env`:
```
VITE_BACKEND_URL=http://localhost:3005
```

### Files not appearing
**Solution:** Check backend console for errors and verify uploads directory exists

## Development Workflow

1. **Start backend:** `cd backend && npm start`
2. **Start frontend:** `cd dilg-san-juan-oms && npm run dev`
3. **Upload files** through the application
4. **Check files** in `backend/uploads/documents/`

## Production Deployment

For production, consider:
1. Using cloud storage (AWS S3, Azure Blob, Google Cloud Storage)
2. Or deploying backend with persistent storage
3. Adding authentication to backend endpoints
4. Implementing file compression
5. Adding virus scanning

## Backup Strategy

To backup uploaded files:
```powershell
# Copy uploads folder
Copy-Item -Path "D:\OMS\backend\uploads" -Destination "D:\Backups\oms-uploads-$(Get-Date -Format 'yyyy-MM-dd')" -Recurse
```

## Migration from Firebase Storage

If you had files in Firebase Storage:
1. Download files from Firebase Console
2. Place them in `/backend/uploads/documents/`
3. Update Firestore document metadata with new URLs

---

**Ready to use!** Start the servers and upload documents without CORS errors! 🎉
