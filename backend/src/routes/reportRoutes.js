const express = require('express');
const router = express.Router();
const reportController = require('../controllers/reportController');
const { authenticate } = require('../middleware/auth');

// Public or Authenticated submission
router.post('/submit', (req, res, next) => {
  // If authorization header provided, authenticate optionally
  if (req.headers.authorization) {
    return authenticate(req, res, next);
  }
  next();
}, reportController.submitReport);

// Protected list of reports
router.get('/', (req, res, next) => {
  if (req.headers.authorization) {
    return authenticate(req, res, next);
  }
  next();
}, reportController.getAllReports);

// Get single report with tracking timeline
router.get('/:id', reportController.getReportById);

// Update status
router.patch('/:id/status', authenticate, reportController.updateReportStatus);

module.exports = router;

