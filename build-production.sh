#!/bin/bash

# Production build script
echo "🚀 Building React app for production..."

# Copy production env file
cp .env.production .env
echo "✅ Production environment variables copied"

# Install dependencies
npm install
echo "✅ Dependencies installed"

# Build loyihani
npm run build

echo "✅ Build completed!"
echo "📁 Built files are in 'build' directory"
echo ""
echo "🔧 PM2 commands:"
echo "pm2 stop tmk-partners"
echo "pm2 start 'serve -s build -l 8088' --name tmk-partners"
echo ""
echo "🔗 Application will be available at:"
echo "http://YOUR_SERVER_IP:8088"
