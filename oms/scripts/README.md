# Admin Account Creation Scripts

This folder contains scripts to create admin accounts for the DILG San Juan OMS system.

## Prerequisites

1. Ensure your Firebase project is set up
2. Create a `.env` file in the project root with your Firebase credentials:
   ```env
   VITE_FIREBASE_API_KEY=your-api-key
   VITE_FIREBASE_AUTH_DOMAIN=your-auth-domain
   VITE_FIREBASE_PROJECT_ID=your-project-id
   VITE_FIREBASE_STORAGE_BUCKET=your-storage-bucket
   VITE_FIREBASE_MESSAGING_SENDER_ID=your-messaging-sender-id
   VITE_FIREBASE_APP_ID=your-app-id
   ```

## Quick Setup (Recommended)

### Create Default Admin Account

Run this command to create a default admin account with preset credentials:

```powershell
npm run create-admin
```

**Default Credentials:**
- Email: `admin@dilg-sanjuan.gov.ph`
- Password: `Admin@123`
- Role: `admin`
- Name: System Administrator

⚠️ **IMPORTANT:** Change the password immediately after first login!

### Customize Default Credentials

To use different credentials, edit `scripts/createDefaultAdmin.js` and modify the `DEFAULT_ADMIN` object:

```javascript
const DEFAULT_ADMIN = {
  email: 'your-email@example.com',
  password: 'YourPassword123',
  firstName: 'Your First Name',
  lastName: 'Your Last Name',
  position: 'Your Position',
  department: 'Your Department',
  phoneNumber: '+63 XXX XXX XXXX'
};
```

## Custom Admin Account

### Create Admin with Custom Details

Run this command to create an admin account with custom details (interactive):

```powershell
npm run create-admin-custom
```

This will prompt you to enter:
- Admin email
- Password
- First name
- Last name
- Position
- Department
- Phone number (optional)

## Manual Method (Using Firebase Console)

If you prefer to create the admin account manually:

1. Go to [Firebase Console](https://console.firebase.google.com/)
2. Select your project
3. Go to **Authentication** → **Users** → **Add user**
4. Enter email and password
5. Copy the user's UID
6. Go to **Firestore Database** → **users** collection
7. Add a new document with the UID as the document ID
8. Add these fields:
   ```json
   {
     "uid": "user-uid-here",
     "email": "admin@example.com",
     "firstName": "Admin",
     "lastName": "User",
     "displayName": "Admin User",
     "role": "admin",
     "status": "active",
     "position": "System Administrator",
     "department": "IT Department",
     "phoneNumber": "",
     "emailVerified": false,
     "createdAt": "timestamp",
     "updatedAt": "timestamp",
     "permissions": {
       "users": { "create": true, "read": true, "update": true, "delete": true },
       "documents": { "create": true, "read": true, "update": true, "delete": true },
       "tasks": { "create": true, "read": true, "update": true, "delete": true },
       "reports": { "create": true, "read": true, "update": true, "delete": true },
       "system": { "create": true, "read": true, "update": true, "delete": true }
     }
   }
   ```

## Admin Roles and Permissions

The system supports multiple user roles:

- **super_admin** - Full system access
- **admin** - Administrative access to all modules
- **manager** - Department/team management access
- **staff** - Limited access to assigned tasks
- **user** - Basic user access

### Admin Permissions

Admins have full permissions for:
- ✅ Users: Create, Read, Update, Delete
- ✅ Documents: Create, Read, Update, Delete
- ✅ Tasks: Create, Read, Update, Delete
- ✅ Reports: Create, Read, Update, Delete
- ✅ System: Create, Read, Update, Delete

## Troubleshooting

### "Email already in use"
The email is already registered. Try logging in with existing credentials or use a different email.

### "Weak password"
Firebase requires passwords to be at least 6 characters. Use a stronger password.

### "Environment variables not found"
Make sure your `.env` file exists in the project root and contains all required Firebase configuration values.

### "Permission denied"
Check your Firebase security rules. For initial setup, you may need to temporarily allow writes in test mode.

## Security Best Practices

1. ✅ Change default passwords immediately after first login
2. ✅ Use strong passwords (min 8 characters, mixed case, numbers, symbols)
3. ✅ Enable email verification for all admin accounts
4. ✅ Don't commit `.env` files to version control
5. ✅ Regularly review and update admin access
6. ✅ Enable multi-factor authentication (MFA) when available

## Support

For issues or questions:
- Check the main `FIREBASE_CONNECTION_GUIDE.md`
- Review Firebase Console logs
- Contact the development team

---

**Last Updated:** October 6, 2025
