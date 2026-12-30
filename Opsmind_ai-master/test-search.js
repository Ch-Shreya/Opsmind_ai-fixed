// test-search.js
const { getDB, connectDB } = require('./config/database');
const embeddingService = require('./src/embeddingService');

async function verifyVectorSearch() {
  try {
    await connectDB();
    const db = await getDB();
    const collection = db.collection('embeddings');

    const testQuery = "What is the refund policy?"; // Change this to a topic in your PDF
    console.log(`🔍 Testing search for: "${testQuery}"`);

    // 1. Generate embedding for the test query
    const queryVector = await embeddingService.generateEmbedding(testQuery);

    // 2. Perform Atlas Vector Search
    const results = await collection.aggregate([
      {
        "$vectorSearch": {
          "index": "default", // The name you gave the index in Atlas
          "path": "embedding",
          "queryVector": queryVector,
          "numCandidates": 10,
          "limit": 3
        }
      },
      {
        "$project": {
          "text": 1,
          "score": { "$meta": "vectorSearchScore" }
        }
      }
    ]).toArray();

    console.log('\n✅ Verification Results:');
    if (results.length === 0) {
      console.log('❌ No results found. Check if your index name is "default" and your data is uploaded.');
    } else {
      results.forEach((res, i) => {
        console.log(`${i + 1}. Score: ${res.score.toFixed(4)} | Text: ${res.text.substring(0, 100)}...`);
      });
    }
    process.exit(0);
  } catch (error) {
    console.error('❌ Verification failed:', error);
    process.exit(1);
  }
}

verifyVectorSearch();