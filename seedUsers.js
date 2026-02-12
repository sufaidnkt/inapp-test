const { MongoClient } = require('mongodb');
const bcrypt = require('bcryptjs');
require('dotenv').config();

const MONGO_URI = process.env.MONGO_URI || 'mongodb://localhost:27017';
const DB_NAME = process.env.DB_NAME || 'inapp-test';

// Predefined users to seed
const users = [
  {
    username: 'admin',
    password: 'admin123',
  },
  {
    username: 'admin2',
    password: 'password123'
  },
];

async function seedUsers() {
  let client;
  
  try {
    console.log('Connecting to MongoDB...');
    client = new MongoClient(MONGO_URI);
    await client.connect();
    console.log('✓ Connected to MongoDB');
    
    const db = client.db(DB_NAME);
    const usersCollection = db.collection('users');
    
    // Drop existing users collection
    try {
      await usersCollection.drop();
      console.log('Dropped existing users collection');
    } catch (error) {
      console.log('Users collection does not exist, creating new one...');
    }
    
    // Hash passwords and prepare users
    console.log('\nHashing passwords...');
    const hashedUsers = await Promise.all(users.map(async (user) => {
      const hashedPassword = await bcrypt.hash(user.password, 10);
      console.log(`Hashed password for ${user.username}`);
      
      return {
        username: user.username,
        password: hashedPassword,
        createdAt: new Date(),
        updatedAt: new Date()
      };
    }));
    
    // Insert users
    console.log('\nInserting users...');
    const result = await usersCollection.insertMany(hashedUsers);
    console.log(`Inserted ${result.insertedCount} users`);
  
    // Display seeded users
    console.log('\n' + '='.repeat(60));
    console.log('SEEDED USERS - LOGIN CREDENTIALS');
    console.log('='.repeat(60));
    users.forEach(user => {
      console.log(`   Username: ${user.username}`);
      console.log(`   Password: ${user.password}`);
    });
    console.log('\n' + '='.repeat(60));
    console.log('\n✨ User seeding completed successfully!');
    
  } catch (error) {
    console.error('\nError seeding users:', error);
    process.exit(1);
  } finally {
    if (client) {
      await client.close();
      console.log('\nMongoDB connection closed');
    }
  }
}

seedUsers();
