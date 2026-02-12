const express = require('express');
const router = express.Router();
const personController = require('../controllers/personController');
const { authenticate } = require('../middlewares/auth');

// Search people (Protected)
router.get('/search', authenticate, (req, res) => personController.search(req, res));

// Get person by ID
router.get('/:id', authenticate, (req, res) => personController.getById(req, res));

module.exports = router;
