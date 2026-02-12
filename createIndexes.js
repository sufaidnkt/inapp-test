const { MongoClient } = require('mongodb');
require('dotenv').config();

const MONGO_URI = process.env.MONGO_URI || 'mongodb://localhost:27017';
const DB_NAME = process.env.DB_NAME || 'inapp-test';

async function createIndexes() {
  let client;
  
  try {
    console.log('Connecting to MongoDB...');
    client = new MongoClient(MONGO_URI);
    await client.connect();
    
    const db = client.db(DB_NAME);
    
    // Create indexes for titles collection
    console.log('\nCreating indexes for titles collection...');
    const titlesCollection = db.collection('titles');
        
    // Create indexes for names collection
    console.log('\nCreating indexes for names collection...');
    const namesCollection = db.collection('names');
    
    await namesCollection.createIndex({ primaryName: 1 });
    console.log('Index created on primaryName');
    
    await namesCollection.createIndex({ primaryProfession: 1 });
    console.log('Index created on primaryProfession (array field)');
    
    console.log('\n✨ All indexes created successfully!');
    
    // Display index information
    console.log('\nTitles Collection Indexes:');
    const titleIndexes = await titlesCollection.indexes();
    titleIndexes.forEach(idx => {
      console.log(`  - ${idx.name}: ${JSON.stringify(idx.key)}`);
    });
    
    console.log('\nNames Collection Indexes:');
    const nameIndexes = await namesCollection.indexes();
    nameIndexes.forEach(idx => {
      console.log(`  - ${idx.name}: ${JSON.stringify(idx.key)}`);
    });
    
  } catch (error) {
    console.error('Error creating indexes:', error);
    process.exit(1);
  } finally {
    if (client) {
      await client.close();
      console.log('\nMongoDB connection closed');
    }
  }
}

createIndexes();
