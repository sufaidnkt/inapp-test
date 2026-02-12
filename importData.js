const fs = require('fs');
const readline = require('readline');
const { MongoClient } = require('mongodb');
require('dotenv').config();

// MongoDB connection configuration
const MONGO_URI = process.env.MONGO_URI || 'mongodb://localhost:27017';
const DB_NAME = process.env.DB_NAME || 'inapp-test';

// Batch size for bulk insert operations
const BATCH_SIZE = 1000;

// Parse TSV line into document
function parseLine(line, headers) {
  const values = line.split('\t');
  const doc = {};
  
  headers.forEach((header, index) => {
    const value = values[index];
    doc[header] = (value === '\\N' || value === '') ? null : value;
  });
  
  return doc;
}

function stringToArray(str) {
  if (!str || str === '\\N') {
    return [];
  }
  return str.split(',').map(s => s.trim());
}

// Import TSV file to MongoDB
async function importTSVFile(filePath, collectionName) {
  let client;
  
  try {
    console.log(`\nStarting import: ${filePath}`);
    console.log(`Target collection: ${collectionName}`);
    
    // Connect to MongoDB
    client = new MongoClient(MONGO_URI);
    await client.connect();
    console.log('Connected to MongoDB');
    
    const db = client.db(DB_NAME);
    const collection = db.collection(collectionName);
    
    // Drop existing collection (optional - remove if you want to keep existing data)
    await collection.drop().catch(() => {
      console.log('Collection does not exist yet, creating new one...');
    });
    
    // Read and parse file
    const fileStream = fs.createReadStream(filePath);
    const rl = readline.createInterface({
      input: fileStream,
      crlfDelay: Infinity
    });
    
    let headers = [];
    let batch = [];
    let lineNumber = 0;
    let importedCount = 0;
    
    for await (const line of rl) {
      lineNumber++;
      
      // First line contains headers
      if (lineNumber === 1) {
        headers = line.split('\t');
        console.log(`Headers: ${headers.join(', ')}`);
        continue;
      }
      
      try {
        // Parse line
        const doc = parseLine(line, headers);
        
        // Convert specific fields to arrays for names collection
        if (collectionName === 'names') {
          if (doc.primaryProfession) {
            doc.primaryProfession = stringToArray(doc.primaryProfession);
          }
          if (doc.knownForTitles) {
            doc.knownForTitles = stringToArray(doc.knownForTitles);
          }
        } else if (collectionName === 'titles') {
          if (doc.genres) {
            doc.genres = stringToArray(doc.genres);
          }
        }
        batch.push(doc);
        
        // Insert batch when it reaches BATCH_SIZE
        if (batch.length >= BATCH_SIZE) {
          await collection.insertMany(batch, { ordered: false });
          importedCount += batch.length;
          console.log(`Imported ${importedCount} documents...`);
          batch = [];
        }
      } catch (error) {
        console.error(`Error parsing line ${lineNumber}:`, error.message);
      }
    }
    
    // Insert remaining documents
    if (batch.length > 0) {
      await collection.insertMany(batch, { ordered: false });
      importedCount += batch.length;
    }
    
    console.log(`\nImport completed!`);
    console.log(`Total documents imported: ${importedCount}`);
    
  } catch (error) {
    console.error('Error during import:', error);
    throw error;
  } finally {
    if (client) {
      await client.close();
      console.log('MongoDB connection closed');
    }
  }
}

// Main function
async function main() {


  const args = process.argv.slice(2);
  const collectionArg = args.find(arg => arg.startsWith('--collection='));
  const collection = collectionArg ? collectionArg.split('=')[1] : null;
  
  if (!collection) {
    console.error('Please specify a collection to import (names or titles)');
    process.exit(1);
  }

  console.log('Film Dataset Import Tool');
  console.log('============================');
  console.log(`MongoDB URI: ${MONGO_URI}`);
  console.log(`Database: ${DB_NAME}\n`);
  
  try {
    if (collection === 'names') {
      await importTSVFile(
        './datasets/name.basics.tsv',
        'names'
      );
    }
    
    if (collection === 'titles') {
      await importTSVFile(
        './datasets/title.basics.tsv',
        'titles'
      );
    }
    
    console.log('\n✨ All imports completed successfully!');
  } catch (error) {
    console.error('\n Import failed:', error);
    process.exit(1);
  }
}

// Run the script
main();
