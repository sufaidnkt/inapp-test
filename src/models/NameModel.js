const database = require('../config/database');

class NameModel {
  constructor() {
    this.collectionName = 'names';
  }

  getCollection() {
    return database.getCollection(this.collectionName);
  }

  /**
   * Search people by name
   * @param {string} name - Person name to search
   * @param {Object} options - Options
   * @returns {Promise<Array>}
   */
  async searchByName(name, options = {}) {
    const { limit = 10 } = options;
    const collection = this.getCollection();

    return await collection
      .find({ 
        primaryName: { $regex: name, $options: 'i' } 
      })
      .project({ 
        nconst: 1, 
        primaryName: 1, 
        birthYear: 1,
        knownForTitles: 1,
        primaryProfession: 1,
        _id: 0 
      })
      .limit(limit)
      .toArray();
  }

  /**
   * Advanced search for people with multiple filters
   * @param {Object} filters - Search filters
   * @param {Object} options - Pagination options
   * @returns {Promise<Array>}
   */
  async search(filters = {}, options = {}) {
    const { skip = 0, limit = 10 } = options;
    const collection = this.getCollection();

    const query = this._buildQuery(filters);

    return await collection
      .find(query)
      .project({ 
        nconst: 1, 
        primaryName: 1, 
        birthYear: 1,
        knownForTitles: 1,
        primaryProfession: 1,
        _id: 0 
      })
      .skip(skip)
      .limit(limit)
      .toArray();
  }

  /**
   * Count people matching filters
   * @param {Object} filters - Search filters
   * @returns {Promise<number>}
   */
  async count(filters = {}) {
    const collection = this.getCollection();
    const query = this._buildQuery(filters);
    return await collection.countDocuments(query);
  }

  /**
   * Build MongoDB query from filters
   * @private
   */
  _buildQuery(filters) {
    const query = {};

    // Filter by name
    if (filters.name) {
      query.primaryName = { $regex: filters.name, $options: 'i' };
    }

    // Filter by profession (search within array)
    if (filters.profession) {
      query.primaryProfession = { $regex: filters.profession, $options: 'i' };
    }

    // Filter by movie title (search within knownForTitles array)
    if (filters.movieTitle) {
      query.knownForTitles = filters.movieTitle;
    }

    return query;
  }

  /**
   * Get people associated with a title
   * @param {string} tconst - Title ID
   * @param {Object} options - Options
   * @returns {Promise<Array>}
   */
  async findByTitleId(tconst, options = {}) {
    const { limit = 20 } = options;
    const collection = this.getCollection();

    const people = await collection
      .find({ knownForTitles: tconst })
      .project({ 
        nconst: 1, 
        primaryName: 1, 
        _id: 0 
      })
      .limit(limit)
      .toArray();

    return people.map(person => ({
      nconst: person.nconst,
      name: person.primaryName,
      profession: person.primaryProfession
    }));
  }

  /**
   * Get title IDs from people matching criteria
   * @param {string} personName - Person name to search
   * @param {Object} options - Options
   * @returns {Promise<Array<string>>}
   */
  async getTitleIdsForPerson(personName, options = {}) {
    const { limit = 10 } = options;
    const people = await this.searchByName(personName, { limit });

    const titleIds = [];
    people.forEach(person => {
      if (person.knownForTitles && Array.isArray(person.knownForTitles)) {
        titleIds.push(...person.knownForTitles);
      }
    });

    return [...new Set(titleIds)]; // Remove duplicates
  }
    
}

module.exports = new NameModel();
