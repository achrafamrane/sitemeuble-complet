#!/usr/bin/env node

// Simple script to help set up environment variables
const fs = require('fs');
const path = require('path');

const envContent = `# API Configuration
NEXT_PUBLIC_API_URL=http://localhost:8089/api

# Company Configuration
NEXT_PUBLIC_COMPANY_NAME=Amrane Meuble
NEXT_PUBLIC_COMPANY_WATERMARK=AMRANE MEUBLE

# Delivery Configuration
NEXT_PUBLIC_DELIVERY_MIN_DAYS=5
NEXT_PUBLIC_DELIVERY_MAX_DAYS=15

# Tracking & Analytics Pixels
NEXT_PUBLIC_FACEBOOK_PIXEL_ID=
NEXT_PUBLIC_TIKTOK_PIXEL_ID=
`;

const envPath = path.join(__dirname, '.env.local');

try {
  fs.writeFileSync(envPath, envContent);
  console.log('✅ Environment file created at:', envPath);
  console.log('📝 You can now modify the values in .env.local as needed');
  console.log('🔄 Restart your Next.js development server for changes to take effect');
} catch (error) {
  console.error('❌ Error creating environment file:', error.message);
  console.log('📝 Please create .env.local manually with the following content:');
  console.log(envContent);
}
