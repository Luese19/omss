import React, { useEffect, useState } from 'react';
import {
  Grid,
  Typography,
  Box,
  Card,
  CardContent,
  List,
  ListItem,
  ListItemText,
  ListItemIcon,
  Chip,
  Button,
  useTheme,
  Avatar,
  LinearProgress,
  Tabs,
  Tab,
  Table,
  TableBody,
  TableCell,
  TableContainer,
  TableHead,
  TableRow,
  Paper,
  IconButton
} from '@mui/material';
import {
  LocalHospital as HospitalIcon,
  Vaccines as VaccineIcon,
  Inventory as InventoryIcon,
  TransferWithinAStation as ReferralIcon,
  Person as PatientIcon,
  EventNote as ConsultationIcon,
  Medication as MedicineIcon,
  TrendingUp as TrendingIcon,
  Add as AddIcon,
  Edit as EditIcon,
  Visibility as ViewIcon
} from '@mui/icons-material';

const HealthStation = () => {
  const theme = useTheme();
  const [activeTab, setActiveTab] = useState(0);

  // Mock data for Health Station
  const patientRecords = [
    { id: 1, name: 'Juan Dela Cruz', age: 45, condition: 'Hypertension', lastVisit: '2024-01-15', status: 'Stable' },
    { id: 2, name: 'Maria Santos', age: 32, condition: 'Diabetes', lastVisit: '2024-01-14', status: 'Monitoring' },
    { id: 3, name: 'Pedro Reyes', age: 28, condition: 'Check-up', lastVisit: '2024-01-13', status: 'Good' }
  ];

  const consultations = [
    { id: 1, patient: 'Ana Garcia', type: 'General Consultation', time: '09:00', status: 'Scheduled' },
    { id: 2, patient: 'Carlos Mendoza', type: 'Follow-up', time: '10:30', status: 'In Progress' },
    { id: 3, patient: 'Lisa Wong', type: 'Vaccination', time: '14:00', status: 'Scheduled' }
  ];

  const vaccinations = [
    { id: 1, vaccine: 'COVID-19 Booster', target: 150, administered: 142, coverage: 94.7 },
    { id: 2, vaccine: 'Influenza', target: 200, administered: 165, coverage: 82.5 },
    { id: 3, vaccine: 'Hepatitis B', target: 80, administered: 78, coverage: 97.5 }
  ];

  const medicineInventory = [
    { id: 1, name: 'Paracetamol 500mg', stock: 150, threshold: 50, expiry: '2024-06-15', status: 'Adequate' },
    { id: 2, name: 'Amoxicillin 250mg', stock: 45, threshold: 30, expiry: '2024-04-20', status: 'Low Stock' },
    { id: 3, name: 'Ibuprofen 400mg', stock: 200, threshold: 75, expiry: '2024-08-10', status: 'Adequate' }
  ];

  const referrals = [
    { id: 1, patient: 'Roberto Silva', reason: 'Cardiology Consultation', hospital: 'General Hospital', status: 'Pending' },
    { id: 2, patient: 'Carmen Lopez', reason: 'Dermatology', hospital: 'Skin Clinic', status: 'Approved' },
    { id: 3, patient: 'Miguel Torres', reason: 'Orthopedic Surgery', hospital: 'Ortho Center', status: 'Completed' }
  ];

  const getStatusColor = (status) => {
    switch (status.toLowerCase()) {
      case 'stable':
      case 'good':
      case 'adequate':
      case 'completed':
      case 'approved':
        return 'success';
      case 'monitoring':
      case 'scheduled':
      case 'in progress':
      case 'pending':
        return 'warning';
      case 'low stock':
      case 'critical':
        return 'error';
      default:
        return 'default';
    }
  };

  const handleCardClick = (type, id) => {
    console.log(`Navigate to ${type} with id ${id}`);
  };

  const renderPatientRecords = () => (
    <Card>
      <CardContent>
        <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', mb: 2 }}>
          <Typography variant="h6">Patient Records</Typography>
          <Button startIcon={<AddIcon />} variant="outlined" size="small">
            New Patient
          </Button>
        </Box>
        <TableContainer>
          <Table size="small">
            <TableHead>
              <TableRow>
                <TableCell>Patient</TableCell>
                <TableCell>Age</TableCell>
                <TableCell>Condition</TableCell>
                <TableCell>Last Visit</TableCell>
                <TableCell>Status</TableCell>
                <TableCell>Actions</TableCell>
              </TableRow>
            </TableHead>
            <TableBody>
              {patientRecords.map((patient) => (
                <TableRow key={patient.id} sx={{ cursor: 'pointer' }} onClick={() => handleCardClick('patient', patient.id)}>
                  <TableCell>{patient.name}</TableCell>
                  <TableCell>{patient.age}</TableCell>
                  <TableCell>{patient.condition}</TableCell>
                  <TableCell>{patient.lastVisit}</TableCell>
                  <TableCell>
                    <Chip label={patient.status} color={getStatusColor(patient.status)} size="small" />
                  </TableCell>
                  <TableCell>
                    <IconButton size="small">
                      <ViewIcon />
                    </IconButton>
                    <IconButton size="small">
                      <EditIcon />
                    </IconButton>
                  </TableCell>
                </TableRow>
              ))}
            </TableBody>
          </Table>
        </TableContainer>
      </CardContent>
    </Card>
  );

  const renderConsultations = () => (
    <Card>
      <CardContent>
        <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', mb: 2 }}>
          <Typography variant="h6">Today's Consultations</Typography>
          <Button startIcon={<AddIcon />} variant="outlined" size="small">
            Schedule Consultation
          </Button>
        </Box>
        <List>
          {consultations.map((consultation) => (
            <ListItem key={consultation.id} divider sx={{ cursor: 'pointer' }} onClick={() => handleCardClick('consultation', consultation.id)}>
              <ListItemIcon>
                <ConsultationIcon color="primary" />
              </ListItemIcon>
              <ListItemText
                primary={`${consultation.patient} - ${consultation.type}`}
                secondary={`Time: ${consultation.time}`}
              />
              <Chip label={consultation.status} color={getStatusColor(consultation.status)} size="small" />
            </ListItem>
          ))}
        </List>
      </CardContent>
    </Card>
  );

  const renderVaccinations = () => (
    <Card>
      <CardContent>
        <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', mb: 2 }}>
          <Typography variant="h6">Vaccination Program</Typography>
          <Button startIcon={<AddIcon />} variant="outlined" size="small">
            Add Vaccination
          </Button>
        </Box>
        <Grid container spacing={2}>
          {vaccinations.map((vaccination) => (
            <Grid item xs={12} md={4} key={vaccination.id}>
              <Card variant="outlined" sx={{ cursor: 'pointer' }} onClick={() => handleCardClick('vaccination', vaccination.id)}>
                <CardContent>
                  <Typography variant="subtitle1" gutterBottom>
                    {vaccination.vaccine}
                  </Typography>
                  <Box sx={{ display: 'flex', justifyContent: 'space-between', mb: 1 }}>
                    <Typography variant="body2" color="text.secondary">
                      Coverage
                    </Typography>
                    <Typography variant="body2">
                      {vaccination.coverage}%
                    </Typography>
                  </Box>
                  <LinearProgress variant="determinate" value={vaccination.coverage} sx={{ mb: 1 }} />
                  <Typography variant="body2" color="text.secondary">
                    {vaccination.administered} / {vaccination.target} administered
                  </Typography>
                </CardContent>
              </Card>
            </Grid>
          ))}
        </Grid>
      </CardContent>
    </Card>
  );

  const renderMedicineInventory = () => (
    <Card>
      <CardContent>
        <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', mb: 2 }}>
          <Typography variant="h6">Medicine Inventory</Typography>
          <Button startIcon={<AddIcon />} variant="outlined" size="small">
            Add Medicine
          </Button>
        </Box>
        <TableContainer>
          <Table size="small">
            <TableHead>
              <TableRow>
                <TableCell>Medicine</TableCell>
                <TableCell>Stock</TableCell>
                <TableCell>Threshold</TableCell>
                <TableCell>Expiry</TableCell>
                <TableCell>Status</TableCell>
                <TableCell>Actions</TableCell>
              </TableRow>
            </TableHead>
            <TableBody>
              {medicineInventory.map((medicine) => (
                <TableRow key={medicine.id} sx={{ cursor: 'pointer' }} onClick={() => handleCardClick('medicine', medicine.id)}>
                  <TableCell>{medicine.name}</TableCell>
                  <TableCell>{medicine.stock}</TableCell>
                  <TableCell>{medicine.threshold}</TableCell>
                  <TableCell>{medicine.expiry}</TableCell>
                  <TableCell>
                    <Chip label={medicine.status} color={getStatusColor(medicine.status)} size="small" />
                  </TableCell>
                  <TableCell>
                    <IconButton size="small">
                      <ViewIcon />
                    </IconButton>
                    <IconButton size="small">
                      <EditIcon />
                    </IconButton>
                  </TableCell>
                </TableRow>
              ))}
            </TableBody>
          </Table>
        </TableContainer>
      </CardContent>
    </Card>
  );

  const renderReferrals = () => (
    <Card>
      <CardContent>
        <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', mb: 2 }}>
          <Typography variant="h6">Referrals</Typography>
          <Button startIcon={<AddIcon />} variant="outlined" size="small">
            New Referral
          </Button>
        </Box>
        <List>
          {referrals.map((referral) => (
            <ListItem key={referral.id} divider sx={{ cursor: 'pointer' }} onClick={() => handleCardClick('referral', referral.id)}>
              <ListItemIcon>
                <ReferralIcon color="primary" />
              </ListItemIcon>
              <ListItemText
                primary={`${referral.patient} - ${referral.reason}`}
                secondary={`Hospital: ${referral.hospital}`}
              />
              <Chip label={referral.status} color={getStatusColor(referral.status)} size="small" />
            </ListItem>
          ))}
        </List>
      </CardContent>
    </Card>
  );

  return (
    <Box sx={{ p: 3 }}>
      {/* Header */}
      <Box sx={{ mb: 4 }}>
        <Typography variant="h4" component="h1" gutterBottom>
          🏥 Barangay Health Station
        </Typography>
        <Typography variant="body1" color="text.secondary">
          Community health services and medical care management
        </Typography>
      </Box>

      {/* Quick Stats */}
      <Grid container spacing={3} sx={{ mb: 4 }}>
        <Grid item xs={12} sm={6} md={3}>
          <Card sx={{ background: 'linear-gradient(135deg, #2e7d32 0%, #4caf50 100%)', color: 'white' }}>
            <CardContent>
              <Box sx={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
                <Box>
                  <Typography variant="h4" component="div">
                    {patientRecords.length}
                  </Typography>
                  <Typography variant="body2" sx={{ opacity: 0.9 }}>
                    Active Patients
                  </Typography>
                </Box>
                <PatientIcon sx={{ fontSize: 40, opacity: 0.8 }} />
              </Box>
            </CardContent>
          </Card>
        </Grid>

        <Grid item xs={12} sm={6} md={3}>
          <Card sx={{ background: 'linear-gradient(135deg, #1976d2 0%, #42a5f5 100%)', color: 'white' }}>
            <CardContent>
              <Box sx={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
                <Box>
                  <Typography variant="h4" component="div">
                    {consultations.filter(c => c.status === 'Scheduled').length}
                  </Typography>
                  <Typography variant="body2" sx={{ opacity: 0.9 }}>
                    Today's Consultations
                  </Typography>
                </Box>
                <ConsultationIcon sx={{ fontSize: 40, opacity: 0.8 }} />
              </Box>
            </CardContent>
          </Card>
        </Grid>

        <Grid item xs={12} sm={6} md={3}>
          <Card sx={{ background: 'linear-gradient(135deg, #ed6c02 0%, #ff9800 100%)', color: 'white' }}>
            <CardContent>
              <Box sx={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
                <Box>
                  <Typography variant="h4" component="div">
                    {vaccinations.reduce((sum, v) => sum + v.administered, 0)}
                  </Typography>
                  <Typography variant="body2" sx={{ opacity: 0.9 }}>
                    Vaccinations Given
                  </Typography>
                </Box>
                <VaccineIcon sx={{ fontSize: 40, opacity: 0.8 }} />
              </Box>
            </CardContent>
          </Card>
        </Grid>

        <Grid item xs={12} sm={6} md={3}>
          <Card sx={{ background: 'linear-gradient(135deg, #7b1fa2 0%, #9c27b0 100%)', color: 'white' }}>
            <CardContent>
              <Box sx={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
                <Box>
                  <Typography variant="h4" component="div">
                    {medicineInventory.filter(m => m.status === 'Low Stock').length}
                  </Typography>
                  <Typography variant="body2" sx={{ opacity: 0.9 }}>
                    Low Stock Items
                  </Typography>
                </Box>
                <InventoryIcon sx={{ fontSize: 40, opacity: 0.8 }} />
              </Box>
            </CardContent>
          </Card>
        </Grid>
      </Grid>

      {/* Department Modules */}
      <Grid container spacing={3}>
        <Grid item xs={12}>
          <Card>
            <CardContent sx={{ pb: 0 }}>
              <Tabs value={activeTab} onChange={(e, newValue) => setActiveTab(newValue)}>
                <Tab label="Patient Records" />
                <Tab label="Consultations" />
                <Tab label="Vaccinations" />
                <Tab label="Medicine Inventory" />
                <Tab label="Referrals" />
              </Tabs>
            </CardContent>
          </Card>
        </Grid>

        <Grid item xs={12}>
          {activeTab === 0 && renderPatientRecords()}
          {activeTab === 1 && renderConsultations()}
          {activeTab === 2 && renderVaccinations()}
          {activeTab === 3 && renderMedicineInventory()}
          {activeTab === 4 && renderReferrals()}
        </Grid>
      </Grid>
    </Box>
  );
};

export default HealthStation;