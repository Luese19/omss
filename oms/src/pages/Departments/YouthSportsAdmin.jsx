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
  Table,
  TableBody,
  TableCell,
  TableContainer,
  TableHead,
  TableRow,
  Paper,
  Tabs,
  Tab,
  LinearProgress,
  IconButton
} from '@mui/material';
import {
  SportsSoccer as SportsIcon,
  School as EducationIcon,
  Event as EventIcon,
  People as PeopleIcon,
  EmojiEvents as AchievementIcon,
  Schedule as ScheduleIcon,
  TrendingUp as TrendingIcon,
  Add as AddIcon,
  Edit as EditIcon,
  Visibility as ViewIcon,
  Group as GroupIcon,
  Star as StarIcon,
  Assessment as AssessmentIcon
} from '@mui/icons-material';

const YouthSportsAdmin = () => {
  const theme = useTheme();
  const [activeTab, setActiveTab] = useState(0);

  // Mock data for Youth and Sports Department
  const programs = [
    { id: 1, name: 'Basketball Training Program', participants: 45, status: 'Active', coach: 'Coach Reyes', schedule: 'Mon, Wed, Fri 4-6PM' },
    { id: 2, name: 'Volleyball Youth League', participants: 32, status: 'Active', coach: 'Coach Santos', schedule: 'Tue, Thu 3-5PM' },
    { id: 3, name: 'Swimming Lessons', participants: 28, status: 'Registration Open', coach: 'Coach Cruz', schedule: 'Sat, Sun 9-11AM' },
    { id: 4, name: 'Athletics Training', participants: 15, status: 'Planning', coach: 'Coach Garcia', schedule: 'TBD' }
  ];

  const events = [
    { id: 1, name: 'Inter-Barangay Basketball Tournament', date: '2024-02-15', type: 'Competition', participants: 120, status: 'Upcoming' },
    { id: 2, name: 'Youth Sports Festival', date: '2024-03-20', type: 'Festival', participants: 200, status: 'Planning' },
    { id: 3, name: 'Summer Sports Camp', date: '2024-04-01', type: 'Camp', participants: 80, status: 'Registration Open' }
  ];

  const volunteerHours = [
    { id: 1, name: 'Maria Santos', hours: 45, program: 'Basketball Training', rating: 5 },
    { id: 2, name: 'Juan Cruz', hours: 38, program: 'Volleyball League', rating: 4.8 },
    { id: 3, name: 'Ana Reyes', hours: 52, program: 'Swimming Lessons', rating: 4.9 },
    { id: 4, name: 'Carlos Mendoza', hours: 29, program: 'Athletics Training', rating: 4.7 }
  ];

  const participants = [
    { id: 1, name: 'Pedro Silva', age: 16, program: 'Basketball', level: 'Advanced', attendance: 95 },
    { id: 2, name: 'Carmen Lopez', age: 14, program: 'Volleyball', level: 'Intermediate', attendance: 88 },
    { id: 3, name: 'Miguel Torres', age: 17, program: 'Swimming', level: 'Beginner', attendance: 92 },
    { id: 4, name: 'Lisa Wong', age: 15, program: 'Athletics', level: 'Advanced', attendance: 97 }
  ];

  const achievements = [
    { id: 1, participant: 'Pedro Silva', achievement: 'MVP Basketball Tournament', date: '2024-01-10', type: 'Sports' },
    { id: 2, participant: 'Lisa Wong', achievement: '100m Dash Champion', date: '2024-01-05', type: 'Athletics' },
    { id: 3, participant: 'Carmen Lopez', achievement: 'Most Improved Player', date: '2023-12-20', type: 'Volleyball' },
    { id: 4, participant: 'Miguel Torres', achievement: 'Perfect Attendance Award', date: '2023-12-15', type: 'Swimming' }
  ];

  const getStatusColor = (status) => {
    switch (status.toLowerCase()) {
      case 'active':
      case 'completed':
      case 'upcoming':
        return 'success';
      case 'planning':
      case 'registration open':
      case 'scheduled':
        return 'warning';
      case 'cancelled':
        return 'error';
      default:
        return 'default';
    }
  };

  const getLevelColor = (level) => {
    switch (level.toLowerCase()) {
      case 'advanced':
        return 'error';
      case 'intermediate':
        return 'warning';
      case 'beginner':
        return 'success';
      default:
        return 'default';
    }
  };

  const handleCardClick = (type, id) => {
    console.log(`Navigate to ${type} with id ${id}`);
  };

  const renderPrograms = () => (
    <Card>
      <CardContent>
        <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', mb: 2 }}>
          <Typography variant="h6">Sports Programs</Typography>
          <Button startIcon={<AddIcon />} variant="outlined" size="small">
            Create Program
          </Button>
        </Box>
        <TableContainer>
          <Table size="small">
            <TableHead>
              <TableRow>
                <TableCell>Program</TableCell>
                <TableCell>Participants</TableCell>
                <TableCell>Coach</TableCell>
                <TableCell>Schedule</TableCell>
                <TableCell>Status</TableCell>
                <TableCell>Actions</TableCell>
              </TableRow>
            </TableHead>
            <TableBody>
              {programs.map((program) => (
                <TableRow key={program.id} sx={{ cursor: 'pointer' }} onClick={() => handleCardClick('program', program.id)}>
                  <TableCell>{program.name}</TableCell>
                  <TableCell>{program.participants}</TableCell>
                  <TableCell>{program.coach}</TableCell>
                  <TableCell>{program.schedule}</TableCell>
                  <TableCell>
                    <Chip label={program.status} color={getStatusColor(program.status)} size="small" />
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

  const renderEvents = () => (
    <Card>
      <CardContent>
        <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', mb: 2 }}>
          <Typography variant="h6">Events & Competitions</Typography>
          <Button startIcon={<AddIcon />} variant="outlined" size="small">
            Create Event
          </Button>
        </Box>
        <List>
          {events.map((event) => (
            <ListItem key={event.id} divider sx={{ cursor: 'pointer' }} onClick={() => handleCardClick('event', event.id)}>
              <ListItemIcon>
                <EventIcon color="primary" />
              </ListItemIcon>
              <ListItemText
                primary={event.name}
                secondary={`${event.date} • ${event.type} • ${event.participants} participants`}
              />
              <Chip label={event.status} color={getStatusColor(event.status)} size="small" />
            </ListItem>
          ))}
        </List>
      </CardContent>
    </Card>
  );

  const renderParticipants = () => (
    <Card>
      <CardContent>
        <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', mb: 2 }}>
          <Typography variant="h6">Program Participants</Typography>
          <Button startIcon={<AddIcon />} variant="outlined" size="small">
            Add Participant
          </Button>
        </Box>
        <TableContainer>
          <Table size="small">
            <TableHead>
              <TableRow>
                <TableCell>Name</TableCell>
                <TableCell>Age</TableCell>
                <TableCell>Program</TableCell>
                <TableCell>Level</TableCell>
                <TableCell>Attendance</TableCell>
                <TableCell>Actions</TableCell>
              </TableRow>
            </TableHead>
            <TableBody>
              {participants.map((participant) => (
                <TableRow key={participant.id} sx={{ cursor: 'pointer' }} onClick={() => handleCardClick('participant', participant.id)}>
                  <TableCell>{participant.name}</TableCell>
                  <TableCell>{participant.age}</TableCell>
                  <TableCell>{participant.program}</TableCell>
                  <TableCell>
                    <Chip label={participant.level} color={getLevelColor(participant.level)} size="small" />
                  </TableCell>
                  <TableCell>
                    <Box sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
                      <Box sx={{ width: 60 }}>
                        <LinearProgress variant="determinate" value={participant.attendance} />
                      </Box>
                      <Typography variant="body2">{participant.attendance}%</Typography>
                    </Box>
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

  const renderVolunteerHours = () => (
    <Card>
      <CardContent>
        <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', mb: 2 }}>
          <Typography variant="h6">Volunteer Hours</Typography>
          <Button startIcon={<AddIcon />} variant="outlined" size="small">
            Add Volunteer
          </Button>
        </Box>
        <TableContainer>
          <Table size="small">
            <TableHead>
              <TableRow>
                <TableCell>Volunteer</TableCell>
                <TableCell>Program</TableCell>
                <TableCell>Hours</TableCell>
                <TableCell>Rating</TableCell>
                <TableCell>Actions</TableCell>
              </TableRow>
            </TableHead>
            <TableBody>
              {volunteerHours.map((volunteer) => (
                <TableRow key={volunteer.id} sx={{ cursor: 'pointer' }} onClick={() => handleCardClick('volunteer', volunteer.id)}>
                  <TableCell>{volunteer.name}</TableCell>
                  <TableCell>{volunteer.program}</TableCell>
                  <TableCell>{volunteer.hours}h</TableCell>
                  <TableCell>
                    <Box sx={{ display: 'flex', alignItems: 'center', gap: 0.5 }}>
                      <StarIcon sx={{ color: 'gold', fontSize: 16 }} />
                      <Typography variant="body2">{volunteer.rating}</Typography>
                    </Box>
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

  const renderAchievements = () => (
    <Card>
      <CardContent>
        <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', mb: 2 }}>
          <Typography variant="h6">Recent Achievements</Typography>
          <Button startIcon={<AddIcon />} variant="outlined" size="small">
            Add Achievement
          </Button>
        </Box>
        <List>
          {achievements.map((achievement) => (
            <ListItem key={achievement.id} divider sx={{ cursor: 'pointer' }} onClick={() => handleCardClick('achievement', achievement.id)}>
              <ListItemIcon>
                <AchievementIcon sx={{ color: 'gold' }} />
              </ListItemIcon>
              <ListItemText
                primary={`${achievement.participant} - ${achievement.achievement}`}
                secondary={`${achievement.type} • ${achievement.date}`}
              />
              <Chip label={achievement.type} color="primary" size="small" />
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
          🏆 Youth and Sports Administration
        </Typography>
        <Typography variant="body1" color="text.secondary">
          Youth development programs and sports management
        </Typography>
      </Box>

      {/* Quick Stats */}
      <Grid container spacing={3} sx={{ mb: 4 }}>
        <Grid item xs={12} sm={6} md={3}>
          <Card sx={{ background: 'linear-gradient(135deg, #ff6b35 0%, #f7931e 100%)', color: 'white' }}>
            <CardContent>
              <Box sx={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
                <Box>
                  <Typography variant="h4" component="div">
                    {programs.filter(p => p.status === 'Active').length}
                  </Typography>
                  <Typography variant="body2" sx={{ opacity: 0.9 }}>
                    Active Programs
                  </Typography>
                </Box>
                <SportsIcon sx={{ fontSize: 40, opacity: 0.8 }} />
              </Box>
            </CardContent>
          </Card>
        </Grid>

        <Grid item xs={12} sm={6} md={3}>
          <Card sx={{ background: 'linear-gradient(135deg, #667eea 0%, #764ba2 100%)', color: 'white' }}>
            <CardContent>
              <Box sx={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
                <Box>
                  <Typography variant="h4" component="div">
                    {participants.length}
                  </Typography>
                  <Typography variant="body2" sx={{ opacity: 0.9 }}>
                    Total Participants
                  </Typography>
                </Box>
                <GroupIcon sx={{ fontSize: 40, opacity: 0.8 }} />
              </Box>
            </CardContent>
          </Card>
        </Grid>

        <Grid item xs={12} sm={6} md={3}>
          <Card sx={{ background: 'linear-gradient(135deg, #f093fb 0%, #f5576c 100%)', color: 'white' }}>
            <CardContent>
              <Box sx={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
                <Box>
                  <Typography variant="h4" component="div">
                    {events.filter(e => e.status === 'Upcoming').length}
                  </Typography>
                  <Typography variant="body2" sx={{ opacity: 0.9 }}>
                    Upcoming Events
                  </Typography>
                </Box>
                <EventIcon sx={{ fontSize: 40, opacity: 0.8 }} />
              </Box>
            </CardContent>
          </Card>
        </Grid>

        <Grid item xs={12} sm={6} md={3}>
          <Card sx={{ background: 'linear-gradient(135deg, #4facfe 0%, #00f2fe 100%)', color: 'white' }}>
            <CardContent>
              <Box sx={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
                <Box>
                  <Typography variant="h4" component="div">
                    {volunteerHours.reduce((sum, v) => sum + v.hours, 0)}
                  </Typography>
                  <Typography variant="body2" sx={{ opacity: 0.9 }}>
                    Volunteer Hours
                  </Typography>
                </Box>
                <ScheduleIcon sx={{ fontSize: 40, opacity: 0.8 }} />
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
                <Tab label="Programs" />
                <Tab label="Events" />
                <Tab label="Participants" />
                <Tab label="Volunteers" />
                <Tab label="Achievements" />
              </Tabs>
            </CardContent>
          </Card>
        </Grid>

        <Grid item xs={12}>
          {activeTab === 0 && renderPrograms()}
          {activeTab === 1 && renderEvents()}
          {activeTab === 2 && renderParticipants()}
          {activeTab === 3 && renderVolunteerHours()}
          {activeTab === 4 && renderAchievements()}
        </Grid>
      </Grid>
    </Box>
  );
};

export default YouthSportsAdmin;