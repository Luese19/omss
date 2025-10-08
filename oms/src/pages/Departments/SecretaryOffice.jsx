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

const SecretaryOffice = () => {
  const navigate = useNavigate();
  const [activeTab, setActiveTab] = useState(0);

  const meetings = [
    { id: 1, title: 'Barangay Assembly', date: '2024-01-20', status: 'Scheduled' },
    { id: 2, title: 'Council Meeting', date: '2024-01-18', status: 'Completed' },
  ];

  const records = [
    { id: 1, type: 'Ordinance', title: 'Traffic Management', status: 'Active' },
    { id: 2, type: 'Resolution', title: 'Budget Approval', status: 'Approved' },
  ];

  return (
    <Box sx={{ p: 3 }}>
      <Box sx={{ mb: 4 }}>
        <Typography variant="h4" component="h1" gutterBottom>
          📝 Barangay Secretary Office
        </Typography>
        <Typography variant="body1" color="text.secondary">
          Records management and administrative documentation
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
                    Recent Meetings
                  </Typography>
                  <List>
                    {meetings.map((meeting) => (
                      <ListItem key={meeting.id}>
                        <ListItemText
                          primary={meeting.title}
                          secondary={meeting.date}
                        />
                        <Chip label={meeting.status} size="small" />
                      </ListItem>
                    ))}
                  </List>
                  <Button variant="outlined" fullWidth sx={{ mt: 2 }}>
                    Schedule New Meeting
                  </Button>
                </CardContent>
              </Card>
            </Grid>
            <Grid item xs={12} md={6}>
              <Card>
                <CardContent>
                  <Typography variant="h6" gutterBottom>
                    Records & Ordinances
                  </Typography>
                  <List>
                    {records.map((record) => (
                      <ListItem key={record.id}>
                        <ListItemText
                          primary={record.title}
                          secondary={record.type}
                        />
                        <Chip label={record.status} size="small" />
                      </ListItem>
                    ))}
                  </List>
                  <Button variant="outlined" fullWidth sx={{ mt: 2 }}>
                    Add New Record
                  </Button>
                </CardContent>
              </Card>
            </Grid>
          </Grid>
        </Box>
      )}

      {activeTab === 1 && (
        <Box>
          <DocumentManager department="secretary-office" userRole="admin" />
        </Box>
      )}
    </Box>
  );
};

export default SecretaryOffice;