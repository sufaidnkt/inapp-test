const jwt = require('jsonwebtoken');
const UserModel = require('../models/UserModel');
const TitleModel = require('../models/TitleModel');
const NameModel = require('../models/NameModel');
const config = require('../config/config');

class ViewController {
  /**
   * Show login page
   * @route GET /login
   */
  showLogin(req, res) {
    res.render('login', { error: null });
  }

  /**
   * Handle login form submission
   * @route POST /login
   */
  async handleLogin(req, res) {
    try {
      const { username, password } = req.body;

      if (!username || !password) {
        return res.render('login', { error: 'Username and password are required' });
      }

      const user = await UserModel.findByUsername(username);
      
      if (!user) {
        return res.render('login', { error: 'Invalid username or password' });
      }

      const isValidPassword = await UserModel.verifyPassword(password, user.password);
      
      if (!isValidPassword) {
        return res.render('login', { error: 'Invalid username or password' });
      }

      // Generate JWT token and set as cookie
      const token = jwt.sign(
        { 
          userId: user._id.toString(),
          username: user.username,
          role: user.role
        },
        process.env.JWT_SECRET,
        { expiresIn: process.env.JWT_EXPIRES_IN || '24h' }
      );

      // Set token in cookie
      res.cookie('authToken', token, {
        httpOnly: true,
        maxAge: 24 * 60 * 60 * 1000 // 24 hours
      });

      // Redirect to movies search
      res.redirect('/movies/search');

    } catch (error) {
      console.error('Login error:', error);
      res.render('login', { error: 'An error occurred. Please try again.' });
    }
  }

  /**
   * Handle logout
   * @route GET /logout
   */
  logout(req, res) {
    res.clearCookie('authToken');
    res.redirect('/login');
  }

  /**
   * Show movie search page
   * @route GET /movies/search
   */
  async showMovieSearch(req, res) {
    try {
      const {
        title,
        year, 
        genre, 
        person,
        page = 1,
        limit = 12 // 4 cards per row x 3 rows
      } = req.query;

      const pageNum = Math.max(1, parseInt(page) || 1);
      const limitNum = Math.min(100, Math.max(1, parseInt(limit) || 12));
      const skip = (pageNum - 1) * limitNum;

      let results = [];
      let total = 0;

      // Only search if at least one filter is provided
      if (title || year || genre || person) {
        const filters = { title, year, genre, type: null };

        if (person) {
          const titleIds = await NameModel.getTitleIdsForPerson(person, { limit: 50 });
          if (titleIds && titleIds.length > 0) {
            filters.titleIds = titleIds;
          } else {
            filters.titleIds = ['no-results']; // Force no results
          }
        }

        results = await TitleModel.search(filters, { skip, limit: limitNum });
        total = await TitleModel.count(filters);

        // Fetch people for each title
        results = await Promise.all(
          results.map(async (title) => {
            const people = await NameModel.findByTitleId(title.tconst);
            return {
              title: title.primaryTitle,
              originalTitle: title.originalTitle,
              yearReleased: title.startYear,
              type: title.titleType,
              genre: title.genres || [],
              runtime: title.runtimeMinutes,
              isAdult: title.isAdult,
              peopleAssociated: people
            };
          })
        );
      }

      res.render('searchMovies', {
        user: req.user,
        results,
        filters: { title, year, genre, person },
        pagination: {
          page: pageNum,
          limit: limitNum,
          total,
          totalPages: Math.ceil(total / limitNum)
        }
      });

    } catch (error) {
      console.error('Movie search view error:', error);
      res.status(500).send('An error occurred');
    }
  }

  /**
   * Show people search page
   * @route GET /people/search
   */
  async showPeopleSearch(req, res) {
    try {
      const { 
        name,
        profession,
        movieTitle,
        page = 1,
        limit = 12 // 4 cards per row x 3 rows
      } = req.query;

      const pageNum = Math.max(1, parseInt(page) || 1);
      const limitNum = Math.min(100, Math.max(1, parseInt(limit) || 12));
      const skip = (pageNum - 1) * limitNum;

      let results = [];
      let total = 0;

      // Only search if at least one filter is provided
      if (name || profession || movieTitle) {
        const filters = { name, profession, movieTitle };
        // find id of movie title if movieTitle filter is provided
        if (movieTitle) {
          const title = await TitleModel.findByTitle(movieTitle);
          console.log('Title search result for movieTitle filter:', title);
          filters.movieTitle = title ? title.tconst : 'no-results'; // Force no results if title not found
        }
        const people = await NameModel.search(filters, { skip, limit: limitNum });
        total = await NameModel.count(filters);
        console.log('People search filters:', filters);
        console.log('People search results count:', people.length);
        // Format response and fetch title details
        results = await Promise.all(people.map(async (person) => {
          let knownTitles = [];
          
          if (person.knownForTitles && person.knownForTitles.length > 0) {
            const titles = await TitleModel.findByIds(person.knownForTitles, {}, { limit: 10 });
            knownTitles = titles.map(title => ({
              id: title.tconst,
              title: title.primaryTitle,
            }));
          }
          
          return {
            id: person.nconst,
            name: person.primaryName,
            birthYear: person.birthYear,
            profession: person.primaryProfession || [],
            knownForTitles: knownTitles
          };
        }));
      }

      res.render('searchPeople', {
        user: req.user,
        results,
        filters: { name, profession, movieTitle },
        pagination: {
          page: pageNum,
          limit: limitNum,
          total,
          totalPages: Math.ceil(total / limitNum)
        }
      });

    } catch (error) {
      console.error('People search view error:', error);
      res.status(500).send('An error occurred');
    }
  }
}

module.exports = new ViewController();
