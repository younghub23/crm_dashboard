const express = require('express');
const { authenticate } = require('../middleware/auth');
const {
  getDashboardOverview,
  getTimeline,
  getActivitySummary
} = require('../controllers/dashboard.controller');

const router = express.Router();

// All routes require authentication
router.use(authenticate);

// Routes
router.get('/overview', getDashboardOverview);
router.get('/timeline', getTimeline);
router.get('/activity', getActivitySummary);

module.exports = router;
