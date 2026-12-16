# Indian Startup Jobs

A job board for high-paying software roles (₹50L+) at Indian startups, focusing on:
- AI/ML Engineering roles
- React/Next.js Frontend positions
- Software Architect positions
- Senior/Staff/Principal Engineer roles
- Engineering Manager/Project Manager roles

Locations: Bangalore, Hyderabad, Remote, India

## Features

- 🎯 Curated job listings with salary ≥ ₹50L
- 🤖 Telegram bot integration (@elina_indian_startup_ai_jobs)
- 🔄 Automated job scraping (every 6 hours via Vercel Cron)
- 🎨 Modern, responsive UI with Tailwind CSS
- 📱 Mobile-friendly design
- 🔍 Advanced filtering (location, role, salary, remote)

## Tech Stack

- **Framework**: Next.js 14 (App Router)
- **Database**: PostgreSQL with Prisma ORM
- **Styling**: Tailwind CSS
- **Bot**: Telegraf (Telegram Bot API)
- **Scraping**: Axios + Cheerio
- **Deployment**: Vercel

## Getting Started

### Prerequisites

- Node.js 18+
- PostgreSQL database
- Telegram Bot Token (from @BotFather)

### Installation

1. Clone the repository:
```bash
cd indian_startup_jobs
```

2. Install dependencies:
```bash
npm install
```

3. Set up environment variables:
```bash
cp .env.example .env
# Edit .env with your values
```

4. Set up the database:
```bash
npx prisma migrate dev --name init
npx prisma generate
```

5. Seed with sample data:
```bash
curl -X POST http://localhost:3000/api/scrape \
  -H "Content-Type: application/json" \
  -d '{"useSampleData": true}'
```

6. Start development server:
```bash
npm run dev
```

Visit `http://localhost:3000`

## Telegram Bot Setup

1. Create a bot with @BotFather on Telegram
2. Get the bot token
3. Create a channel/group and add the bot as admin
4. Get the chat ID (use @userinfobot or similar)
5. Add to `.env`:
   ```
   TELEGRAM_BOT_TOKEN=your_token
   TELEGRAM_CHAT_ID=your_chat_id
   ```

## Deployment to Vercel

1. Push to GitHub
2. Import project in Vercel
3. Add environment variables in Vercel dashboard
4. Deploy

### Vercel Cron Jobs

The app includes a cron job that runs every 6 hours to scrape new jobs:
- Configured in `vercel.json`
- Runs `POST /api/scrape` automatically

## API Endpoints

- `GET /api/jobs` - List jobs with filters
- `POST /api/jobs` - Create new job
- `GET /api/telegram` - Get bot config
- `POST /api/telegram` - Post job to Telegram
- `POST /api/scrape` - Trigger job scraping

## Project Structure

```
src/
├── app/
│   ├── api/
│   │   ├── jobs/route.ts       # Jobs CRUD
│   │   ├── telegram/route.ts   # Telegram integration
│   │   └── scrape/route.ts     # Job scraping
│   ├── page.tsx                # Main job board
│   ├── layout.tsx              # Root layout
│   └── globals.css             # Global styles
├── components/
│   ├── JobCard.tsx             # Job display card
│   └── FilterBar.tsx           # Filter controls
├── lib/
│   ├── prisma.ts               # Prisma client
│   ├── job-scraper.ts          # Scraping logic
│   └── telegram-bot.ts         # Telegram bot
└── types/
    └── job.ts                  # TypeScript types
```

## License

MIT