# 🚀 OMS Dokploy Deployment Guide

## Overview

This guide will walk you through deploying your Online Management System (OMS) to Dokploy - a self-hosted Platform-as-a-Service that will run your full-stack application with zero modifications.

### What We're Deploying
- **Frontend**: React/Vite application (`/oms`)
- **Backend**: Express.js API server (`/backend`)
- **File Storage**: Local file upload system
- **Firebase Integration**: Authentication and database

## Prerequisites

### 1. Server Requirements
- **VPS/Cloud Server** (minimum 2GB RAM, 1 CPU, 20GB storage)
  - DigitalOcean ($12/month)
  - Linode ($12/month)
  - Vultr ($12/month)
  - AWS EC2 t3.small
  - Hetzner ($5/month)

### 2. Domain (Optional but Recommended)
- Domain name for your application
- DNS access to configure A records

### 3. Git Repository
- Your project pushed to GitHub, GitLab, or Bitbucket
- Repository must be accessible (public or with deploy keys)

### 4. Local Requirements
- Git installed
- SSH key for server access

## 📋 Current Project Analysis

Your OMS project structure:
```
OMS/
├── backend/           # Express.js API (Port 3001)
├── oms/              # React frontend (Port 3000)
├── package.json      # Root dependencies
└── start-servers.ps1 # Local development script
```

**Key Features to Preserve:**
- ✅ File upload to local storage
- ✅ Firebase authentication
- ✅ Express API endpoints
- ✅ React frontend with Vite
- ✅ CORS configuration
- ✅ Environment variables

## 🏗️ Phase 1: Prepare Your Project

### Step 1: Create Docker Configuration Files

I've created the necessary Docker files for you:

#### 1. Backend Dockerfile (`/backend/Dockerfile`)
```dockerfile
FROM node:18-alpine
WORKDIR /app
COPY package*.json ./
RUN npm ci --only=production
COPY . .
RUN mkdir -p uploads/documents
EXPOSE 3001
CMD ["npm", "start"]
```

#### 2. Frontend Dockerfile (`/oms/Dockerfile`)
```dockerfile
FROM node:18-alpine AS builder
WORKDIR /app
COPY package*.json ./
RUN npm ci
COPY . .
RUN npm run build

FROM nginx:alpine
COPY --from=builder /app/dist /usr/share/nginx/html
COPY nginx.conf /etc/nginx/conf.d/default.conf
EXPOSE 80
CMD ["nginx", "-g", "daemon off;"]
```

#### 3. Docker Compose (`/docker-compose.yml`)
```yaml
version: '3.8'
services:
  backend:
    build: ./backend
    ports:
      - "3001:3001"
    environment:
      - NODE_ENV=production
    volumes:
      - ./backend/uploads:/app/uploads
    networks:
      - oms-network

  frontend:
    build: ./oms
    ports:
      - "80:80"
    depends_on:
      - backend
    networks:
      - oms-network

networks:
  oms-network:
    driver: bridge
```

### Step 2: Environment Configuration

Copy `/backend/.env.example` to `/backend/.env` and update with your values:

```bash
NODE_ENV=production
PORT=3001

# Update with your Firebase config
FIREBASE_API_KEY=your_actual_key
FIREBASE_AUTH_DOMAIN=your_project.firebaseapp.com
FIREBASE_PROJECT_ID=your_project_id
# ... other Firebase settings

# Update CORS for your domain
CORS_ORIGINS=https://your-domain.com
```

### Step 3: Update CORS Configuration

Update your backend CORS settings to include your production domain:

```javascript
// In backend/server.js, update CORS origins:
app.use(cors({
  origin: [
    'http://localhost:3000',
    'https://your-domain.com',  // Add your production domain
    process.env.FRONTEND_URL    // From environment variable
  ],
  credentials: true
}));
```

### Step 4: Push to Git Repository

```bash
# Add all new files
git add .
git commit -m "Add Docker configuration for Dokploy deployment"
git push origin main
```

## 🖥️ Phase 2: Server Setup and Dokploy Installation

### Step 1: Purchase and Configure VPS

#### Recommended Providers:
- **DigitalOcean**: Create droplet with Ubuntu 22.04 LTS (2GB RAM minimum)
- **Linode**: Create Linode with Ubuntu 22.04 LTS  
- **Vultr**: Create server with Ubuntu 22.04 LTS
- **Hetzner**: Most cost-effective option

#### Server Specifications:
```
OS: Ubuntu 22.04 LTS
RAM: 2GB minimum (4GB recommended)
CPU: 1 vCPU minimum
Storage: 25GB SSD
```

### Step 2: Connect to Your Server

```bash
# SSH into your server (replace with your server IP)
ssh root@your_server_ip

# Update system packages
apt update && apt upgrade -y

# Install required packages
apt install -y curl wget git
```

### Step 3: Install Dokploy

```bash
# Download and run Dokploy installation script
curl -sSL https://dokploy.com/install.sh | sh

# The installation will:
# 1. Install Docker and Docker Compose
# 2. Set up Dokploy
# 3. Configure firewall rules
# 4. Start Dokploy service
```

### Step 4: Initial Dokploy Setup

1. **Access Dokploy Dashboard**:
   ```
   https://your_server_ip:3000
   ```

2. **Complete Initial Setup**:
   - Create admin account
   - Set up SSL certificate (Let's Encrypt)
   - Configure domain (if you have one)

3. **Firewall Configuration**:
   ```bash
   # Allow necessary ports
   ufw allow 22    # SSH
   ufw allow 80    # HTTP
   ufw allow 443   # HTTPS
   ufw allow 3000  # Dokploy dashboard
   ufw enable
   ```

### Step 5: Domain Configuration (Optional)

If you have a domain name:

1. **Add A Record**:
   ```
   Type: A
   Name: @ (or subdomain)
   Value: your_server_ip
   TTL: 300
   ```

2. **Add CNAME for www**:
   ```
   Type: CNAME
   Name: www
   Value: your_domain.com
   TTL: 300
   ```

## 🚀 Phase 3: Deploy Your OMS Application

### Step 1: Create New Application in Dokploy

1. **Login to Dokploy Dashboard**:
   - Navigate to `https://your_domain.com:3000` or `https://your_server_ip:3000`
   - Login with your admin credentials

2. **Create New Project**:
   - Click "Create Project"
   - Name: `oms-management-system`
   - Description: `Online Management System for Barangay San Pedro Pateros`

3. **Add Application**:
   - Click "Add Application"
   - Select "Docker Compose"
   - Name: `oms-app`

### Step 2: Configure Git Repository

1. **Connect Repository**:
   ```
   Repository URL: https://github.com/yourusername/your-oms-repo
   Branch: main
   Build Path: / (root directory)
   ```

2. **Build Configuration**:
   ```
   Build Type: Docker Compose
   Dockerfile Path: docker-compose.yml
   Build Context: .
   ```

### Step 3: Environment Variables Setup

Add these environment variables in Dokploy:

```bash
# Backend Environment Variables
NODE_ENV=production
PORT=3001

# Firebase Configuration (replace with your actual values)
FIREBASE_API_KEY=your_firebase_api_key
FIREBASE_AUTH_DOMAIN=your_project.firebaseapp.com
FIREBASE_PROJECT_ID=your_project_id
FIREBASE_STORAGE_BUCKET=your_project.appspot.com
FIREBASE_MESSAGING_SENDER_ID=your_sender_id
FIREBASE_APP_ID=your_app_id

# CORS Configuration
CORS_ORIGINS=https://your_domain.com,http://localhost:3000

# File Upload Settings
MAX_FILE_SIZE=10485760
ALLOWED_FILE_TYPES=pdf,doc,docx,txt,png,jpg,jpeg
```

### Step 4: Domain and SSL Configuration

1. **Add Domain**:
   - In application settings, click "Domains"
   - Add your domain: `your-domain.com`
   - Add www subdomain: `www.your-domain.com`

2. **SSL Certificate**:
   - Enable "Generate SSL Certificate"
   - Select "Let's Encrypt"
   - Dokploy will automatically generate and renew certificates

### Step 5: Storage Configuration

1. **Create Volume for File Uploads**:
   ```
   Volume Name: oms-uploads
   Mount Path: /app/uploads
   Host Path: /var/dokploy/volumes/oms-uploads
   ```

2. **Backup Configuration**:
   - Enable automatic backups for uploaded files
   - Set backup schedule (daily recommended)

### Step 6: Deploy Application

1. **Trigger Deployment**:
   - Click "Deploy" button
   - Monitor deployment logs in real-time
   - Wait for successful deployment

2. **Verify Deployment**:
   ```bash
   # Check if containers are running
   docker ps

   # Check application logs
   docker logs oms-frontend
   docker logs oms-backend
   ```

### Step 7: Post-Deployment Configuration

1. **Test Application**:
   - Visit `https://your-domain.com`
   - Test login functionality
   - Test file upload feature
   - Verify all pages load correctly

2. **Monitor Performance**:
   - Check Dokploy monitoring dashboard
   - Set up alerts for downtime
   - Monitor resource usage

## 🔧 Phase 4: Troubleshooting and Maintenance

### Common Issues and Solutions

#### Issue 1: Deployment Fails During Build

**Symptoms**: Build process fails, containers don't start

**Solutions**:
```bash
# Check Docker logs
docker logs dokploy-app

# Verify Docker Compose syntax
docker-compose config

# Check available disk space
df -h

# Check available memory
free -h
```

#### Issue 2: Frontend Can't Connect to Backend

**Symptoms**: API calls fail, CORS errors in browser console

**Solutions**:
1. **Check CORS Configuration**:
   ```javascript
   // In backend/server.js
   app.use(cors({
     origin: ['https://your-domain.com'],
     credentials: true
   }));
   ```

2. **Verify Network Configuration**:
   ```bash
   # Check if containers can communicate
   docker exec oms-frontend ping backend
   ```

3. **Update API Endpoints** in frontend to use absolute URLs

#### Issue 3: File Uploads Not Working

**Symptoms**: File upload fails, 404 errors on upload endpoints

**Solutions**:
1. **Check Volume Mounts**:
   ```bash
   # Verify upload directory exists
   docker exec oms-backend ls -la /app/uploads
   ```

2. **Check Permissions**:
   ```bash
   # Fix upload directory permissions
   docker exec oms-backend chmod -R 755 /app/uploads
   ```

3. **Verify Nginx Proxy Configuration** in frontend container

#### Issue 4: SSL Certificate Issues

**Symptoms**: HTTPS not working, certificate errors

**Solutions**:
1. **Verify DNS Configuration**:
   ```bash
   # Check if domain points to your server
   nslookup your-domain.com
   ```

2. **Regenerate SSL Certificate**:
   - In Dokploy dashboard, go to Domains
   - Click "Regenerate Certificate"

3. **Check Firewall**:
   ```bash
   # Ensure ports 80 and 443 are open
   ufw status
   ```

### Maintenance Tasks

#### Daily Monitoring

1. **Check Application Status**:
   ```bash
   # View container status
   docker ps

   # Check resource usage
   docker stats

   # Monitor logs
   docker logs -f oms-backend
   docker logs -f oms-frontend
   ```

2. **Monitor Storage**:
   ```bash
   # Check disk usage
   df -h

   # Check upload directory size
   du -sh /var/dokploy/volumes/oms-uploads
   ```

#### Weekly Tasks

1. **Update System Packages**:
   ```bash
   apt update && apt upgrade -y
   ```

2. **Clean Docker Images**:
   ```bash
   docker system prune -f
   docker image prune -f
   ```

3. **Backup Database and Files**:
   ```bash
   # Backup upload files
   tar -czf oms-uploads-backup-$(date +%Y%m%d).tar.gz /var/dokploy/volumes/oms-uploads

   # Upload to cloud storage (optional)
   ```

#### Monthly Tasks

1. **Security Updates**:
   - Update Dokploy to latest version
   - Review and update dependencies
   - Check for Firebase security updates

2. **Performance Review**:
   - Monitor server resources
   - Optimize images and containers if needed
   - Review application performance metrics

### Scaling Your Application

#### Horizontal Scaling

If your application grows, consider:

1. **Load Balancer Setup**:
   ```bash
   # Add multiple backend instances
   docker-compose scale backend=3
   ```

2. **Database Separation**:
   - Move from Firebase to dedicated PostgreSQL
   - Set up database replication

3. **CDN for Static Assets**:
   - Use Cloudflare or AWS CloudFront
   - Serve images and documents from CDN

#### Vertical Scaling

1. **Upgrade Server Resources**:
   - Increase RAM (4GB → 8GB)
   - Add more CPU cores
   - Upgrade to SSD storage

2. **Optimize Docker Images**:
   - Use multi-stage builds
   - Minimize image sizes
   - Use Alpine Linux base images

### Backup and Recovery

#### Automated Backups

1. **Setup Backup Script**:
   ```bash
   #!/bin/bash
   # backup-oms.sh
   
   DATE=$(date +%Y%m%d_%H%M%S)
   BACKUP_DIR="/backups"
   
   # Create backup directory
   mkdir -p $BACKUP_DIR
   
   # Backup uploads
   tar -czf $BACKUP_DIR/uploads_$DATE.tar.gz /var/dokploy/volumes/oms-uploads
   
   # Backup Docker volumes
   docker run --rm -v oms-uploads:/data -v $BACKUP_DIR:/backup alpine tar czf /backup/docker_volumes_$DATE.tar.gz /data
   
   # Remove backups older than 30 days
   find $BACKUP_DIR -name "*.tar.gz" -mtime +30 -delete
   ```

2. **Schedule with Cron**:
   ```bash
   # Add to crontab
   0 2 * * * /root/backup-oms.sh
   ```

#### Recovery Process

1. **Restore from Backup**:
   ```bash
   # Stop containers
   docker-compose down
   
   # Restore uploads
   tar -xzf uploads_backup.tar.gz -C /
   
   # Start containers
   docker-compose up -d
   ```

## 📞 Support and Resources

### Getting Help

- **Dokploy Documentation**: https://dokploy.com/docs
- **Docker Documentation**: https://docs.docker.com
- **Community Forums**: GitHub Issues and Discord

### Monitoring and Alerts

- Set up Dokploy monitoring dashboard
- Configure email/SMS alerts for downtime
- Monitor server resources and set thresholds

### Cost Optimization

- **Server Costs**: $12-24/month for VPS
- **Domain**: $10-15/year
- **SSL**: Free with Let's Encrypt
- **Total Monthly**: ~$15-30 (much cheaper than managed services)

---

**🎉 Congratulations!** Your OMS application is now successfully deployed on Dokploy with full functionality, automatic SSL, monitoring, and backup capabilities.

For updates and redeployment, simply push changes to your Git repository and Dokploy will automatically rebuild and deploy your application.