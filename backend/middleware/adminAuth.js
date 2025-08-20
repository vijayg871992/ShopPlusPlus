const jwt = require('jsonwebtoken');
const Admin = require('../models/Admin');

const adminAuth = async (req, res, next) => {
  try {
    const token = req.headers.authorization?.split(' ')[1];
    
    if (!token) {
      return res.status(401).json({ 
        success: false, 
        message: 'Access denied. No token provided.' 
      });
    }

    const decoded = jwt.verify(token, process.env.JWT_SECRET || 'admin-secret-key');
    const admin = await Admin.findById(decoded.id).select('-password');

    if (!admin || !admin.isActive) {
      return res.status(401).json({ 
        success: false, 
        message: 'Access denied. Invalid token.' 
      });
    }

    req.admin = admin;
    next();
  } catch (error) {
    res.status(401).json({ 
      success: false, 
      message: 'Access denied. Invalid token.' 
    });
  }
};

const superAdminAuth = async (req, res, next) => {
  try {
    await adminAuth(req, res, () => {
      if (req.admin.role !== 'super-admin') {
        return res.status(403).json({ 
          success: false, 
          message: 'Access denied. Super admin role required.' 
        });
      }
      next();
    });
  } catch (error) {
    res.status(401).json({ 
      success: false, 
      message: 'Access denied.' 
    });
  }
};

module.exports = { adminAuth, superAdminAuth };