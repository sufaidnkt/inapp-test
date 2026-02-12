const express = require('express');
const cors = require('cors');
const path = require('path');
const cookieParser = require('cookie-parser');
const database = require('./config/database');
const config = require('./config/config');
const routes = require('./routes');
const { errorHandler, notFound } = require('./middlewares/errorHandler');

class App {
  constructor() {
    this.app = express();
    this.port = config.server.port;
    this.configureViewEngine();
    this.initializeMiddlewares();
    this.initializeRoutes();
    this.initializeErrorHandling();
  }

  configureViewEngine() {
    // Set EJS as the view engine
    this.app.set('view engine', 'ejs');
    this.app.set('views', path.join(__dirname, '../views'));
  }

  initializeMiddlewares() {
    this.app.use(cors());
    this.app.use(express.json());
    this.app.use(express.urlencoded({ extended: true }));
    this.app.use(cookieParser());

    // Serve static files from public directory
    this.app.use(express.static('public'));

    // Request logging middleware
    this.app.use((req, res, next) => {
      console.log(`${new Date().toISOString()} - ${req.method} ${req.path}`);
      next();
    });
  }

  initializeRoutes() {
    // View routes (web interface)
    const viewRoutes = require('./routes/viewRoutes');
    this.app.use('/', viewRoutes);

    // Mount API routes
    this.app.use('/api', routes);
  }

  initializeErrorHandling() {
    // 404 handler
    this.app.use(notFound);
    
    // Global error handler
    this.app.use(errorHandler);
  }

  async start() {
    try {
      // Connect to database
      await database.connect();
      // Start server
      this.app.listen(this.port, () => {
        console.log(`Server is running on http://localhost:${this.port}`);
        console.log('');
      });

    } catch (error) {
      console.error('Failed to start server:', error);
      process.exit(1);
    }
  }
}

module.exports = App;
