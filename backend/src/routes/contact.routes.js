const express = require('express');
const { body } = require('express-validator');
const { validate } = require('../middleware/validation');
const { authenticate } = require('../middleware/auth');
const {
  getContacts,
  getContact,
  createContact,
  updateContact,
  deleteContact,
  getContactStats
} = require('../controllers/contact.controller');

const router = express.Router();

// All routes require authentication
router.use(authenticate);

// Validation Rules
const contactValidation = [
  body('firstName').notEmpty().trim().withMessage('First name is required'),
  body('lastName').notEmpty().trim().withMessage('Last name is required'),
  body('contactType').isIn(['personal', 'professional']).withMessage('Contact type must be personal or professional'),
  body('email').optional().isEmail().normalizeEmail().withMessage('Valid email required'),
  body('phone').optional().trim()
];

// Routes
router.get('/', getContacts);
router.get('/stats', getContactStats);
router.get('/:id', getContact);
router.post('/', contactValidation, validate, createContact);
router.put('/:id', updateContact);
router.delete('/:id', deleteContact);

module.exports = router;
