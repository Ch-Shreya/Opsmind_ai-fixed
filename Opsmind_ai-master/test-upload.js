// test-upload.js - Quick test script for uploading a PDF

const FormData = require('form-data');
const fs = require('fs');
const axios = require('axios');
const path = require('path');

const API_URL = 'http://localhost:3000/api';

async function testUpload() {
  console.log('🧪 Testing OpsMind AI Upload...\n');

  // Check if a test PDF exists
  const testPdfPath = process.argv[2];
  
  if (!testPdfPath) {
    console.log('❌ Please provide a PDF file path');
    console.log('Usage: npm run test-upload <path-to-pdf>');
    console.log('Example: npm run test-upload ./sample.pdf\n');
    return;
  }

  if (!fs.existsSync(testPdfPath)) {
    console.log(`❌ File not found: ${testPdfPath}\n`);
    return;
  }

  try {
    // Test health endpoint
    console.log('1️⃣ Testing health endpoint...');
    const healthRes = await axios.get(`${API_URL}/health`);
    console.log('✅ Server is running:', healthRes.data.message);
    console.log();

    // Upload PDF
    console.log('2️⃣ Uploading PDF...');
    const formData = new FormData();
    formData.append('pdf', fs.createReadStream(testPdfPath));

    const uploadRes = await axios.post(`${API_URL}/upload`, formData, {
      headers: formData.getHeaders(),
      maxContentLength: Infinity,
      maxBodyLength: Infinity
    });

    console.log('✅ Upload successful!');
    console.log(`   Document ID: ${uploadRes.data.documentId}`);
    console.log(`   Filename: ${uploadRes.data.filename}`);
    console.log(`   Pages: ${uploadRes.data.pages}`);
    console.log(`   Chunks: ${uploadRes.data.chunks}`);
    console.log(`   Embeddings: ${uploadRes.data.embeddings}`);
    console.log();

    // Test chat
    console.log('3️⃣ Testing chat...');
    const chatRes = await axios.post(`${API_URL}/chat`, {
      question: 'What is this document about?'
    });

    console.log('✅ Chat response received!');
    console.log(`   Answer: ${chatRes.data.answer.substring(0, 200)}...`);
    console.log(`   Sources: ${chatRes.data.sources.length} relevant chunks found`);
    console.log();

    console.log('✨ All tests passed! Your OpsMind AI is working correctly.\n');

  } catch (error) {
    console.error('❌ Test failed:', error.response?.data || error.message);
    console.log();
  }
}

testUpload();
