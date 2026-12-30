// src/pdfProcessor.js
const fs = require('fs').promises;
const pdfParse = require('pdf-parse');

class PDFProcessor {
  async extractText(filePath) {
    try {
      console.log(`📄 Processing PDF: ${filePath}`);
      
      const dataBuffer = await fs.readFile(filePath);
      const data = await pdfParse(dataBuffer);
      
      const result = {
        text: data.text,
        pages: data.numpages,
        info: data.info,
        metadata: {
          title: data.info?.Title || 'Unknown',
          author: data.info?.Author || 'Unknown',
          subject: data.info?.Subject || '',
          keywords: data.info?.Keywords || '',
          creationDate: data.info?.CreationDate || null,
          modificationDate: data.info?.ModDate || null
        }
      };
      
      console.log(`✅ Extracted ${result.text.length} characters from ${result.pages} pages`);
      return result;
      
    } catch (error) {
      console.error('❌ PDF processing error:', error);
      throw new Error(`Failed to process PDF: ${error.message}`);
    }
  }

  chunkText(text, chunkSize = 1000, overlap = 200) {
    const chunks = [];
    let start = 0;
    
    while (start < text.length) {
      const end = Math.min(start + chunkSize, text.length);
      const chunk = text.slice(start, end);
      
      chunks.push({
        text: chunk.trim(),
        startIndex: start,
        endIndex: end
      });
      
      start += chunkSize - overlap;
    }
    
    console.log(`✅ Created ${chunks.length} text chunks`);
    return chunks;
  }

  async processPDFForEmbedding(filePath, chunkSize = 1000) {
    try {
      const extracted = await this.extractText(filePath);
      const chunks = this.chunkText(extracted.text, chunkSize);
      
      return {
        metadata: extracted.metadata,
        pages: extracted.pages,
        chunks: chunks,
        totalCharacters: extracted.text.length
      };
      
    } catch (error) {
      console.error('❌ Error processing PDF for embedding:', error);
      throw error;
    }
  }
}

module.exports = new PDFProcessor();
