const { GoogleGenerativeAI } = require('@google/generative-ai');
require('dotenv').config();

// Helper function to create a delay
const sleep = (ms) => new Promise(resolve => setTimeout(resolve, ms));

class EmbeddingService {
  constructor() {
    if (!process.env.GOOGLE_API_KEY) {
      console.warn('⚠️  GOOGLE_API_KEY not found in environment variables');
    }
    this.genAI = new GoogleGenerativeAI(process.env.GOOGLE_API_KEY || '');
  }

  async generateEmbedding(text) {
    try {
      const model = this.genAI.getGenerativeModel({ model: 'embedding-001' });
      const result = await model.embedContent(text);
      return result.embedding.values;
    } catch (error) {
      // If we hit the rate limit (429), the server will log it
      console.error('❌ Error generating embedding:', error.message);
      throw error;
    }
  }

  async generateEmbeddings(textChunks) {
    try {
      console.log(`🔄 Generating embeddings for ${textChunks.length} chunks...`);
      
      const embeddings = [];
      for (let i = 0; i < textChunks.length; i++) {
        const chunk = textChunks[i];
        
        // --- ADDED: 1.5 second delay between each chunk to avoid 429 errors ---
        if (i > 0) {
          await sleep(1500); 
        }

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
          // If a single chunk fails, wait longer and try one more time
          if (err.status === 429) {
            console.log("⏳ Rate limit hit. Waiting 30 seconds before retry...");
            await sleep(30000); 
            const embedding = await this.generateEmbedding(chunk.text);
            embeddings.push({ text: chunk.text, embedding: embedding, chunkIndex: i });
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
    if (vecA.length !== vecB.length) throw new Error('Vectors must have same length');
    let dotProduct = 0, normA = 0, normB = 0;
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

module.exports = new EmbeddingService();