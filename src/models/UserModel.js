const database = require('../config/database');
const bcrypt = require('bcryptjs');

class UserModel {
  constructor() {
    this.collectionName = 'users';
  }

  getCollection() {
    return database.getCollection(this.collectionName);
  }
  /**
   * Find user by username
   * @param {string} username - Username
   * @returns {Promise<Object|null>}
   */
  async findByUsername(username) {
    const collection = this.getCollection();
    return await collection.findOne({ username });
  }

  /**
   * Find user by ID
   * @param {string} id - User ID
   * @return {Promise<Object|null>}
   */
  async findById(id) {
    const collection = this.getCollection();
    const { ObjectId } = require('mongodb');
    return await collection.findOne({ _id: new ObjectId(id) });
  }

  async verifyPassword(plainPassword, hashedPassword) {
    return await bcrypt.compare(plainPassword, hashedPassword);
  }
}

module.exports = new UserModel();
