/**
 * Authentication Routes
 * Defines REST API endpoints for user authentication and account management
 */
const express = require('express');
const { check } = require('express-validator');
const passport = require('../config/passport');
const jwt = require('jsonwebtoken');
const {
  registerUser,
  initiateSignup,
  verifySignupOTP,
  initiateForgotPassword,
  verifyResetOTP,
  resetPassword
} = require('../controllers/authController');

const router = express.Router();

// User registration with validation
router.post(
  '/register',
  [
    check('name', 'Name is required').not().isEmpty(),
    check('email', 'Please include a valid email').isEmail(),
    check('mobile', 'Mobile number is required').isLength({ min: 10, max: 10 }),
    check('password', 'Password must be at least 6 characters').isLength({ min: 6 })
  ],
  registerUser
);

// Initiate signup process with OTP
router.post(
  '/signup/initiate',
  [
    check('name', 'Name is required').not().isEmpty(),
    check('email', 'Please include a valid email').isEmail(),
    check('mobile', 'Mobile number is required').isLength({ min: 10, max: 10 }),
    check('password', 'Password must be at least 6 characters').isLength({ min: 6 })
  ],
  initiateSignup
);

// Verify OTP and complete signup
router.post(
  '/signup/verify',
  [
    check('email', 'Please include a valid email').isEmail(),
    check('otp', 'OTP is required').isLength({ min: 6, max: 6 })
  ],
  verifySignupOTP
);

// Initiate password reset
router.post(
  '/password/forgot',
  [
    check('email', 'Please include a valid email').isEmail()
  ],
  initiateForgotPassword
);

// Verify password reset OTP
router.post(
  '/password/verify-otp',
  [
    check('email', 'Please include a valid email').isEmail(),
    check('otp', 'OTP is required').isLength({ min: 6, max: 6 })
  ],
  verifyResetOTP
);

// Complete password reset
router.post(
  '/password/reset',
  [
    check('email', 'Please include a valid email').isEmail(),
    check('password', 'Password must be at least 6 characters').isLength({ min: 6 }),
    check('confirm_password', 'Confirm password is required').not().isEmpty()
  ],
  resetPassword
);

// Google OAuth routes
router.get('/google', passport.authenticate('google', {
  scope: ['profile', 'email']
}));

router.get('/google/callback', (req, res, next) => {
  passport.authenticate('google', { session: false }, (err, user) => {
    if (err) {
      console.error('Google OAuth error:', err);
      return res.redirect(`${process.env.CLIENT_URL || 'https://vijayg.dev/shopplusplus'}/#/auth/error?message=oauth_error`);
    }

    if (!user) {
      console.error('No user returned from Google OAuth');
      return res.redirect(`${process.env.CLIENT_URL || 'https://vijayg.dev/shopplusplus'}/#/auth/error?message=no_user`);
    }

    try {
      const token = jwt.sign(
        { 
          id: user._id,
          email: user.email,
          name: user.name
        },
        process.env.JWT_SECRET || 'MONGODB_URI=mongodb://127.0.0.1:27017/shopplusplus',
        { expiresIn: '7d' }
      );

      const userData = {
        id: user._id,
        email: user.email,
        name: user.name
      };

      const redirectUrl = `${process.env.CLIENT_URL || 'https://vijayg.dev/shopplusplus'}/#/auth/success?token=${encodeURIComponent(token)}&user=${encodeURIComponent(JSON.stringify(userData))}`;
      
      return res.redirect(redirectUrl);
    } catch (tokenError) {
      console.error('Token generation error:', tokenError);
      return res.redirect(`${process.env.CLIENT_URL || 'https://vijayg.dev/shopplusplus'}/#/auth/error?message=token_error`);
    }
  })(req, res, next);
});

module.exports = router;