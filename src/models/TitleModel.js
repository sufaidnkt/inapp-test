const database = require('../config/database');

class TitleModel {
  constructor() {
    this.collectionName = 'titles';
  }

  getCollection() {
    return database.getCollection(this.collectionName);
  }

  /**
   * Search titles with filters
   * @param {Object} filters - Search filters
   * @param {Object} options - Pagination options
   * @returns {Promise<Array>}
   */
  async search(filters = {}, options = {}) {
    const { skip = 0, limit = 10 } = options;
    const collection = this.getCollection();

    const query = this._buildQuery(filters);
    
    const results = await collection
      .find(query)
      .skip(skip)
      .limit(limit)
      .toArray();

    return results;
  }

  /**
   * Count documents matching filters
   * @param {Object} filters - Search filters
   * @returns {Promise<number>}
   */
  async count(filters = {}) {
    const collection = this.getCollection();
    const query = this._buildQuery(filters);
    return await collection.countDocuments(query);
  }

  /**
   * Find titles by IDs
   * @param {Array<string>} tconstArray - Array of title IDs
   * @param {Object} filters - Additional filters
   * @param {Object} options - Pagination options
   * @returns {Promise<Array>}
   */
  async findByIds(tconstArray, filters = {}, options = {}) {
    const { skip = 0, limit = 10 } = options;
    const collection = this.getCollection();

    const query = {
      tconst: { $in: tconstArray },
      ...this._buildQuery(filters)
    };

    return await collection
      .find(query)
      .skip(skip)
      .limit(limit)
      .toArray();
  }
  /**
   * Find title by exact or partial title name
   * @param {string} title - Title name to search
   * @returns {Promise<Object|null>}
   */
  async findByTitle(title) {
    const collection = this.getCollection();
    // only select tconst
    let result = await collection.findOne({ primaryTitle: { $regex: title, $options: 'i' } }, { projection: { tconst: 1, _id: 0 } });
    return result || null;
  }

  /**
   * Build MongoDB query from filters
   * @private
   */
  _buildQuery(filters) {
    const query = {};

   
    if (filters.year) {
      query.startYear = filters.year;
    }

    if (filters.genre) {
      // Search within array
      query.genres = { $regex: filters.genre, $options: 'i' };
    }

    if (filters.type) {
      query.titleType = { $regex: filters.type, $options: 'i' };
    }
    
    if (filters.title) {
      query.primaryTitle = { $regex: filters.title, $options: 'i' };
    }

    if (filters.titleIds) {
      query.tconst = { $in: filters.titleIds };
    }


    return query;
  }
}

module.exports = new TitleModel();
