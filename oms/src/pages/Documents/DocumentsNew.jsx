import React from 'react';
import { Box, Typography } from '@mui/material';
import { useSearchParams } from 'react-router-dom';
import DocumentManager from '../../components/common/DocumentManager';

const Documents = () => {
  const [searchParams] = useSearchParams();
  const department = searchParams.get('department');

  return (
    <Box sx={{ p: 3 }}>
      <Box sx={{ mb: 4 }}>
        <Typography variant="h4" component="h1" gutterBottom>
          📋 Document Management
        </Typography>
        <Typography variant="body1" color="text.secondary">
          Upload, manage, and share documents across departments
        </Typography>
      </Box>
      
      <DocumentManager department={department} userRole="admin" />
    </Box>
  );
};

export default Documents;