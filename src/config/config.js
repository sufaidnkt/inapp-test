require('dotenv').config();

module.exports = {
  mongodb: {
    uri: process.env.MONGO_URI || 'mongodb://localhost:27017',
    dbName: process.env.DB_NAME || 'inapp-test',
    options: {
      useNewUrlParser: true,
      useUnifiedTopology: true,
    }
  },
  server: {
    port: process.env.PORT || 3000,
    env: process.env.NODE_ENV || 'development'
  },
  pagination: {
    defaultLimit: 10,
    maxLimit: 100,
    defaultPage: 1
  }
};
