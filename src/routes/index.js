const express = require('express');
const router = express.Router();
const movieRoutes = require('./movieRoutes');
const personRoutes = require('./personRoutes');
const authRoutes = require('./authRoutes');

// API Documentation
router.get('/', (req, res) => {
  res.json({
    message: 'Inapp Machine Test Movie and People Search API',
    version: '2.0.0',
    architecture: 'MVC with JWT Authentication',
    
    webInterface: {
      login: 'http://localhost:3000/login',
      movieSearch: 'http://localhost:3000/movies/search',
      peopleSearch: 'http://localhost:3000/people/search'
    },

    authentication: {
      login: 'POST /api/auth/login',
    },

    endpoints: {
      health: '/api/health',
      movieSearch: {
        byTitle: '/api/movies/search?title=Inception',
        byYear: '/api/movies/search?year=2010',
        byGenre: '/api/movies/search?genre=Action',
        byPerson: '/api/movies/search?person=Leonardo DiCaprio',
        combined: '/api/movies/search?title=Inception&year=2010&genre=Action&person=Leonardo DiCaprio',
        pagination: '/api/movies/search?title=Inception&page=2&limit=20'
      },
      personSearch: {
        byName: '/api/people/search?name=Tom Hanks',
        byProfession: '/api/people/search?profession=director',
        byMovieTitle: '/api/people/search?movieTitle=Forrest Gump',
        combined: '/api/people/search?name=Christian&profession=actor',
        pagination: '/api/people/search?name=John&page=2&limit=10'
      }
    },

    notes: {
      authentication: 'All search endpoints require JWT token in Authorization header: Bearer <token>',
      pagination: 'Default pagination: page=1, limit=10. Maximum limit: 100',
      demoCredentials: {
        username: 'admin',
        password: 'admin123'
      }
    }
  });
});

// Health check
router.get('/health', (req, res) => {
  res.json({ 
    status: 'ok', 
    message: 'Inapp Machine Test Movie and People Search API is running',
    timestamp: new Date().toISOString()
  });
});

// Mount routes
router.use('/auth', authRoutes);
router.use('/movies', movieRoutes);
router.use('/people', personRoutes);

module.exports = router;
