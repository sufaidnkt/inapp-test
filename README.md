# Movie Search Application

A full-stack Node.js application for searching movie data with MongoDB, featuring JWT authentication and a Bootstrap 5 web interface.

## Features

-  Search movies by title, year, genre, type, or person
-  Search people by name, profession, or movie
-  JWT authentication with bcrypt password hashing
-  MVC architecture
-  REST API with protected endpoints

## Tech Stack

- **Backend:** Node.js, Express.js
- **Database:** MongoDB
- **Authentication:** JWT
- **Template Engine:** EJS
- **Frontend:** Bootstrap 5
- **Architecture:** MVC Pattern

## Quick Start

### 1. Install Dependencies
```bash
npm install
```

### 2. Setup Environment
Create `.env` file:
```env
MONGO_URI=mongodb://localhost:27017
DB_NAME=inapp-test
PORT=3000
JWT_SECRET=your-secret-key-here
JWT_EXPIRES_IN=24h
```

### 3. Download Datasets
Download and extract the following files:
- **Person Names:** https://datasets.imdbws.com/name.basics.tsv.gz
- **Movie Titles:** https://datasets.imdbws.com/title.basics.tsv.gz

Extract the `.gz` files and place the `.tsv` files in the `datasets/` folder:
```
datasets/
├── name.basics.tsv
└── title.basics.tsv
```

### 4. Import Data & Setup
```bash
npm run import:names      # Import people data
npm run import:titles     # Import movie data
npm run create-indexes    # Create database indexes
npm run seed:users        # Create demo users
```

### 5. Start Server
```bash
npm start
```

Visit **http://localhost:3000**

## Demo Credentials

- Username: `admin` | Password: `admin123`
- Username: `user1` | Password: `password123`

## Routes

### Web Interface
- `/` - Home (redirects to login or movies)
- `/login` - Login page
- `/logout` - Logout
- `/movies/search` - Movie search (protected)
- `/people/search` - People search (protected)

### API Endpoints
All API routes require JWT token (except login).

**Authentication**
- `POST /api/auth/login` - Get JWT token

**Movies**
- `GET /api/movies/search?title=Inception&year=2010&genre=Action&person=DiCaprio`

**People**
- `GET /api/people/search?name=Tom&profession=actor&movieTitle=tt0468569`

**Utility**
- `GET /api` - API documentation
- `GET /api/health` - Health check


## Available Scripts

```bash
npm start              # Start server
npm run dev            # Start with auto-reload
npm run import:names   # Import people data
npm run import:titles  # Import movie data
npm run create-indexes # Create DB indexes
npm run seed:users     # Seed demo users
```

## Project Structure

```
src/
├── config/         # Configuration
├── models/         # Database operations
├── controllers/    # Business logic
├── routes/         # API & view routes
├── middlewares/    # Auth & error handling
└── app.js
views/              # EJS templates
datasets/           # TSV data files
```
