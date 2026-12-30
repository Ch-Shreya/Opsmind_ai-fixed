// src/embeddingService.js
const { GoogleGenerativeAI } = require('@google/generative-ai');
require('dotenv').config();

// Helper to prevent 429 errors during ingestion
const sleep = (ms) => new Promise(resolve => setTimeout(resolve, ms));

class EmbeddingService {
  constructor() {
    if (!process.env.GOOGLE_API_KEY) {
      console.warn('⚠️  GOOGLE_API_KEY not found in environment variables');
    }
    this.genAI = new GoogleGenerativeAI(process.env.GOOGLE_API_KEY || '');
  }

  /**
   * Generates an embedding for a single string of text
   */
  async generateEmbedding(text) {
    try {
      // text-embedding-004 was shut down in January 2026
      const model = this.genAI.getGenerativeModel({ model: 'gemini-embedding-001' });
      const result = await model.embedContent(text);
      return result.embedding.values;
    } catch (error) {
      console.error('❌ Error generating embedding:', error.message);
      throw error;
    }
  }

  /**
   * ALIAS: This is what server.js calls during the Chat process
   */
  async generateQueryEmbedding(query) {
    return await this.generateEmbedding(query);
  }

  /**
   * Processes multiple chunks with built-in rate limiting for Free Tier
   */
  async generateEmbeddings(textChunks) {
    try {
      console.log(`🔄 Generating embeddings for ${textChunks.length} chunks...`);
      
      const embeddings = [];
      for (let i = 0; i < textChunks.length; i++) {
        const chunk = textChunks[i];
        
        // --- RATE LIMITING: 1.5s delay to satisfy Free Tier constraints ---
        if (i > 0) await sleep(1500);

        try {
          const embedding = await this.generateEmbedding(chunk.text);
          embeddings.push({
            text: chunk.text,
            embedding: embedding,
            chunkIndex: i,
            startIndex: chunk.startIndex,
            endIndex: chunk.endIndex
          });
        } catch (err) {
          // Retry logic for 429 Quota Exceeded
          if (err.status === 429) {
            console.log("⏳ Rate limit hit. Waiting 30s before retry...");
            await sleep(30000);
            const retryEmbedding = await this.generateEmbedding(chunk.text);
            embeddings.push({
              text: chunk.text,
              embedding: retryEmbedding,
              chunkIndex: i,
              startIndex: chunk.startIndex,
              endIndex: chunk.endIndex
            });
          } else {
            throw err;
          }
        }
        
        if ((i + 1) % 5 === 0 || i === textChunks.length - 1) {
          console.log(`   Progress: ${i + 1}/${textChunks.length} chunks processed`);
        }
      }
      
      console.log(`✅ Generated ${embeddings.length} embeddings`);
      return embeddings;
      
    } catch (error) {
      console.error('❌ Error generating embeddings:', error);
      throw error;
    }
  }

  cosineSimilarity(vecA, vecB) {
    if (vecA.length !== vecB.length) {
      throw new Error('Vectors must have the same length');
    }
    
    let dotProduct = 0;
    let normA = 0;
    let normB = 0;
    
    for (let i = 0; i < vecA.length; i++) {
      dotProduct += vecA[i] * vecB[i];
      normA += vecA[i] * vecA[i];
      normB += vecB[i] * vecB[i];
    }
    
    return dotProduct / (Math.sqrt(normA) * Math.sqrt(normB));
  }

  async findSimilarChunks(queryText, allEmbeddings, topK = 5) {
    try {
      const queryEmbedding = await this.generateEmbedding(queryText);
      
      const similarities = allEmbeddings.map(item => ({
        ...item,
        similarity: this.cosineSimilarity(queryEmbedding, item.embedding)
      }));
      
      similarities.sort((a, b) => b.similarity - a.similarity);
      
      return similarities.slice(0, topK);
      
    } catch (error) {
      console.error('❌ Error finding similar chunks:', error);
      throw error;
    }
  }
}

// Exporting an instance of the class
module.exports = new EmbeddingService();