# 🚀 Quick Start Guide - OpsMind AI

Get your OpsMind AI up and running in 5 minutes!

## Step 1: Install Dependencies

```bash
npm install
```

## Step 2: Get Your Google API Key

1. Visit: https://makersuite.google.com/app/apikey
2. Click "Create API Key"
3. Copy your API key

## Step 3: Set Up Environment Variables

### Option A: Use the Setup Wizard (Recommended)

```bash
npm run setup
```

Follow the prompts to configure your environment.

### Option B: Manual Setup

Create a `.env` file in the root directory:

```env
MONGODB_URI=mongodb://localhost:27017/opsmind-ai
GOOGLE_API_KEY=your_api_key_here
PORT=3000
NODE_ENV=development
MAX_FILE_SIZE=10485760
ALLOWED_FILE_TYPES=application/pdf
```

## Step 4: Start MongoDB

### Local MongoDB:
```bash
mongod
```

### MongoDB Atlas (Cloud):
1. Go to https://www.mongodb.com/cloud/atlas
2. Create a free cluster
3. Get your connection string
4. Update `MONGODB_URI` in `.env`

## Step 5: Run the Application

### Development Mode (with auto-reload):
```bash
npm run dev
```

### Production Mode:
```bash
npm start
```

## Step 6: Access the Application

Open your browser and go to:
```
http://localhost:3000
```

## 🎉 You're Ready!

### Upload Your First Document:
1. Click on the upload area
2. Select a PDF file
3. Wait for processing

### Ask Your First Question:
1. Type a question in the chat
2. Press Enter
3. Get AI-powered answers!

## 🧪 Test Your Setup

Upload a test PDF:
```bash
npm run test-upload path/to/your/file.pdf
```

## 🆘 Troubleshooting

### Server won't start?
- Check if MongoDB is running
- Verify your `.env` file exists
- Check if port 3000 is available

### Upload fails?
- Ensure file is PDF format
- Check file size (max 10MB by default)
- Verify uploads directory exists

### No answers from chat?
- Upload at least one document first
- Check Google API key is valid
- Look at console for errors

## 📚 Learn More

- Full documentation: `README.md`
- API endpoints: `README.md#api-endpoints`
- Configuration: `README.md#configuration`

## 💡 Tips

1. **Upload multiple documents** for better knowledge coverage
2. **Ask specific questions** for more accurate answers
3. **Check sources** to verify information
4. **Use clear language** in your questions

## 🎨 Features to Try

- Drag & drop PDF uploads
- Real-time chat responses
- View and manage uploaded documents
- See source references for each answer

---

Need help? Check the README.md or create an issue on GitHub.

Happy querying! 🤖
