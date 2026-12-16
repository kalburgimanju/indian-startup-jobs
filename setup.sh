#!/bin/bash

# Setup script for Indian Startup Jobs

set -e

echo "🚀 Setting up Indian Startup Jobs..."

# Check if .env exists
if [ ! -f .env ]; then
    echo "📝 Creating .env from .env.example..."
    cp .env.example .env
    echo "⚠️  Please update .env with your actual values!"
fi

# Install dependencies
echo "📦 Installing dependencies..."
npm install

# Generate Prisma client
echo "🔧 Generating Prisma client..."
npx prisma generate

# Push database schema (for development)
echo "🗄️  Pushing database schema..."
npx prisma db push

# Seed sample data
echo "🌱 Seeding sample jobs..."
npx ts-node --compiler-options '{"module":"CommonJS"}' prisma/seed.ts

echo "✅ Setup complete!"
echo ""
echo "Next steps:"
echo "1. Update .env with your DATABASE_URL, TELEGRAM_BOT_TOKEN, TELEGRAM_CHAT_ID"
echo "2. Run 'npm run dev' to start development server"
echo "3. Visit http://localhost:3000"
echo ""
echo "To deploy to Vercel:"
echo "1. Push to GitHub"
echo "2. Import in Vercel"
echo "3. Add environment variables in Vercel dashboard"
echo "4. Deploy"