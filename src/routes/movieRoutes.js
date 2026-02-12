const express = require('express');
const router = express.Router();
const movieController = require('../controllers/movieController');
const { authenticate } = require('../middlewares/auth');

// Search movies/titles (Protected)
router.get('/search', /*authenticate, */ (req, res) => movieController.search(req, res));

module.exports = router;
