const NameModel = require('../models/NameModel');
const TitleModel = require('../models/TitleModel');
const config = require('../config/config');

class PersonController {
  /**
   * Search people with filters
   * @route GET /api/people/search
   * @query {string} name - Filter by person name
   * @query {string} profession - Filter by profession (Writer, Director, Actor, etc.)
   * @query {string} movieTitle - Filter by movie title ID they're known for
   * @query {number} page - Page number
   * @query {number} limit - Results per page
   */
  async search(req, res) {
    try {
      const { 
        name,
        profession,
        movieTitle,
        page = config.pagination.defaultPage,
        limit = config.pagination.defaultLimit 
      } = req.query;

      // At least one filter is required
    //   if (!name && !profession && !movieTitle) {
    //     return res.status(400).json({
    //       success: false,
    //       error: 'Bad request',
    //       message: 'At least one filter parameter is required (name, profession, or movieTitle)'
    //     });
    //   }

      // Validate and sanitize pagination
      const pageNum = Math.max(1, parseInt(page) || 1);
      const limitNum = Math.min(
        config.pagination.maxLimit, 
        Math.max(1, parseInt(limit) || config.pagination.defaultLimit)
      );
      const skip = (pageNum - 1) * limitNum;

      const filters = { name, profession, movieTitle };

      // Get results and total count
      const people = await NameModel.search(filters, { skip, limit: limitNum });
      const total = await NameModel.count(filters);

      // Format response with mandatory fields and fetch title details
      const results = await Promise.all(people.map(async (person) => {
        let knownTitles = [];
        
        // Fetch title details for knownForTitles
        if (person.knownForTitles && person.knownForTitles.length > 0) {
          const titles = await TitleModel.findByIds(person.knownForTitles, {}, { limit: 50 });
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

      res.json({
        success: true,
        results: results,
        pagination: {
          page: pageNum,
          limit: limitNum,
          total: total,
          totalPages: Math.ceil(total / limitNum)
        },
        filters: {
          name: name || null,
          profession: profession || null,
          movieTitle: movieTitle || null
        }
      });

    } catch (error) {
      console.error('Search people error:', error);
      res.status(500).json({
        success: false,
        error: 'Internal server error',
        message: error.message
      });
    }
  }
}

module.exports = new PersonController();
