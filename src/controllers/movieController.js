const TitleModel = require('../models/TitleModel');
const NameModel = require('../models/NameModel');
const config = require('../config/config');

class MovieController {
  /**
   * Search movies with filters
   * @route GET /api/movies/search
   * @query {string} title - Filter by movie title
   * @query {number} year - Filter by movie release year
   * @query {string} genre - Filter by movie genre
   * @query {string} person - Filter by person name associated with the movie
   * @query {string} type - Filter by title type (movie, short, tvSeries, etc.)
   * @query {number} page - Page number
   * @query {number} limit - Results per page
   */
  async search(req, res) {
    try {
      const {
        title,
        year, 
        genre, 
        person, 
        type,
        page = config.pagination.defaultPage,
        limit = config.pagination.defaultLimit
      } = req.query;
      // Validate and sanitize pagination
      const pageNum = Math.max(1, parseInt(page) || 1);
      const limitNum = Math.min(
        config.pagination.maxLimit, 
        Math.max(1, parseInt(limit) || config.pagination.defaultLimit)
      );
      const skip = (pageNum - 1) * limitNum;

      const filters = {title, year, genre, type };
      let results;
      let total;

      // If person filter is provided, first get their known titles
      if (person) {
        const titleIds = await NameModel.getTitleIdsForPerson(person, { limit: 50 });
        
        if (!titleIds || titleIds.length === 0) {
          return res.json({
            success: true,
            results: [],
            pagination: {
              page: pageNum,
              limit: limitNum,
              total: 0,
              totalPages: 0
            },
            filters: this._sanitizeFilters(req.query),
            message: 'No titles found for the specified person'
          });
        }
        
        filters.titleIds = titleIds;
      }
      
      results = await TitleModel.search(filters, { skip, limit: limitNum });
      total = await TitleModel.count(filters);
    

      // Fetch people associated with each title
      const resultsWithPeople = await Promise.all(
        results.map(async (title) => {
          const people = await NameModel.findByTitleId(title.tconst);
          return this._formatTitleResponse(title, people);
        })
      );

      res.json({
        success: true,
        results: resultsWithPeople,
        pagination: {
          page: pageNum,
          limit: limitNum,
          total: total,
          totalPages: Math.ceil(total / limitNum)
        },
        filters: this._sanitizeFilters(req.query)
      });

    } catch (error) {
      console.error('Search error:', error);
      res.status(500).json({
        success: false,
        error: 'Internal server error',
        message: error.message
      });
    }
  }

  /**
   * Format title response
   * @private
   */
  _formatTitleResponse(title, people = []) {
    return {
      title: title.primaryTitle,
      originalTitle: title.originalTitle,
      yearReleased: title.startYear,
      type: title.titleType,
      genre: title.genres || [],
      peopleAssociated: people
    };
  }

  /**
   * Sanitize filters for response
   * @private
   */
  _sanitizeFilters(query) {
    return {
      title: query.title || null,
      year: query.year || null,
      genre: query.genre || null,
      person: query.person || null,
      type: query.type || null
    };
  }
}

module.exports = new MovieController();
