#!/usr/bin/env node
// setup.js - Setup script for OpsMind AI

const fs = require('fs');
const path = require('path');
const readline = require('readline');

const rl = readline.createInterface({
  input: process.stdin,
  output: process.stdout
});

function question(query) {
  return new Promise(resolve => rl.question(query, resolve));
}

async function setup() {
  console.log(`
╔════════════════════════════════════════╗
║   🚀 OpsMind AI Setup Wizard           ║
╚════════════════════════════════════════╝
`);

  try {
    // Create directories
    console.log('\n📁 Creating directories...');
    const dirs = ['config', 'src', 'public', 'uploads', 'uploads/pdfs'];
    
    dirs.forEach(dir => {
      const dirPath = path.join(__dirname, dir);
      if (!fs.existsSync(dirPath)) {
        fs.mkdirSync(dirPath, { recursive: true });
        console.log(`   ✅ Created: ${dir}/`);
      } else {
        console.log(`   ℹ️  Already exists: ${dir}/`);
      }
    });

    // Check if .env exists
    const envPath = path.join(__dirname, '.env');
    let createEnv = true;

    if (fs.existsSync(envPath)) {
      const overwrite = await question('\n⚠️  .env file already exists. Overwrite? (y/N): ');
      createEnv = overwrite.toLowerCase() === 'y';
    }

    if (createEnv) {
      console.log('\n🔐 Let\'s configure your environment variables...\n');

      // Get MongoDB URI
      const defaultMongo = 'mongodb://localhost:27017/opsmind-ai';
      const mongoUri = await question(`MongoDB URI (default: ${defaultMongo}): `);

      // Get Google API Key
      console.log('\n💡 Get your Google API Key from: https://makersuite.google.com/app/apikey');
      const apiKey = await question('Google API Key: ');

      // Get Port
      const defaultPort = '3000';
      const port = await question(`\nServer Port (default: ${defaultPort}): `);

      // Create .env file
      const envContent = `# MongoDB Configuration
MONGODB_URI=${mongoUri || defaultMongo}

# Google Generative AI API Key
GOOGLE_API_KEY=${apiKey}

# Server Configuration
PORT=${port || defaultPort}
NODE_ENV=development

# Upload Configuration
MAX_FILE_SIZE=10485760
ALLOWED_FILE_TYPES=application/pdf
`;

      fs.writeFileSync(envPath, envContent);
      console.log('\n✅ Created .env file');
    }

    // Check dependencies
    console.log('\n📦 Checking dependencies...');
    const packageJson = require('./package.json');
    const nodeModulesExists = fs.existsSync(path.join(__dirname, 'node_modules'));

    if (!nodeModulesExists) {
      console.log('   ⚠️  Dependencies not installed');
      console.log('   Run: npm install');
    } else {
      console.log('   ✅ Dependencies installed');
    }

    // Setup complete
    console.log(`
╔════════════════════════════════════════╗
║   ✨ Setup Complete!                   ║
╚════════════════════════════════════════╝

Next steps:

1. Install dependencies (if not done):
   npm install

2. Start MongoDB:
   mongod

3. Run the application:
   npm run dev

4. Open your browser:
   http://localhost:${port || defaultPort}

5. Upload a PDF and start chatting!

Need help? Check README.md for detailed instructions.
`);

  } catch (error) {
    console.error('\n❌ Setup failed:', error.message);
  } finally {
    rl.close();
  }
}

setup();
