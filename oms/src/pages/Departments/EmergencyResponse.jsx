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

const EmergencyResponse = () => {
  const navigate = useNavigate();
  const [activeTab, setActiveTab] = useState(0);

  const alerts = [
    { id: 1, type: 'Fire Alert', location: 'Purok 3', status: 'Resolved', time: '2 hours ago' },
    { id: 2, type: 'Medical Emergency', location: 'Barangay Hall', status: 'Active', time: '30 min ago' },
  ];

  const equipment = [
    { id: 1, name: 'Fire Extinguisher', quantity: 5, status: 'Available' },
    { id: 2, name: 'First Aid Kit', quantity: 10, status: 'Available' },
  ];

  return (
    <Box sx={{ p: 3 }}>
      <Box sx={{ mb: 4 }}>
        <Typography variant="h4" component="h1" gutterBottom>
          🚨 Emergency Response Unit
        </Typography>
        <Typography variant="body1" color="text.secondary">
          Disaster management and emergency preparedness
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
                    Recent Alerts
                  </Typography>
                  <List>
                    {alerts.map((alert) => (
                      <ListItem key={alert.id}>
                        <ListItemText
                          primary={alert.type}
                          secondary={`${alert.location} • ${alert.time}`}
                        />
                        <Chip 
                          label={alert.status} 
                          size="small" 
                          color={alert.status === 'Active' ? 'error' : 'success'} 
                        />
                      </ListItem>
                    ))}
                  </List>
                  <Button variant="contained" color="error" fullWidth sx={{ mt: 2 }}>
                    Report Emergency
                  </Button>
                </CardContent>
              </Card>
            </Grid>
            <Grid item xs={12} md={6}>
              <Card>
                <CardContent>
                  <Typography variant="h6" gutterBottom>
                    Emergency Equipment
                  </Typography>
                  <List>
                    {equipment.map((item) => (
                      <ListItem key={item.id}>
                        <ListItemText
                          primary={item.name}
                          secondary={`Quantity: ${item.quantity}`}
                        />
                        <Chip label={item.status} size="small" />
                      </ListItem>
                    ))}
                  </List>
                  <Button variant="outlined" fullWidth sx={{ mt: 2 }}>
                    Manage Equipment
                  </Button>
                </CardContent>
              </Card>
            </Grid>
          </Grid>
        </Box>
      )}

      {activeTab === 1 && (
        <Box>
          <DocumentManager department="emergency-response" userRole="admin" />
        </Box>
      )}
    </Box>
  );
};

export default EmergencyResponse;