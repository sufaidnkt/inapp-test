const jwt = require('jsonwebtoken');
const UserModel = require('../models/UserModel');

class AuthController {
  /**
   * User login
   * @route POST /api/auth/login
   */
  async login(req, res) {
    try {
      const { username, password } = req.body;

      // Validate input
      if (!username || !password) {
        return res.status(400).json({
          success: false,
          error: 'Bad request',
          message: 'Username and password are required'
        });
      }

      // Find user
      const user = await UserModel.findByUsernameOrEmail(username);
      
      if (!user) {
        return res.status(401).json({
          success: false,
          error: 'Unauthorized',
          message: 'Invalid username or password'
        });
      }

      // Verify password
      const isValidPassword = await UserModel.verifyPassword(password, user.password);
      
      if (!isValidPassword) {
        return res.status(401).json({
          success: false,
          error: 'Unauthorized',
          message: 'Invalid username or password'
        });
      }

      // Generate JWT token
      const token = jwt.sign(
        { 
          userId: user._id.toString(),
          username: user.username,
          role: user.role
        },
        process.env.JWT_SECRET,
        { expiresIn: process.env.JWT_EXPIRES_IN || '24h' }
      );

      res.json({
        success: true,
        message: 'Login successful',
        data: {
          token,
          user: {
            id: user._id.toString(),
            username: user.username,
            email: user.email,
            fullName: user.fullName,
            role: user.role
          }
        }
      });

    } catch (error) {
      console.error('Login error:', error);
      res.status(500).json({
        success: false,
        error: 'Internal server error',
        message: error.message
      });
    }
  }

}

module.exports = new AuthController();
