/**
 * Authentication Controller
 * Handles user registration, login, and password management with OTP verification
 */
const User = require('../models/User');
const OTP = require('../models/OTP');
const { validationResult } = require('express-validator');
const { sendOTPEmail } = require('../utils/emailService');
const bcrypt = require('bcryptjs');
const jwt = require('jsonwebtoken');

/**
 * Generate a 6-digit OTP for verification
 * @returns {string} 6-digit OTP string
 */
const generateOTP = () => {
  return Math.floor(100000 + Math.random() * 900000).toString();
};

/**
 * Register a new user with validation
 * @param {Object} req - Express request object containing user registration data
 * @param {Object} res - Express response object
 */
const registerUser = async (req, res) => {
  const errors = validationResult(req);
  if (!errors.isEmpty()) {
    return res.status(422).json({ errors: errors.array() });
  }

  const { name, email, mobile, password, confirm_password } = req.body;

  if (password !== confirm_password) {
    return res.status(422).json({ error: 'Passwords do not match' });
  }

  try {
    let user = await User.findOne({ $or: [{ email }, { mobile }] });
    if (user) {
      return res.status(422).json({ error: 'User with this email or mobile number already exists' });
    }

    user = new User({
      name,
      email,
      mobile,
      password
    });

    await user.save();
    res.status(201).json({ message: 'Registration successful' });
  } catch (err) {
    console.error(err.message);
    res.status(500).send('Server error');
  }
};

/**
 * Initiate user signup process with OTP verification
 * @param {Object} req - Express request object containing signup data
 * @param {Object} res - Express response object
 */
const initiateSignup = async (req, res) => {
  const errors = validationResult(req);
  if (!errors.isEmpty()) {
    return res.status(422).json({ errors: errors.array() });
  }

  const { name, email, mobile, password, confirm_password } = req.body;

  if (password !== confirm_password) {
    return res.status(422).json({ error: 'Passwords do not match' });
  }

  try {
    let user = await User.findOne({ $or: [{ email }, { mobile }] });
    if (user) {
      return res.status(422).json({ error: 'User with this email or mobile number already exists' });
    }

    const otp = generateOTP();
    
    await OTP.deleteMany({ email, type: 'signup' });

    await OTP.create({
      email,
      otp,
      type: 'signup',
      pendingUserData: {
        name,
        email,
        mobile,
        password
      }
    });

    await sendOTPEmail(email, otp, 'signup');

    res.json({ message: 'OTP sent to your email' });
  } catch (err) {
    console.error(err.message);
    res.status(500).send('Server error');
  }
};

/**
 * Verify OTP and complete user signup
 * @param {Object} req - Express request object containing email and OTP
 * @param {Object} res - Express response object
 */
const verifySignupOTP = async (req, res) => {
  const { email, otp } = req.body;

  try {
    const otpDoc = await OTP.findOne({
      email,
      otp,
      type: 'signup'
    });

    if (!otpDoc) {
      return res.status(400).json({ error: 'Invalid or expired OTP' });
    }

    const userData = otpDoc.pendingUserData;
    if (!userData) {
      return res.status(400).json({ error: 'Registration data not found' });
    }

    const user = new User(userData);
    await user.save();

    await OTP.deleteOne({ _id: otpDoc._id });

    res.status(201).json({ message: 'Registration successful' });
  } catch (err) {
    console.error(err.message);
    res.status(500).send('Server error');
  }
};

/**
 * Initiate password reset process by sending OTP
 * @param {Object} req - Express request object containing user email
 * @param {Object} res - Express response object
 */
const initiateForgotPassword = async (req, res) => {
  const { email } = req.body;

  try {
    const user = await User.findOne({ email });
    if (!user) {
      return res.status(404).json({ error: 'User not found' });
    }

    const otp = generateOTP();
    
    await OTP.deleteMany({ email, type: 'password_reset' });

    await OTP.create({
      email,
      otp,
      type: 'password_reset'
    });

    await sendOTPEmail(email, otp, 'password_reset');

    res.json({ message: 'Password reset OTP sent to your email' });
  } catch (err) {
    console.error(err.message);
    res.status(500).send('Server error');
  }
};

/**
 * Verify OTP for password reset process
 * @param {Object} req - Express request object containing email and OTP
 * @param {Object} res - Express response object
 */
const verifyResetOTP = async (req, res) => {
  const { email, otp } = req.body;

  try {
    const otpDoc = await OTP.findOne({
      email,
      otp,
      type: 'password_reset'
    });

    if (!otpDoc) {
      return res.status(400).json({ error: 'Invalid or expired OTP' });
    }

    otpDoc.verified = true;
    await otpDoc.save();
    res.json({ message: 'OTP verified successfully' });
  } catch (err) {
    console.error(err.message);
    res.status(500).send('Server error');
  }
};

/**
 * Reset user password after OTP verification
 * @param {Object} req - Express request object containing email and new password
 * @param {Object} res - Express response object
 */
const resetPassword = async (req, res) => {
  const { email, password, confirm_password } = req.body;
  if (!email){
    return res.status(400).json({ error: 'Enter a valid email.' });
  }
  if (password !== confirm_password) {
    return res.status(400).json({ error: 'Passwords do not match' });
  }

  try {
    const otpDoc = await OTP.findOne({
      email,
      type: 'password_reset',
      verified: true
    });

    if (!otpDoc) {
      return res.status(400).json({ error: 'Please verify OTP first' });
    }

    const user = await User.findOne({ email });
    if (!user) {
      return res.status(404).json({ error: 'User not found' });
    }

    user.password = password;
    await user.save();

    await OTP.deleteOne({ _id: otpDoc._id });

    res.json({ message: 'Password reset successful' });
  } catch (err) {
    console.error(err.message);
    res.status(500).send('Server error');
  }
};

module.exports = {
  registerUser,
  initiateSignup,
  verifySignupOTP,
  initiateForgotPassword,
  verifyResetOTP,
  resetPassword
};