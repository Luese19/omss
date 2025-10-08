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
  IconButton,
  LinearProgress
} from '@mui/material';
import {
  AccountBalance as AccountIcon,
  Receipt as ReceiptIcon,
  Payment as PaymentIcon,
  Assessment as BudgetIcon,
  RequestQuote as TaxIcon,
  TrendingUp as TrendingIcon,
  Add as AddIcon,
  Edit as EditIcon,
  Visibility as ViewIcon,
  Print as PrintIcon
} from '@mui/icons-material';

const TreasurerOffice = () => {
  const theme = useTheme();
  const [activeTab, setActiveTab] = useState(0);

  // Mock data for Treasurer Office
  const transactions = [
    { id: 1, type: 'Income', description: 'Barangay Clearance Fee', amount: 1500, date: '2024-01-15', reference: 'BC-001' },
    { id: 2, type: 'Expense', description: 'Office Supplies', amount: -850, date: '2024-01-14', reference: 'OR-045' },
    { id: 3, type: 'Income', description: 'Business Permit Fee', amount: 2500, date: '2024-01-13', reference: 'BP-023' },
    { id: 4, type: 'Expense', description: 'Equipment Maintenance', amount: -1200, date: '2024-01-12', reference: 'OR-044' }
  ];

  const budgetData = [
    { category: 'Infrastructure', allocated: 2000000, spent: 1800000, remaining: 200000 },
    { category: 'Health Programs', allocated: 1500000, spent: 1200000, remaining: 300000 },
    { category: 'Administrative', allocated: 1000000, spent: 600000, remaining: 400000 },
    { category: 'Emergency Fund', allocated: 500000, spent: 150000, remaining: 350000 }
  ];

  const receipts = [
    { id: 1, number: 'OR-2024-001', payer: 'Juan Dela Cruz', amount: 150, purpose: 'Barangay Clearance', date: '2024-01-15' },
    { id: 2, number: 'OR-2024-002', payer: 'Maria Santos', amount: 300, purpose: 'Business Permit', date: '2024-01-15' },
    { id: 3, number: 'OR-2024-003', payer: 'Pedro Reyes', amount: 100, purpose: 'Certificate', date: '2024-01-14' }
  ];

  const taxRecords = [
    { id: 1, taxpayer: 'ABC Corporation', type: 'Business Tax', amount: 15000, status: 'Paid', dueDate: '2024-03-31' },
    { id: 2, taxpayer: 'XYZ Store', type: 'Business Tax', amount: 8500, status: 'Pending', dueDate: '2024-03-31' },
    { id: 3, taxpayer: 'Local Market Vendor', type: 'Stall Rental', amount: 2000, status: 'Paid', dueDate: '2024-01-31' }
  ];

  const getStatusColor = (status) => {
    switch (status.toLowerCase()) {
      case 'paid':
      case 'completed':
        return 'success';
      case 'pending':
      case 'overdue':
        return 'warning';
      case 'cancelled':
        return 'error';
      default:
        return 'default';
    }
  };

  const getTransactionColor = (type) => {
    return type === 'Income' ? 'success.main' : 'error.main';
  };

  const formatCurrency = (amount) => {
    return new Intl.NumberFormat('en-PH', {
      style: 'currency',
      currency: 'PHP'
    }).format(Math.abs(amount));
  };

  const handleCardClick = (type, id) => {
    console.log(`Navigate to ${type} with id ${id}`);
  };

  const renderTransactions = () => (
    <Card>
      <CardContent>
        <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', mb: 2 }}>
          <Typography variant="h6">Recent Transactions</Typography>
          <Button startIcon={<AddIcon />} variant="outlined" size="small">
            New Transaction
          </Button>
        </Box>
        <TableContainer>
          <Table size="small">
            <TableHead>
              <TableRow>
                <TableCell>Type</TableCell>
                <TableCell>Description</TableCell>
                <TableCell>Amount</TableCell>
                <TableCell>Date</TableCell>
                <TableCell>Reference</TableCell>
                <TableCell>Actions</TableCell>
              </TableRow>
            </TableHead>
            <TableBody>
              {transactions.map((transaction) => (
                <TableRow key={transaction.id} sx={{ cursor: 'pointer' }} onClick={() => handleCardClick('transaction', transaction.id)}>
                  <TableCell>
                    <Chip
                      label={transaction.type}
                      color={transaction.type === 'Income' ? 'success' : 'error'}
                      size="small"
                    />
                  </TableCell>
                  <TableCell>{transaction.description}</TableCell>
                  <TableCell sx={{ color: getTransactionColor(transaction.type), fontWeight: 'bold' }}>
                    {formatCurrency(transaction.amount)}
                  </TableCell>
                  <TableCell>{transaction.date}</TableCell>
                  <TableCell>{transaction.reference}</TableCell>
                  <TableCell>
                    <IconButton size="small">
                      <ViewIcon />
                    </IconButton>
                    <IconButton size="small">
                      <PrintIcon />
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

  const renderBudget = () => (
    <Card>
      <CardContent>
        <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', mb: 2 }}>
          <Typography variant="h6">Budget Overview</Typography>
          <Button startIcon={<AddIcon />} variant="outlined" size="small">
            Update Budget
          </Button>
        </Box>
        <TableContainer>
          <Table size="small">
            <TableHead>
              <TableRow>
                <TableCell>Category</TableCell>
                <TableCell>Allocated</TableCell>
                <TableCell>Spent</TableCell>
                <TableCell>Remaining</TableCell>
                <TableCell>Utilization</TableCell>
                <TableCell>Actions</TableCell>
              </TableRow>
            </TableHead>
            <TableBody>
              {budgetData.map((item, index) => {
                const utilization = (item.spent / item.allocated) * 100;
                return (
                  <TableRow key={index} sx={{ cursor: 'pointer' }} onClick={() => handleCardClick('budget', index)}>
                    <TableCell>{item.category}</TableCell>
                    <TableCell>{formatCurrency(item.allocated)}</TableCell>
                    <TableCell>{formatCurrency(item.spent)}</TableCell>
                    <TableCell>{formatCurrency(item.remaining)}</TableCell>
                    <TableCell>
                      <Box sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
                        <Box sx={{ width: 60 }}>
                          <LinearProgress variant="determinate" value={utilization} />
                        </Box>
                        <Typography variant="body2">{utilization.toFixed(1)}%</Typography>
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
                );
              })}
            </TableBody>
          </Table>
        </TableContainer>
      </CardContent>
    </Card>
  );

  const renderReceipts = () => (
    <Card>
      <CardContent>
        <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', mb: 2 }}>
          <Typography variant="h6">Official Receipts</Typography>
          <Button startIcon={<AddIcon />} variant="outlined" size="small">
            Issue Receipt
          </Button>
        </Box>
        <List>
          {receipts.map((receipt) => (
            <ListItem key={receipt.id} divider sx={{ cursor: 'pointer' }} onClick={() => handleCardClick('receipt', receipt.id)}>
              <ListItemIcon>
                <ReceiptIcon color="primary" />
              </ListItemIcon>
              <ListItemText
                primary={`${receipt.number} - ${receipt.payer}`}
                secondary={`${receipt.purpose} • ${formatCurrency(receipt.amount)}`}
              />
              <Box sx={{ display: 'flex', gap: 1 }}>
                <Chip label={receipt.date} variant="outlined" size="small" />
                <IconButton size="small">
                  <PrintIcon />
                </IconButton>
              </Box>
            </ListItem>
          ))}
        </List>
      </CardContent>
    </Card>
  );

  const renderTaxRecords = () => (
    <Card>
      <CardContent>
        <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', mb: 2 }}>
          <Typography variant="h6">Tax Records</Typography>
          <Button startIcon={<AddIcon />} variant="outlined" size="small">
            Add Tax Record
          </Button>
        </Box>
        <TableContainer>
          <Table size="small">
            <TableHead>
              <TableRow>
                <TableCell>Taxpayer</TableCell>
                <TableCell>Type</TableCell>
                <TableCell>Amount</TableCell>
                <TableCell>Due Date</TableCell>
                <TableCell>Status</TableCell>
                <TableCell>Actions</TableCell>
              </TableRow>
            </TableHead>
            <TableBody>
              {taxRecords.map((tax) => (
                <TableRow key={tax.id} sx={{ cursor: 'pointer' }} onClick={() => handleCardClick('tax', tax.id)}>
                  <TableCell>{tax.taxpayer}</TableCell>
                  <TableCell>{tax.type}</TableCell>
                  <TableCell>{formatCurrency(tax.amount)}</TableCell>
                  <TableCell>{tax.dueDate}</TableCell>
                  <TableCell>
                    <Chip label={tax.status} color={getStatusColor(tax.status)} size="small" />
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

  return (
    <Box sx={{ p: 3 }}>
      {/* Header */}
      <Box sx={{ mb: 4 }}>
        <Typography variant="h4" component="h1" gutterBottom>
          💰 Barangay Treasurer Office
        </Typography>
        <Typography variant="body1" color="text.secondary">
          Financial management and budget administration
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
                    {formatCurrency(transactions.filter(t => t.type === 'Income').reduce((sum, t) => sum + t.amount, 0))}
                  </Typography>
                  <Typography variant="body2" sx={{ opacity: 0.9 }}>
                    Total Income
                  </Typography>
                </Box>
                <TrendingIcon sx={{ fontSize: 40, opacity: 0.8 }} />
              </Box>
            </CardContent>
          </Card>
        </Grid>

        <Grid item xs={12} sm={6} md={3}>
          <Card sx={{ background: 'linear-gradient(135deg, #d32f2f 0%, #f44336 100%)', color: 'white' }}>
            <CardContent>
              <Box sx={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
                <Box>
                  <Typography variant="h4" component="div">
                    {formatCurrency(Math.abs(transactions.filter(t => t.type === 'Expense').reduce((sum, t) => sum + t.amount, 0)))}
                  </Typography>
                  <Typography variant="body2" sx={{ opacity: 0.9 }}>
                    Total Expenses
                  </Typography>
                </Box>
                <PaymentIcon sx={{ fontSize: 40, opacity: 0.8 }} />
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
                    {budgetData.reduce((sum, item) => sum + item.remaining, 0).toLocaleString()}
                  </Typography>
                  <Typography variant="body2" sx={{ opacity: 0.9 }}>
                    Remaining Budget
                  </Typography>
                </Box>
                <AccountIcon sx={{ fontSize: 40, opacity: 0.8 }} />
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
                    {receipts.length}
                  </Typography>
                  <Typography variant="body2" sx={{ opacity: 0.9 }}>
                    Receipts Issued
                  </Typography>
                </Box>
                <ReceiptIcon sx={{ fontSize: 40, opacity: 0.8 }} />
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
                <Tab label="Transactions" />
                <Tab label="Budget" />
                <Tab label="Receipts" />
                <Tab label="Tax Records" />
              </Tabs>
            </CardContent>
          </Card>
        </Grid>

        <Grid item xs={12}>
          {activeTab === 0 && renderTransactions()}
          {activeTab === 1 && renderBudget()}
          {activeTab === 2 && renderReceipts()}
          {activeTab === 3 && renderTaxRecords()}
        </Grid>
      </Grid>
    </Box>
  );
};

export default TreasurerOffice;