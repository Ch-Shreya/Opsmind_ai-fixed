// src/server.js
const express = require('express');
const cors = require('cors');
const path = require('path');
require('dotenv').config();

const { connectDB, getCollection } = require('../config/database'); 
const upload = require('./uploadService');
const pdfProcessor = require('./pdfProcessor');
const embeddingService = require('./embeddingService');
const vectorStorage = require('./vectorStorage');
const { GoogleGenerativeAI } = require('@google/generative-ai');

const app = express();
const PORT = process.env.PORT || 3000;

// Initialize Google AI
const genAI = new GoogleGenerativeAI(process.env.GOOGLE_API_KEY || '');

app.use(cors());
app.use(express.json());
app.use(express.urlencoded({ extended: true }));
app.use(express.static(path.join(__dirname, '../public')));

// Chat endpoint with Persistence (History) & SSE Streaming
app.post('/api/chat', async (req, res) => {
  try {
    const { question, chatId = "default_session" } = req.body;
    if (!question) return res.status(400).json({ error: 'Question is required' });

    console.log(`🔍 User Query: ${question} (Session: ${chatId})`);
    
    // 1. Fetch Chat History from MongoDB for Contextual Memory
    const chatCollection = await getCollection('chats');
    const historyData = await chatCollection.find({ chatId }).sort({ timestamp: 1 }).limit(10).toArray();

    // Format history for Gemini SDK
    const history = historyData.map(msg => ({
      role: msg.role === 'user' ? 'user' : 'model',
      parts: [{ text: msg.content }]
    }));

    // 2. Vector Search for Document Context
    const queryVector = await embeddingService.generateQueryEmbedding(question);
    const embeddingCollection = await getCollection('embeddings'); 
    
    const relevantChunks = await embeddingCollection.aggregate([
      {
        "$vectorSearch": {
          "index": "vector_index", 
          "path": "embedding",
          "queryVector": queryVector,
          "numCandidates": 100,
          "limit": 3
        }
      },
      { "$project": { "text": 1, "score": { "$meta": "vectorSearchScore" } } }
    ]).toArray();

    // Set headers for Server-Sent Events (SSE)
    res.setHeader('Content-Type', 'text/event-stream');
    res.setHeader('Cache-Control', 'no-cache');
    res.setHeader('Connection', 'keep-alive');

    if (relevantChunks.length === 0 && history.length === 0) {
      res.write(`data: ${JSON.stringify({ type: 'text', content: "I'm sorry, I couldn't find any relevant information in the documents." })}\n\n`);
      res.end();
      return;
    }

    // 3. Initialize Model with History Support
    const model = genAI.getGenerativeModel({ 
      model: "gemini-3-flash-preview",
      systemInstruction: "You are a professional Corporate Assistant. Answer strictly using provided context. If the answer isn't there, state you don't know based on documents. Maintain a professional tone."
    });

    const context = relevantChunks.map((c, i) => `[Source ${i+1}]: ${c.text}`).join('\n\n');
    const chatSession = model.startChat({ history });
    
    const prompt = `Context from Documents:\n${context}\n\nUser Question: ${question}`;

    // 4. Generate Stream
    const result = await chatSession.sendMessageStream(prompt);

    let fullAIResponse = "";
    for await (const chunk of result.stream) {
      const chunkText = chunk.text();
      if (chunkText) {
        fullAIResponse += chunkText;
        res.write(`data: ${JSON.stringify({ type: 'text', content: chunkText })}\n\n`);
      }
    }

    // 5. Save the interaction to MongoDB for future memory
    await chatCollection.insertMany([
      { chatId, role: 'user', content: question, timestamp: new Date() },
      { chatId, role: 'model', content: fullAIResponse, timestamp: new Date() }
    ]);

    // 6. Send Citations
    const sources = relevantChunks.map((chunk, idx) => ({
      id: idx + 1,
      snippet: chunk.text.substring(0, 150) + '...',
      similarity: (chunk.score * 100).toFixed(1) + '%'
    }));
    
    res.write(`data: ${JSON.stringify({ type: 'sources', content: sources })}\n\n`);
    res.end();

  } catch (error) {
    console.error('❌ Chat error:', error);
    res.write(`data: ${JSON.stringify({ type: 'error', content: "Something went wrong. Please try again." })}\n\n`);
    res.end();
  }
});

// Upload Route
app.post('/api/upload', upload.single('pdf'), async (req, res) => {
    try {
        if (!req.file) return res.status(400).json({ error: 'No file uploaded' });
        
        const processed = await pdfProcessor.processPDFForEmbedding(req.file.path);
        const embeddings = await embeddingService.generateEmbeddings(processed.chunks);
        
        const documentId = await vectorStorage.saveDocument({
            filename: req.file.filename,
            originalName: req.file.originalname,
            filePath: req.file.path,
            metadata: processed.metadata,
            pages: processed.pages,
            totalCharacters: processed.totalCharacters
        });

        await vectorStorage.saveEmbeddings(documentId, embeddings);

        res.json({ 
            success: true, 
            filename: req.file.originalname,
            documentId: documentId,
            stats: {
                chars: processed.totalCharacters,
                pages: processed.pages,
                chunks: processed.chunks.length
            }
        });
    } catch (e) { 
        res.status(500).json({ error: e.message }); 
    }
});

app.get('/api/documents', async (req, res) => {
    try {
        const documents = await vectorStorage.getAllDocuments();
        res.json({ success: true, documents });
    } catch (e) { res.status(500).json({ error: e.message }); }
});

app.delete('/api/documents/:id', async (req, res) => {
    try {
        const docId = req.params.id;
        await vectorStorage.deleteDocument(docId); 
        res.json({ success: true });
    } catch (e) { 
        res.status(500).json({ error: e.message }); 
    }
});

async function startServer() {
  try {
    await connectDB();
    app.listen(PORT, () => console.log(`🚀 Server running at http://localhost:${PORT}`));
  } catch (error) { 
    console.error("❌ Startup failed:", error);
    process.exit(1); 
  }
}
startServer();