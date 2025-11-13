const express = require('express');
const { body } = require('express-validator');
const { validate } = require('../middleware/validation');
const { authenticate } = require('../middleware/auth');
const {
  getFollowUps,
  getFollowUp,
  createFollowUp,
  updateFollowUp,
  deleteFollowUp,
  completeFollowUp,
  getFollowUpStats
} = require('../controllers/followup.controller');

const router = express.Router();

// All routes require authentication
router.use(authenticate);

// Validation Rules
const followUpValidation = [
  body('title').notEmpty().trim().withMessage('Title is required'),
  body('followUpDate').isISO8601().withMessage('Valid follow-up date is required'),
  body('priority').optional().isIn(['low', 'medium', 'high', 'urgent']).withMessage('Invalid priority')
];

// Routes
router.get('/', getFollowUps);
router.get('/stats', getFollowUpStats);
router.get('/:id', getFollowUp);
router.post('/', followUpValidation, validate, createFollowUp);
router.put('/:id', updateFollowUp);
router.delete('/:id', deleteFollowUp);
router.post('/:id/complete', completeFollowUp);

module.exports = router;
