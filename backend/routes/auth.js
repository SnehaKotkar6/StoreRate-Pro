const express = require('express');
const router = express.Router();
const { body } = require('express-validator');
const authController = require('../controllers/authController');
const { authenticate } = require('../middleware/auth');

router.post('/register', [
  body('name').isLength({ min: 20, max: 60 }).withMessage('Name must be between 20 and 60 characters.'),
  body('email').isEmail().withMessage('Valid email is required.'),
  body('password').matches(/^(?=.*[A-Z])(?=.*[!@#$%^&*(),.?":{}|<>]).{8,16}$/).withMessage('Password must be 8-16 characters with at least one uppercase letter and one special character.'),
  body('address').isLength({ max: 400 }).withMessage('Address must be at most 400 characters.')
], authController.register);

router.post('/login', [
  body('email').isEmail().withMessage('Valid email is required.'),
  body('password').notEmpty().withMessage('Password is required.')
], authController.login);

router.put('/password', authenticate, [
  body('currentPassword').notEmpty().withMessage('Current password is required.'),
  body('newPassword').matches(/^(?=.*[A-Z])(?=.*[!@#$%^&*(),.?":{}|<>]).{8,16}$/).withMessage('Password must be 8-16 characters with at least one uppercase letter and one special character.')
], authController.updatePassword);

module.exports = router;
