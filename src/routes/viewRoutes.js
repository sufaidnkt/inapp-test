const express = require('express');
const router = express.Router();
const viewController = require('../controllers/viewController');
const { authenticateView } = require('../middlewares/auth');

// Login routes
router.get('/login', viewController.showLogin);
router.post('/login', viewController.handleLogin);

// Logout route
router.get('/logout', viewController.logout);

// Movie search view (protected)
router.get('/movies/search', authenticateView, viewController.showMovieSearch);

// People search view (protected)
router.get('/people/search', authenticateView, viewController.showPeopleSearch);

// Root redirect to login or movies
router.get('/', (req, res) => {
  if (req.cookies.authToken) {
    res.redirect('/movies/search');
  } else {
    res.redirect('/login');
  }
});

module.exports = router;
