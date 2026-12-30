// config/database.js
const { MongoClient } = require('mongodb');
require('dotenv').config();

let db = null;
let client = null;

async function connectDB() {
  try {
    if (db) {
      console.log('✅ Using existing database connection');
      return db;
    }

    const uri = process.env.MONGODB_URI || 'mongodb://localhost:27017/opsmind';
    client = new MongoClient(uri);
    
    await client.connect();
    db = client.db('opsmind');
    
    console.log('✅ Successfully connected to MongoDB');
    
    await db.collection('documents').createIndex({ filename: 1 });
    await db.collection('embeddings').createIndex({ documentId: 1 });
    await ensureVectorIndex();
    await ensureCollections();
    
    return db;
  } catch (error) {
    console.error('❌ MongoDB connection error:', error);
    throw error;
  }
}

// Creates any missing collections
async function ensureCollections() {
  const wanted = ['chats', 'chunks', 'documents', 'embeddings', 'query_logs', 'sessions', 'users'];
  const existing = (await db.listCollections().toArray()).map(c => c.name);
  for (const name of wanted) {
    if (!existing.includes(name)) await db.createCollection(name);
  }
}

// Creates the Atlas Vector Search index used by /api/chat (first run only)
async function ensureVectorIndex() {
  try {
    const exists = await db.listCollections({ name: 'embeddings' }).hasNext();
    if (!exists) await db.createCollection('embeddings');
    const collection = db.collection('embeddings');

    // Older versions made a 2dsphere index, which rejects embedding arrays
    const indexes = await collection.indexes();
    if (indexes.some(i => i.name === 'embedding_2dsphere')) {
      await collection.dropIndex('embedding_2dsphere');
    }

    const found = await collection.listSearchIndexes('vector_index').toArray();
    if (found.length === 0) {
      await collection.createSearchIndex({
        name: 'vector_index',
        type: 'vectorSearch',
        definition: {
          fields: [{ type: 'vector', path: 'embedding', numDimensions: 3072, similarity: 'cosine' }]
        }
      });
      console.log('✅ Created vector_index (takes about a minute to become ready)');
    }
  } catch (error) {
    console.warn('⚠️  Could not set up vector_index:', error.message);
  }
}

async function getDB() {
  if (!db) {
    await connectDB();
  }
  return db;
}

// Added getCollection function to support server.js requirements
async function getCollection(collectionName) {
  if (!db) await connectDB();
  return db.collection(collectionName);
}

async function closeDB() {
  if (client) {
    await client.close();
    db = null;
    client = null;
    console.log('✅ Database connection closed');
  }
}

process.on('SIGINT', async () => {
  await closeDB();
  process.exit(0);
});

module.exports = { connectDB, getDB, getCollection, closeDB };