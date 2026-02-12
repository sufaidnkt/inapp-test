const jwt = require('jsonwebtoken');
const UserModel = require('../models/UserModel');

/**
 * JWT Authentication Middleware for API requests
 * Verifies the JWT token from Authorization header
 */
async function authenticate(req, res, next) {
  try {
    // Get token from header
    const authHeader = req.headers.authorization;
    
    if (!authHeader || !authHeader.startsWith('Bearer ')) {
      return res.status(401).json({
        success: false,
        error: 'Unauthorized',
        message: 'No token provided. Please login first.'
      });
    }

    // Extract token
    const token = authHeader.substring(7); // Remove 'Bearer ' prefix

    // Verify token
    const decoded = jwt.verify(token, process.env.JWT_SECRET);
    
    // Get user from database
    const user = await UserModel.findById(decoded.userId);
    
    if (!user) {
      return res.status(401).json({
        success: false,
        error: 'Unauthorized',
        message: 'Invalid token. User not found.'
      });
    }

    // Attach user to request object
    req.user = {
      userId: user._id.toString(),
      username: user.username,
      email: user.email,
      fullName: user.fullName,
      role: user.role
    };

    next();
  } catch (error) {
    if (error.name === 'JsonWebTokenError') {
      return res.status(401).json({
        success: false,
        error: 'Unauthorized',
        message: 'Invalid token'
      });
    }
    
    if (error.name === 'TokenExpiredError') {
      return res.status(401).json({
        success: false,
        error: 'Unauthorized',
        message: 'Token expired. Please login again.'
      });
    }

    console.error('Auth middleware error:', error);
    return res.status(500).json({
      success: false,
      error: 'Internal server error',
      message: error.message
    });
  }
}

/**
 * JWT Authentication Middleware for web views
 * Verifies the JWT token from cookies
 */
async function authenticateView(req, res, next) {
  try {
    // Get token from cookie
    const token = req.cookies.authToken;
    
    if (!token) {
      return res.redirect('/login');
    }

    // Verify token
    const decoded = jwt.verify(token, process.env.JWT_SECRET);
    
    // Get user from database
    const user = await UserModel.findById(decoded.userId);
    
    if (!user) {
      res.clearCookie('authToken');
      return res.redirect('/login');
    }

    // Attach user to request object
    req.user = {
      userId: user._id.toString(),
      username: user.username,
      email: user.email,
      fullName: user.fullName,
      role: user.role
    };

    next();
  } catch (error) {
    if (error.name === 'JsonWebTokenError' || error.name === 'TokenExpiredError') {
      res.clearCookie('authToken');
      return res.redirect('/login');
    }

    console.error('Auth view middleware error:', error);
    res.status(500).send('Authentication error');
  }
}

/**
 * Optional authentication middleware
 * Attaches user if token is valid, but continues even if no token
 */
async function optionalAuth(req, res, next) {
  try {
    const authHeader = req.headers.authorization;
    
    if (authHeader && authHeader.startsWith('Bearer ')) {
      const token = authHeader.substring(7);
      const decoded = jwt.verify(token, process.env.JWT_SECRET);
      const user = await UserModel.findById(decoded.userId);
      
      if (user) {
        req.user = {
          userId: user._id.toString(),
          username: user.username,
          email: user.email,
          fullName: user.fullName,
          role: user.role
        };
      }
    }
    
    next();
  } catch (error) {
    // Continue without user
    next();
  }
}

module.exports = { authenticate, authenticateView, optionalAuth };
