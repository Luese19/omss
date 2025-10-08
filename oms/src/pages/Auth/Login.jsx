import React, { useState, useEffect } from 'react';
import {
  Box,
  Paper,
  TextField,
  Button,
  Typography,
  Alert,
  Container,
  Avatar,
  Grid,
  Link,
  IconButton,
  InputAdornment,
  Chip,
  FormControl,
  InputLabel,
  Select,
  MenuItem,
  Tabs,
  Tab,
  Divider,
} from '@mui/material';
import {
  Lock as LockIcon,
  Person as PersonIcon,
  Visibility,
  VisibilityOff,
  Login as LoginIcon,
  Info as InfoIcon,
  PersonAdd as PersonAddIcon,
  Email as EmailIcon,
  Business as BusinessIcon,
  AccountBox as RoleIcon,
} from '@mui/icons-material';
import { useFormik } from 'formik';
import * as Yup from 'yup';

// Hooks and context
import { useAuth } from '../../context/AuthContext';

// Constants
import { APP_NAME } from '../../constants';

// Firebase utilities
import { isFirebaseConfigured, createUserWithEmailAndPassword, auth, db, setDoc, doc, updateProfile } from '../../services/firebase';
// Router
import { useNavigate } from 'react-router-dom';

const Login = () => {
  const { login, error, clearAuthError, isLoading } = useAuth();
  const navigate = useNavigate();
  const [showPassword, setShowPassword] = useState(false);
  const [showSignupPassword, setShowSignupPassword] = useState(false);
  const [isDemoMode, setIsDemoMode] = useState(false);
  const [tabValue, setTabValue] = useState(0);
  const [signupError, setSignupError] = useState('');
  const [signupLoading, setSignupLoading] = useState(false);
  const [successMessage, setSuccessMessage] = useState('');

  // Check if Firebase is configured
  useEffect(() => {
    setIsDemoMode(!isFirebaseConfigured());
  }, []);

  // Clear any existing errors when component mounts
  useEffect(() => {
    clearAuthError();
  }, [clearAuthError]);

  // Department and Role options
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

  const roles = [
    { value: 'admin', label: 'Administrator' },
    { value: 'manager', label: 'Department Manager' },
    { value: 'staff', label: 'Staff Member' },
    { value: 'officer', label: 'Officer' },
  ];

  // Form validation schema
  const validationSchema = Yup.object({
    email: Yup.string()
      .email('Invalid email address')
      .required('Email is required'),
    password: Yup.string()
      .min(6, 'Password must be at least 6 characters')
      .required('Password is required'),
  });

  // Signup validation schema
  const signupValidationSchema = Yup.object({
    firstName: Yup.string()
      .required('First name is required'),
    lastName: Yup.string()
      .required('Last name is required'),
    email: Yup.string()
      .email('Invalid email address')
      .required('Email is required'),
    password: Yup.string()
      .min(6, 'Password must be at least 6 characters')
      .required('Password is required'),
    confirmPassword: Yup.string()
      .oneOf([Yup.ref('password'), null], 'Passwords must match')
      .required('Please confirm your password'),
    department: Yup.string()
      .required('Please select a department'),
    role: Yup.string()
      .required('Please select a role'),
  });

  // Form handling with Formik - Login
  const formik = useFormik({
    initialValues: {
      email: '',
      password: '',
    },
    validationSchema,
    onSubmit: async (values) => {
      try {
        await login(values);
      } catch {
        // Error is handled by the auth context
      }
    },
  });

  // Form handling with Formik - Signup
  const signupFormik = useFormik({
    initialValues: {
      firstName: '',
      lastName: '',
      email: '',
      password: '',
      confirmPassword: '',
      department: '',
      role: '',
    },
    validationSchema: signupValidationSchema,
    onSubmit: async (values) => {
      try {
        setSignupError('');
        setSuccessMessage('');
        setSignupLoading(true);
        
        // Check if Firebase is properly configured
        if (!auth || !db) {
          throw new Error('Firebase is not properly configured. Please contact support.');
        }
        
        // Create user with Firebase Auth
        const userCredential = await createUserWithEmailAndPassword(auth, values.email, values.password);
        const user = userCredential.user;

        // Update user profile with name
        await updateProfile(user, {
          displayName: `${values.firstName} ${values.lastName}`
        });

        // Store additional user data in Firestore
        await setDoc(doc(db, 'users', user.uid), {
          firstName: values.firstName,
          lastName: values.lastName,
          email: values.email,
          department: values.department,
          role: values.role,
          createdAt: new Date(),
          isActive: true,
        });

        // Show success message
        setSuccessMessage('Account created successfully! Redirecting to your dashboard...');
        
        // Wait a moment before redirecting to show success message
        setTimeout(() => {
          redirectToDashboard(values.department, values.role);
        }, 2000);
        
      } catch (error) {
        console.error('Signup error:', error);
        
        // Handle specific Firebase auth errors
        let errorMessage = 'Failed to create account. Please try again.';
        
        if (error.code) {
          switch (error.code) {
            case 'auth/email-already-in-use':
              errorMessage = 'An account with this email address already exists. Please try signing in instead.';
              break;
            case 'auth/weak-password':
              errorMessage = 'Password is too weak. Please choose a stronger password with at least 6 characters.';
              break;
            case 'auth/invalid-email':
              errorMessage = 'Please enter a valid email address.';
              break;
            case 'auth/operation-not-allowed':
              errorMessage = 'Account creation is currently disabled. Please contact support.';
              break;
            case 'auth/network-request-failed':
              errorMessage = 'Network error. Please check your internet connection and try again.';
              break;
            case 'auth/too-many-requests':
              errorMessage = 'Too many attempts. Please wait a moment before trying again.';
              break;
            default:
              errorMessage = error.message || errorMessage;
          }
        }
        
        setSignupError(errorMessage);
      } finally {
        setSignupLoading(false);
      }
    },
  });

  const handleClickShowPassword = () => {
    setShowPassword(!showPassword);
  };

  const handleClickShowSignupPassword = () => {
    setShowSignupPassword(!showSignupPassword);
  };

  const handleTabChange = (event, newValue) => {
    setTabValue(newValue);
    // Clear errors and messages when switching tabs
    clearAuthError();
    setSignupError('');
    setSuccessMessage('');
  };

  const redirectToDashboard = (department, role) => {
    // Map department to appropriate route
    const departmentRoutes = {
      'captain-office': '/departments/captain-office',
      'secretary-office': '/departments/secretary-office',
      'treasurer-office': '/departments/treasurer-office',
      'tanod-office': '/departments/tanod-office',
      'health-station': '/departments/health-station',
      'social-services': '/departments/social-services',
      'emergency-response': '/departments/emergency-response',
      'public-works': '/departments/public-works',
      'agriculture': '/departments/agriculture',
      'education': '/departments/education',
      'youth-sports': '/departments/youth-sports',
      'senior-citizen': '/departments/senior-citizen',
    };

    const route = departmentRoutes[department] || '/dashboard';
    navigate(route);
  };

  return (
    <Container component="main" maxWidth="sm">
      <Box
        sx={{
          minHeight: '100vh',
          display: 'flex',
          flexDirection: 'column',
          justifyContent: 'center',
          alignItems: 'center',
        }}
      >
        <Paper
          elevation={12}
          sx={{
            padding: 4,
            display: 'flex',
            flexDirection: 'column',
            alignItems: 'center',
            width: '100%',
            maxWidth: 420,
            borderRadius: '16px',
            background: 'linear-gradient(145deg, #ffffff 0%, #f8fafc 100%)',
            border: '1px solid',
            borderColor: 'divider',
          }}
        >
          {/* Logo/Avatar */}
          <Avatar
            sx={{
              m: 2,
              bgcolor: 'primary.main',
              width: 64,
              height: 64,
              boxShadow: '0 4px 12px rgba(33, 150, 243, 0.3)',
            }}
          >
            <LockIcon sx={{ fontSize: 36 }} />
          </Avatar>

          {/* Title */}
          <Typography
            component="h1"
            variant="h3"
            gutterBottom
            textAlign="center"
            sx={{
              fontWeight: 700,
              background: 'linear-gradient(45deg, #2196F3 30%, #21CBF3 90%)',
              WebkitBackgroundClip: 'text',
              WebkitTextFillColor: 'transparent',
              mb: 1,
            }}
          >
            {APP_NAME}
          </Typography>

          <Typography variant="body1" color="text.secondary" gutterBottom textAlign="center" sx={{ fontSize: '1.1rem', fontWeight: 400 }}>
            Department of Interior and Local Government
          </Typography>

          {/* Tabs for Login/Signup */}
          <Box sx={{ width: '100%', mb: 2 }}>
            <Tabs
              value={tabValue}
              onChange={handleTabChange}
              centered
              sx={{
                '& .MuiTabs-indicator': {
                  backgroundColor: 'primary.main',
                },
              }}
            >
              <Tab label="Sign In" />
              <Tab label="Create Account" />
            </Tabs>
          </Box>

          {/* Demo Mode Indicator */}
          {isDemoMode && (
            <Alert severity="info" sx={{ width: '100%', mb: 2 }} icon={<InfoIcon />}>
              <Typography variant="body2">
                <strong>Demo Mode:</strong> Firebase not configured. Using local storage for demo purposes.
              </Typography>
            </Alert>
          )}

          {/* Success Alert */}
          {successMessage && (
            <Alert severity="success" sx={{ width: '100%', mb: 2 }}>
              {successMessage}
            </Alert>
          )}

          {/* Error Alert */}
          {(error || signupError) && (
            <Alert severity="error" sx={{ width: '100%', mb: 2 }}>
              {error || signupError}
              {signupError && signupError.includes('already exists') && (
                <Box sx={{ mt: 1 }}>
                  <Link
                    component="button"
                    variant="body2"
                    onClick={(e) => {
                      e.preventDefault();
                      setTabValue(0);
                      setSignupError('');
                    }}
                    sx={{ 
                      color: 'error.dark',
                      textDecoration: 'underline',
                      '&:hover': {
                        color: 'error.main'
                      }
                    }}
                  >
                    Click here to sign in instead
                  </Link>
                </Box>
              )}
            </Alert>
          )}

          {/* Login Form */}
          {tabValue === 0 && (
            <Box component="form" onSubmit={formik.handleSubmit} sx={{ mt: 1, width: '100%' }}>
            <TextField
              margin="normal"
              required
              fullWidth
              id="email"
              label="Email Address"
              name="email"
              autoComplete="email"
              autoFocus
              value={formik.values.email}
              onChange={formik.handleChange}
              onBlur={formik.handleBlur}
              error={formik.touched.email && Boolean(formik.errors.email)}
              helperText={formik.touched.email && formik.errors.email}
              disabled={isLoading}
              sx={{
                '& .MuiOutlinedInput-root': {
                  borderRadius: '12px',
                  backgroundColor: 'rgba(0, 0, 0, 0.02)',
                  '&:hover': {
                    backgroundColor: 'rgba(0, 0, 0, 0.04)',
                  },
                  '&.Mui-focused': {
                    backgroundColor: 'rgba(0, 0, 0, 0.05)',
                  },
                },
              }}
              InputProps={{
                startAdornment: (
                  <InputAdornment position="start">
                    <PersonIcon sx={{ color: 'text.secondary' }} />
                  </InputAdornment>
                ),
              }}
            />

            <TextField
              margin="normal"
              required
              fullWidth
              name="password"
              label="Password"
              type={showPassword ? 'text' : 'password'}
              id="password"
              autoComplete="current-password"
              value={formik.values.password}
              onChange={formik.handleChange}
              onBlur={formik.handleBlur}
              error={formik.touched.password && Boolean(formik.errors.password)}
              helperText={formik.touched.password && formik.errors.password}
              disabled={isLoading}
              sx={{
                '& .MuiOutlinedInput-root': {
                  borderRadius: '12px',
                  backgroundColor: 'rgba(0, 0, 0, 0.02)',
                  '&:hover': {
                    backgroundColor: 'rgba(0, 0, 0, 0.04)',
                  },
                  '&.Mui-focused': {
                    backgroundColor: 'rgba(0, 0, 0, 0.05)',
                  },
                },
              }}
              InputProps={{
                startAdornment: (
                  <InputAdornment position="start">
                    <LockIcon sx={{ color: 'text.secondary' }} />
                  </InputAdornment>
                ),
                endAdornment: (
                  <InputAdornment position="end">
                    <IconButton
                      aria-label="toggle password visibility"
                      onClick={handleClickShowPassword}
                      edge="end"
                      disabled={isLoading}
                      sx={{ borderRadius: '8px' }}
                    >
                      {showPassword ? <VisibilityOff /> : <Visibility />}
                    </IconButton>
                  </InputAdornment>
                ),
              }}
            />

            <Button
              type="submit"
              fullWidth
              variant="contained"
              sx={{
                mt: 3,
                mb: 2,
                py: 1.5,
                borderRadius: '12px',
                fontSize: '1rem',
                fontWeight: 600,
                textTransform: 'none',
                background: 'linear-gradient(45deg, #2196F3 30%, #21CBF3 90%)',
                boxShadow: '0 4px 12px rgba(33, 150, 243, 0.3)',
                '&:hover': {
                  background: 'linear-gradient(45deg, #1976D2 30%, #00BCD4 90%)',
                  boxShadow: '0 6px 16px rgba(33, 150, 243, 0.4)',
                  transform: 'translateY(-1px)',
                },
                '&:disabled': {
                  background: 'linear-gradient(45deg, #2196F3 30%, #21CBF3 90%)',
                  opacity: 0.6,
                },
              }}
              disabled={isLoading}
              startIcon={<LoginIcon />}
            >
              {isLoading ? 'Signing in...' : 'Sign In'}
            </Button>



            {/* Forgot Password Link */}
            <Grid container sx={{ mt: 2 }}>
              <Grid item xs>
                <Link href="#" variant="body2">
                  Forgot password?
                </Link>
              </Grid>
            </Grid>
            </Box>
          )}

          {/* Signup Form */}
          {tabValue === 1 && (
            <Box component="form" onSubmit={signupFormik.handleSubmit} sx={{ mt: 1, width: '100%' }}>
              {/* First Name */}
              <TextField
                margin="normal"
                required
                fullWidth
                name="firstName"
                label="First Name"
                id="firstName"
                autoComplete="given-name"
                value={signupFormik.values.firstName}
                onChange={signupFormik.handleChange}
                onBlur={signupFormik.handleBlur}
                error={signupFormik.touched.firstName && Boolean(signupFormik.errors.firstName)}
                helperText={signupFormik.touched.firstName && signupFormik.errors.firstName}
                disabled={signupLoading}
                sx={{
                  '& .MuiOutlinedInput-root': {
                    borderRadius: '12px',
                    backgroundColor: 'rgba(0, 0, 0, 0.02)',
                  },
                }}
                InputProps={{
                  startAdornment: (
                    <InputAdornment position="start">
                      <PersonIcon sx={{ color: 'text.secondary' }} />
                    </InputAdornment>
                  ),
                }}
              />

              {/* Last Name */}
              <TextField
                margin="normal"
                required
                fullWidth
                name="lastName"
                label="Last Name"
                id="lastName"
                autoComplete="family-name"
                value={signupFormik.values.lastName}
                onChange={signupFormik.handleChange}
                onBlur={signupFormik.handleBlur}
                error={signupFormik.touched.lastName && Boolean(signupFormik.errors.lastName)}
                helperText={signupFormik.touched.lastName && signupFormik.errors.lastName}
                disabled={signupLoading}
                sx={{
                  '& .MuiOutlinedInput-root': {
                    borderRadius: '12px',
                    backgroundColor: 'rgba(0, 0, 0, 0.02)',
                  },
                }}
                InputProps={{
                  startAdornment: (
                    <InputAdornment position="start">
                      <PersonIcon sx={{ color: 'text.secondary' }} />
                    </InputAdornment>
                  ),
                }}
              />

              {/* Email */}
              <TextField
                margin="normal"
                required
                fullWidth
                name="email"
                label="Email Address"
                type="email"
                id="signup-email"
                autoComplete="email"
                value={signupFormik.values.email}
                onChange={signupFormik.handleChange}
                onBlur={signupFormik.handleBlur}
                error={signupFormik.touched.email && Boolean(signupFormik.errors.email)}
                helperText={signupFormik.touched.email && signupFormik.errors.email}
                disabled={signupLoading}
                sx={{
                  '& .MuiOutlinedInput-root': {
                    borderRadius: '12px',
                    backgroundColor: 'rgba(0, 0, 0, 0.02)',
                  },
                }}
                InputProps={{
                  startAdornment: (
                    <InputAdornment position="start">
                      <EmailIcon sx={{ color: 'text.secondary' }} />
                    </InputAdornment>
                  ),
                }}
              />

              {/* Password */}
              <TextField
                margin="normal"
                required
                fullWidth
                name="password"
                label="Password"
                type={showSignupPassword ? 'text' : 'password'}
                id="signup-password"
                autoComplete="new-password"
                value={signupFormik.values.password}
                onChange={signupFormik.handleChange}
                onBlur={signupFormik.handleBlur}
                error={signupFormik.touched.password && Boolean(signupFormik.errors.password)}
                helperText={signupFormik.touched.password && signupFormik.errors.password}
                disabled={signupLoading}
                sx={{
                  '& .MuiOutlinedInput-root': {
                    borderRadius: '12px',
                    backgroundColor: 'rgba(0, 0, 0, 0.02)',
                  },
                }}
                InputProps={{
                  startAdornment: (
                    <InputAdornment position="start">
                      <LockIcon sx={{ color: 'text.secondary' }} />
                    </InputAdornment>
                  ),
                  endAdornment: (
                    <InputAdornment position="end">
                      <IconButton
                        aria-label="toggle password visibility"
                        onClick={handleClickShowSignupPassword}
                        edge="end"
                        disabled={signupLoading}
                      >
                        {showSignupPassword ? <VisibilityOff /> : <Visibility />}
                      </IconButton>
                    </InputAdornment>
                  ),
                }}
              />

              {/* Confirm Password */}
              <TextField
                margin="normal"
                required
                fullWidth
                name="confirmPassword"
                label="Confirm Password"
                type={showSignupPassword ? 'text' : 'password'}
                id="confirm-password"
                autoComplete="new-password"
                value={signupFormik.values.confirmPassword}
                onChange={signupFormik.handleChange}
                onBlur={signupFormik.handleBlur}
                error={signupFormik.touched.confirmPassword && Boolean(signupFormik.errors.confirmPassword)}
                helperText={signupFormik.touched.confirmPassword && signupFormik.errors.confirmPassword}
                disabled={signupLoading}
                sx={{
                  '& .MuiOutlinedInput-root': {
                    borderRadius: '12px',
                    backgroundColor: 'rgba(0, 0, 0, 0.02)',
                  },
                }}
                InputProps={{
                  startAdornment: (
                    <InputAdornment position="start">
                      <LockIcon sx={{ color: 'text.secondary' }} />
                    </InputAdornment>
                  ),
                }}
              />

              {/* Department Selection */}
              <FormControl fullWidth margin="normal" required>
                <InputLabel id="department-select-label">Department</InputLabel>
                <Select
                  labelId="department-select-label"
                  id="department"
                  name="department"
                  value={signupFormik.values.department}
                  label="Department"
                  onChange={signupFormik.handleChange}
                  onBlur={signupFormik.handleBlur}
                  error={signupFormik.touched.department && Boolean(signupFormik.errors.department)}
                  disabled={signupLoading}
                  startAdornment={
                    <InputAdornment position="start">
                      <BusinessIcon sx={{ color: 'text.secondary', ml: 1 }} />
                    </InputAdornment>
                  }
                  sx={{
                    borderRadius: '12px',
                    backgroundColor: 'rgba(0, 0, 0, 0.02)',
                  }}
                >
                  {departments.map((dept) => (
                    <MenuItem key={dept.value} value={dept.value}>
                      {dept.label}
                    </MenuItem>
                  ))}
                </Select>
                {signupFormik.touched.department && signupFormik.errors.department && (
                  <Typography variant="caption" color="error" sx={{ ml: 2, mt: 0.5 }}>
                    {signupFormik.errors.department}
                  </Typography>
                )}
              </FormControl>

              {/* Role Selection */}
              <FormControl fullWidth margin="normal" required>
                <InputLabel id="role-select-label">Role</InputLabel>
                <Select
                  labelId="role-select-label"
                  id="role"
                  name="role"
                  value={signupFormik.values.role}
                  label="Role"
                  onChange={signupFormik.handleChange}
                  onBlur={signupFormik.handleBlur}
                  error={signupFormik.touched.role && Boolean(signupFormik.errors.role)}
                  disabled={signupLoading}
                  startAdornment={
                    <InputAdornment position="start">
                      <RoleIcon sx={{ color: 'text.secondary', ml: 1 }} />
                    </InputAdornment>
                  }
                  sx={{
                    borderRadius: '12px',
                    backgroundColor: 'rgba(0, 0, 0, 0.02)',
                  }}
                >
                  {roles.map((role) => (
                    <MenuItem key={role.value} value={role.value}>
                      {role.label}
                    </MenuItem>
                  ))}
                </Select>
                {signupFormik.touched.role && signupFormik.errors.role && (
                  <Typography variant="caption" color="error" sx={{ ml: 2, mt: 0.5 }}>
                    {signupFormik.errors.role}
                  </Typography>
                )}
              </FormControl>

              {/* Create Account Button */}
              <Button
                type="submit"
                fullWidth
                variant="contained"
                sx={{
                  mt: 3,
                  mb: 2,
                  py: 1.5,
                  borderRadius: '12px',
                  fontSize: '1rem',
                  fontWeight: 600,
                  textTransform: 'none',
                  background: 'linear-gradient(45deg, #4CAF50 30%, #66BB6A 90%)',
                  boxShadow: '0 4px 12px rgba(76, 175, 80, 0.3)',
                  '&:hover': {
                    background: 'linear-gradient(45deg, #388E3C 30%, #4CAF50 90%)',
                    boxShadow: '0 6px 16px rgba(76, 175, 80, 0.4)',
                    transform: 'translateY(-1px)',
                  },
                  '&:disabled': {
                    background: 'linear-gradient(45deg, #4CAF50 30%, #66BB6A 90%)',
                    opacity: 0.6,
                  },
                }}
                disabled={signupLoading || successMessage}
                startIcon={<PersonAddIcon />}
              >
                {signupLoading ? 'Creating Account...' : successMessage ? 'Account Created!' : 'Create Account'}
              </Button>
            </Box>
          )}
        </Paper>

        {/* Footer */}
        <Typography variant="body2" color="text.secondary" sx={{ mt: 4, textAlign: 'center' }}>
          © 2024 Department of Interior and Local Government. All rights reserved.
        </Typography>
      </Box>
    </Container>
  );
};

export default Login;