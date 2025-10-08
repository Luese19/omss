import React from 'react';
import { 
  Box, 
  CircularProgress, 
  Typography, 
  Fade,
  LinearProgress 
} from '@mui/material';

// Enhanced loading component with better UX
const LoadingIndicator = ({ 
  message = 'Loading...', 
  size = 40, 
  variant = 'circular',
  progress = null,
  fullScreen = false 
}) => {
  const containerStyles = fullScreen
    ? {
        position: 'fixed',
        top: 0,
        left: 0,
        right: 0,
        bottom: 0,
        display: 'flex',
        flexDirection: 'column',
        alignItems: 'center',
        justifyContent: 'center',
        backgroundColor: 'rgba(255, 255, 255, 0.9)',
        backdropFilter: 'blur(4px)',
        zIndex: 9999,
      }
    : {
        display: 'flex',
        flexDirection: 'column',
        alignItems: 'center',
        justifyContent: 'center',
        padding: 3,
        minHeight: '200px',
      };

  return (
    <Fade in timeout={300}>
      <Box sx={containerStyles}>
        {variant === 'linear' ? (
          <Box sx={{ width: '100%', maxWidth: 400, mb: 2 }}>
            <LinearProgress 
              variant={progress !== null ? 'determinate' : 'indeterminate'}
              value={progress}
              sx={{
                height: 6,
                borderRadius: 3,
                backgroundColor: 'rgba(0, 0, 0, 0.1)',
                '& .MuiLinearProgress-bar': {
                  borderRadius: 3,
                  background: 'linear-gradient(90deg, #2196f3 0%, #21cbf3 100%)',
                },
              }}
            />
            {progress !== null && (
              <Typography variant="body2" color="textSecondary" align="center" sx={{ mt: 1 }}>
                {Math.round(progress)}% Complete
              </Typography>
            )}
          </Box>
        ) : (
          <CircularProgress 
            size={size} 
            sx={{ 
              color: 'primary.main',
              mb: 2,
              '& .MuiCircularProgress-circle': {
                strokeLinecap: 'round',
              },
            }} 
          />
        )}
        
        <Typography 
          variant="body1" 
          color="textSecondary" 
          align="center"
          sx={{ 
            fontWeight: 500,
            color: 'text.secondary',
            animation: 'pulse 1.5s ease-in-out infinite',
            '@keyframes pulse': {
              '0%': { opacity: 0.6 },
              '50%': { opacity: 1 },
              '100%': { opacity: 0.6 },
            },
          }}
        >
          {message}
        </Typography>
      </Box>
    </Fade>
  );
};

// Table-specific loading overlay
export const TableLoadingOverlay = ({ isLoading, message = 'Loading table data...' }) => {
  if (!isLoading) return null;

  return (
    <Box
      sx={{
        position: 'absolute',
        top: 0,
        left: 0,
        right: 0,
        bottom: 0,
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'center',
        backgroundColor: 'rgba(255, 255, 255, 0.8)',
        backdropFilter: 'blur(2px)',
        zIndex: 10,
      }}
    >
      <LoadingIndicator message={message} size={32} />
    </Box>
  );
};

// Smart loading component that shows different states
export const SmartLoader = ({ 
  isLoading, 
  isEmpty, 
  error, 
  children,
  loadingMessage = 'Loading...',
  emptyMessage = 'No data available',
  errorMessage = 'Failed to load data' 
}) => {
  if (error) {
    return (
      <Box sx={{ textAlign: 'center', py: 4 }}>
        <Typography color="error" variant="h6" gutterBottom>
          ⚠️ {errorMessage}
        </Typography>
        <Typography color="textSecondary">
          Please try refreshing the page
        </Typography>
      </Box>
    );
  }

  if (isLoading) {
    return <LoadingIndicator message={loadingMessage} />;
  }

  if (isEmpty) {
    return (
      <Box sx={{ textAlign: 'center', py: 4 }}>
        <Typography color="textSecondary" variant="h6" gutterBottom>
          📄 {emptyMessage}
        </Typography>
        <Typography color="textSecondary" variant="body2">
          Data will appear here when available
        </Typography>
      </Box>
    );
  }

  return children;
};

export default LoadingIndicator;