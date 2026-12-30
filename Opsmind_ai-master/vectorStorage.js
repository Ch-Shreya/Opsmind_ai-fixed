// src/vectorStorage.js
const { ObjectId } = require('mongodb');
const { getDB } = require('../config/database');

class VectorStorage {
  async saveDocument(documentData) {
    try {
      const db = await getDB();
      const documentsCollection = db.collection('documents');
      
      const doc = {
        filename: documentData.filename,
        originalName: documentData.originalName,
        filePath: documentData.filePath,
        metadata: documentData.metadata,
        pages: documentData.pages,
        totalCharacters: documentData.totalCharacters,
        uploadedAt: new Date(),
        status: 'processed'
      };
      
      const result = await documentsCollection.insertOne(doc);
      console.log(`✅ Document saved with ID: ${result.insertedId}`);
      
      return result.insertedId;
    } catch (error) {
      console.error('❌ Error saving document:', error);
      throw error;
    }
  }

  async saveEmbeddings(documentId, embeddings) {
    try {
      const db = await getDB();
      const embeddingsCollection = db.collection('embeddings');
      
      const embeddingDocs = embeddings.map(emb => ({
        documentId: new ObjectId(documentId),
        text: emb.text,
        embedding: emb.embedding,
        chunkIndex: emb.chunkIndex,
        startIndex: emb.startIndex,
        endIndex: emb.endIndex,
        createdAt: new Date()
      }));
      
      const result = await embeddingsCollection.insertMany(embeddingDocs);
      console.log(`✅ Saved ${result.insertedCount} embeddings for document ${documentId}`);
      
      return result.insertedIds;
    } catch (error) {
      console.error('❌ Error saving embeddings:', error);
      throw error;
    }
  }

  async getDocumentEmbeddings(documentId) {
    try {
      const db = await getDB();
      const embeddingsCollection = db.collection('embeddings');
      
      const embeddings = await embeddingsCollection
        .find({ documentId: new ObjectId(documentId) })
        .sort({ chunkIndex: 1 })
        .toArray();
      
      return embeddings;
    } catch (error) {
      console.error('❌ Error retrieving embeddings:', error);
      throw error;
    }
  }

  async getAllEmbeddings() {
    try {
      const db = await getDB();
      const embeddingsCollection = db.collection('embeddings');
      
      const embeddings = await embeddingsCollection.find({}).toArray();
      return embeddings;
    } catch (error) {
      console.error('❌ Error retrieving all embeddings:', error);
      throw error;
    }
  }

  async getAllDocuments() {
    try {
      const db = await getDB();
      const documentsCollection = db.collection('documents');
      
      const documents = await documentsCollection
        .find({})
        .sort({ uploadedAt: -1 })
        .toArray();
      
      return documents;
    } catch (error) {
      console.error('❌ Error retrieving documents:', error);
      throw error;
    }
  }

  async getDocument(documentId) {
    try {
      const db = await getDB();
      const documentsCollection = db.collection('documents');
      
      const document = await documentsCollection.findOne({ 
        _id: new ObjectId(documentId) 
      });
      
      return document;
    } catch (error) {
      console.error('❌ Error retrieving document:', error);
      throw error;
    }
  }

  async deleteDocument(documentId) {
    try {
      const db = await getDB();
      const documentsCollection = db.collection('documents');
      const embeddingsCollection = db.collection('embeddings');
      
      // Delete embeddings first
      await embeddingsCollection.deleteMany({ 
        documentId: new ObjectId(documentId) 
      });
      
      // Delete document
      const result = await documentsCollection.deleteOne({ 
        _id: new ObjectId(documentId) 
      });
      
      console.log(`✅ Deleted document ${documentId} and its embeddings`);
      return result.deletedCount > 0;
    } catch (error) {
      console.error('❌ Error deleting document:', error);
      throw error;
    }
  }

  async searchSimilar(queryEmbedding, limit = 5) {
    try {
      const embeddings = await this.getAllEmbeddings();
      
      const similarities = embeddings.map(emb => {
        const similarity = this.cosineSimilarity(queryEmbedding, emb.embedding);
        return {
          ...emb,
          similarity
        };
      });
      
      similarities.sort((a, b) => b.similarity - a.similarity);
      return similarities.slice(0, limit);
    } catch (error) {
      console.error('❌ Error searching similar embeddings:', error);
      throw error;
    }
  }

  cosineSimilarity(vecA, vecB) {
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
}

module.exports = new VectorStorage();
