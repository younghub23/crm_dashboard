const express = require('express');
const { body } = require('express-validator');
const { validate } = require('../middleware/validation');
const { authenticate } = require('../middleware/auth');
const {
  getMeetings,
  getMeeting,
  createMeeting,
  updateMeeting,
  deleteMeeting,
  updateActionItem
} = require('../controllers/meeting.controller');

const router = express.Router();

// All routes require authentication
router.use(authenticate);

// Validation Rules
const meetingValidation = [
  body('title').notEmpty().trim().withMessage('Title is required'),
  body('meetingDate').isISO8601().withMessage('Valid meeting date is required'),
  body('contactIds').optional().isArray().withMessage('Contact IDs must be an array')
];

// Routes
router.get('/', getMeetings);
router.get('/:id', getMeeting);
router.post('/', meetingValidation, validate, createMeeting);
router.put('/:id', updateMeeting);
router.delete('/:id', deleteMeeting);
router.put('/:meetingId/action-items/:actionItemId', updateActionItem);

module.exports = router;
