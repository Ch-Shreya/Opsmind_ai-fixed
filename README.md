# OpsMind AI: Context-Aware Corporate Knowledge Assistant

OpsMind AI is a web application that answers questions about your company documents. You upload PDFs, ask questions in plain language, and get answers based on their content, with source snippets.

## Features

- **PDF upload:** accepts PDF files up to 10 MB
- **Text processing:** extracts text and splits it into 1000-character chunks with a 200-character overlap
- **Semantic search:** finds the 3 most relevant chunks using MongoDB Atlas Vector Search
- **AI answers:** streams Gemini responses as they are generated
- **Source citations:** shows the matching snippets and similarity scores
- **Chat history:** saves conversations in MongoDB and uses them as context
- **Document management:** lists and deletes uploaded documents

## Technologies Used

| Layer | Technology |
|---|---|
| Frontend | HTML, CSS, JavaScript |
| Backend | Node.js, Express |
| Database | MongoDB Atlas with Vector Search |
| AI | Gemini API (`gemini-embedding-001`, `gemini-3-flash-preview`) |
| Libraries | Multer, pdf-parse, dotenv, cors |

## Architecture

```mermaid
flowchart LR
    U[Browser] -->|Upload PDF| S[Express server]
    S --> P[Extract and chunk text]
    P --> E[Gemini embeddings]
    E --> DB[(MongoDB Atlas)]
    U -->|Question| S
    S -->|Vector search| DB
    DB -->|Relevant chunks and history| S
    S --> G[Gemini model]
    G -->|Streamed answer| U
```

## Setup and Installation

**Prerequisites:** Node.js 18 or higher, a MongoDB Atlas cluster and a [Gemini API key](https://aistudio.google.com/apikey).

1. Clone the repository and install the dependencies:

   ```bash
   git clone https://github.com/YOUR_USERNAME/YOUR_REPOSITORY.git
   cd YOUR_REPOSITORY
   npm install
   ```

2. Create a `.env` file in the project root:

   ```env
   MONGODB_URI=mongodb+srv://USERNAME:PASSWORD@YOUR_CLUSTER.mongodb.net/opsmind
   GOOGLE_API_KEY=your_gemini_api_key
   PORT=3000
   MAX_FILE_SIZE=10485760
   ```

3. In MongoDB Atlas, add your IP address under **Network Access**.

## Running the Application

```bash
npm start
```

For development with automatic restart, use `npm run dev`. Then open http://localhost:3000, upload a PDF and ask a question. On the first run, wait about a minute for the vector index to be ready.

## API Endpoints

| Method | Endpoint | Purpose |
|---|---|---|
| POST | `/api/upload` | Upload and process a PDF |
| POST | `/api/chat` | Ask a question |
| GET | `/api/documents` | List documents |
| DELETE | `/api/documents/:id` | Delete a document |

## Module Dependency Graph

```mermaid
flowchart TD
    S[src/server.js] --> D[config/database.js]
    S --> U[src/uploadService.js]
    S --> P[src/pdfProcessor.js]
    S --> E[src/embeddingService.js]
    S --> V[src/vectorStorage.js]
    V --> D
```

## Main Functions

| File | Functions |
|---|---|
| `config/database.js` | `connectDB`, `getDB`, `getCollection`, `closeDB` |
| `src/pdfProcessor.js` | `extractText`, `chunkText`, `processPDFForEmbedding` |
| `src/embeddingService.js` | `generateEmbedding`, `generateEmbeddings`, `generateQueryEmbedding` |
| `src/vectorStorage.js` | `saveDocument`, `saveEmbeddings`, `getAllDocuments`, `deleteDocument` |

## Screenshots

### Home page
![Home page](screenshots/home.png)

### MongoDB collections
![MongoDB collections](screenshots/database.png)

### CodeZero in VS Code
![CodeZero in VS Code](screenshots/codezero.png)

<!--
![CodeZero Graph](screenshots/graph.png)
![CodeZero Functions](screenshots/functions.png)
![CodeZero Git Tree](screenshots/git-tree.png)
-->

## AI Development Experience

I used CodeZero (Code0) inside VS Code, with the OpenRouter free model, to understand and review the project. I asked questions about the repository in its chat, and it analysed the code and produced explanations and diagrams.

### Tasks Completed with CodeZero

1. **Architecture analysis:** reviewed how the project is structured.
2. **Frontend and backend review:** examined the web interface and the Express server.
3. **API analysis:** went through the upload, chat and document endpoints.
4. **Database and AI services:** examined the MongoDB and Gemini integration.
5. **Dependency graph:** mapped how the modules depend on each other.
