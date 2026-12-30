# OpsMind AI - Context-Aware Corporate Knowledge Assistant

A powerful AI-powered document knowledge base that allows you to upload PDF documents and ask questions using advanced embeddings and Google's Generative AI.

## 🌟 Features

- **📄 PDF Upload**: Upload and process multiple PDF documents
- **🤖 AI-Powered Chat**: Ask questions and get answers based on your documents
- **🔍 Semantic Search**: Uses embeddings for accurate context retrieval
- **💾 Vector Storage**: MongoDB-based vector storage for efficient searching
- **🎨 Modern UI**: Beautiful, responsive interface with glassmorphism design
- **⚡ Real-time Processing**: Instant document processing and embedding generation

## 🛠️ Technology Stack

### Backend
- **Node.js & Express**: Server framework
- **MongoDB**: Database for documents and embeddings
- **Google Generative AI**: For embeddings and chat responses
- **pdf-parse**: PDF text extraction
- **Multer**: File upload handling

### Frontend
- **HTML5/CSS3**: Modern, responsive design
- **Vanilla JavaScript**: No framework dependencies
- **Glassmorphism UI**: Beautiful visual effects
- **Custom Animations**: Smooth transitions and interactions

## 📋 Prerequisites

- Node.js (v18 or higher)
- MongoDB (local or cloud instance)
- Google API Key (for Generative AI)

## 🚀 Quick Start

### 1. Install Dependencies

```bash
npm install
```

### 2. Configure Environment Variables

Create a `.env` file in the root directory:

```env
# MongoDB Configuration
MONGODB_URI=mongodb://localhost:27017/opsmind-ai

# Google Generative AI API Key
GOOGLE_API_KEY=your_google_api_key_here

# Server Configuration
PORT=3000
NODE_ENV=development

# Upload Configuration
MAX_FILE_SIZE=10485760
ALLOWED_FILE_TYPES=application/pdf
```

### 3. Get Google API Key

1. Go to [Google AI Studio](https://makersuite.google.com/app/apikey)
2. Create a new API key
3. Copy and paste it into your `.env` file

### 4. Start MongoDB

If using local MongoDB:
```bash
mongod
```

Or use MongoDB Atlas (cloud):
- Create a free cluster at [MongoDB Atlas](https://www.mongodb.com/cloud/atlas)
- Get your connection string
- Update `MONGODB_URI` in `.env`

### 5. Run the Application

Development mode (with auto-reload):
```bash
npm run dev
```

Production mode:
```bash
npm start
```

### 6. Access the Application

Open your browser and navigate to:
```
http://localhost:3000
```

## 📖 Usage

### Upload Documents

1. Click on the upload area or drag & drop PDF files
2. Wait for processing (text extraction + embedding generation)
3. Documents are automatically saved to the knowledge base

### Ask Questions

1. Type your question in the chat input
2. Press Enter or click the send button
3. Get AI-generated answers based on your documents
4. View source references for each answer

### Manage Documents

1. Click "My Documents" in the header
2. View all uploaded documents
3. Delete documents as needed

## 🏗️ Project Structure

```
opsmind-ai/
├── config/
│   └── database.js          # MongoDB configuration
├── src/
│   ├── server.js            # Express server & API routes
│   ├── pdfProcessor.js      # PDF text extraction
│   ├── embeddingService.js  # AI embeddings generation
│   ├── vectorStorage.js     # Vector database operations
│   └── uploadService.js     # File upload handling
├── public/
│   ├── index.html          # Frontend UI
│   ├── styles.css          # Styling
│   └── app.js              # Frontend JavaScript
├── uploads/
│   └── pdfs/               # Uploaded PDF storage
├── .env                    # Environment variables
├── package.json
└── README.md
```

## 🔌 API Endpoints

### Health Check
```
GET /api/health
```

### Upload Document
```
POST /api/upload
Content-Type: multipart/form-data
Body: { pdf: <file> }
```

### Get All Documents
```
GET /api/documents
```

### Delete Document
```
DELETE /api/documents/:id
```

### Chat/Query
```
POST /api/chat
Content-Type: application/json
Body: { question: "Your question here" }
```

## 🎨 UI Features

- **Glassmorphism Design**: Modern frosted glass effect
- **Smooth Animations**: Engaging micro-interactions
- **Responsive Layout**: Works on all screen sizes
- **Dark Theme**: Eye-friendly dark color scheme
- **Real-time Updates**: Live chat and upload progress
- **Drag & Drop**: Easy file uploads

## 🔧 Configuration

### Adjust Chunk Size

In `src/pdfProcessor.js`, modify the `chunkSize` parameter:
```javascript
chunkText(text, chunkSize = 1000, overlap = 200)
```

### Change Maximum File Size

In `.env`:
```env
MAX_FILE_SIZE=10485760  # 10MB in bytes
```

### Modify Search Results

In `src/server.js`, change the `topK` parameter:
```javascript
const relevantChunks = await embeddingService.findSimilarChunks(
  question, 
  allEmbeddings, 
  5  // Number of results
);
```

## 🐛 Troubleshooting

### MongoDB Connection Error
- Ensure MongoDB is running: `mongod`
- Check connection string in `.env`
- Verify network access (if using Atlas)

### API Key Issues
- Verify Google API key is valid
- Check API key has Generative AI enabled
- Ensure no extra spaces in `.env` file

### Upload Failures
- Check file is PDF format
- Verify file size under limit
- Ensure uploads directory exists

## 🤝 Contributing

Contributions are welcome! Please feel free to submit a Pull Request.

## 📝 License

ISC License

## 🙏 Acknowledgments

- Google Generative AI for embeddings and chat
- MongoDB for vector storage
- The open-source community

## 📞 Support

For issues and questions:
- Create an issue on GitHub
- Check existing documentation
- Review API logs for errors

---

Built with ❤️ using Node.js, MongoDB, and Google AI
