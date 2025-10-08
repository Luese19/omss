import React, { useState } from 'react';
import {
  Box,
  Typography,
  Grid,
  Card,
  CardContent,
  Tabs,
  Tab,
  Button,
  List,
  ListItem,
  ListItemText,
  Chip,
} from '@mui/material';
import { useNavigate } from 'react-router-dom';
import DocumentManager from '../../components/common/DocumentManager';

const SocialServices = () => {
  const navigate = useNavigate();
  const [activeTab, setActiveTab] = useState(0);

  const programs = [
    { id: 1, name: 'Senior Citizen Assistance', beneficiaries: 150, status: 'Active' },
    { id: 2, name: 'PWD Support Program', beneficiaries: 75, status: 'Active' },
  ];

  const assistance = [
    { id: 1, type: 'Medical Assistance', applicant: 'Maria Santos', status: 'Approved' },
    { id: 2, type: 'Educational Support', applicant: 'Juan Cruz', status: 'Pending' },
  ];

  return (
    <Box sx={{ p: 3 }}>
      <Box sx={{ mb: 4 }}>
        <Typography variant="h4" component="h1" gutterBottom>
          🤝 Social Services Department
        </Typography>
        <Typography variant="body1" color="text.secondary">
          Community welfare and assistance programs
        </Typography>
      </Box>

      <Box sx={{ mb: 4 }}>
        <Tabs value={activeTab} onChange={(e, value) => setActiveTab(value)}>
          <Tab label="Dashboard" />
          <Tab label="Documents" />
        </Tabs>
      </Box>

      {activeTab === 0 && (
        <Box>
          <Grid container spacing={3}>
            <Grid item xs={12} md={6}>
              <Card>
                <CardContent>
                  <Typography variant="h6" gutterBottom>
                    Active Programs
                  </Typography>
                  <List>
                    {programs.map((program) => (
                      <ListItem key={program.id}>
                        <ListItemText
                          primary={program.name}
                          secondary={`${program.beneficiaries} beneficiaries`}
                        />
                        <Chip label={program.status} size="small" />
                      </ListItem>
                    ))}
                  </List>
                  <Button variant="outlined" fullWidth sx={{ mt: 2 }}>
                    Add New Program
                  </Button>
                </CardContent>
              </Card>
            </Grid>
            <Grid item xs={12} md={6}>
              <Card>
                <CardContent>
                  <Typography variant="h6" gutterBottom>
                    Assistance Requests
                  </Typography>
                  <List>
                    {assistance.map((req) => (
                      <ListItem key={req.id}>
                        <ListItemText
                          primary={req.type}
                          secondary={req.applicant}
                        />
                        <Chip label={req.status} size="small" />
                      </ListItem>
                    ))}
                  </List>
                  <Button variant="outlined" fullWidth sx={{ mt: 2 }}>
                    Process Request
                  </Button>
                </CardContent>
              </Card>
            </Grid>
          </Grid>
        </Box>
      )}

      {activeTab === 1 && (
        <Box>
          <DocumentManager department="social-services" userRole="admin" />
        </Box>
      )}
    </Box>
  );
};

export default SocialServices;