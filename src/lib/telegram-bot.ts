import { Telegraf, Markup } from 'telegraf'
import { Job } from '@/types/job'

let bot: Telegraf | null = null

export function initializeBot(token: string): Telegraf {
  if (bot) return bot

  bot = new Telegraf(token)

  bot.start((ctx) => {
    ctx.reply(
      'Welcome to Indian Startup Jobs Bot! 🎯\n\n' +
      'I will send you high-paying software jobs (₹50L+) from Indian startups in:\n' +
      '• AI/ML Roles\n• React/Next.js\n• Architect Positions\n• Senior/Staff/Principal Engineers\n• Engineering Managers\n\n' +
      'Locations: Bangalore, Hyderabad, Remote, India\n\n' +
      'Use /jobs to see latest postings.'
    )
  })

  bot.help((ctx) => {
    ctx.reply(
      'Available commands:\n' +
      '/start - Welcome message\n' +
      '/jobs - Show latest job postings\n' +
      '/filter - Set job preferences\n' +
      '/help - Show this help'
    )
  })

  bot.command('jobs', async (ctx) => {
    try {
      // This would fetch from your API
      const response = await fetch(`${process.env.NEXT_PUBLIC_APP_URL || 'http://localhost:3000'}/api/jobs?limit=5`)
      const data = await response.json()

      if (data.jobs && data.jobs.length > 0) {
        for (const job of data.jobs) {
          await sendJobMessage(ctx, job)
        }
      } else {
        ctx.reply('No jobs found at the moment. Check back later!')
      }
    } catch (error) {
      console.error('Error fetching jobs:', error)
      ctx.reply('Error fetching jobs. Please try again later.')
    }
  })

  bot.launch()

  // Enable graceful stop
  process.once('SIGINT', () => bot?.stop('SIGINT'))
  process.once('SIGTERM', () => bot?.stop('SIGTERM'))

  return bot
}

export async function sendJobMessage(ctx: any, job: Job): Promise<void> {
  const salaryDisplay = job.salary || 'Not disclosed'
  const locationDisplay = job.isRemote ? `${job.location} (Remote)` : job.location

  const message = `
🎯 *${job.title}*
🏢 ${job.company}
📍 ${locationDisplay}
💰 ${salaryDisplay}
🏷️ ${job.tags.slice(0, 5).join(', ')}

📝 ${job.description.substring(0, 300)}${job.description.length > 300 ? '...' : ''}

🔗 [Apply Here](${job.applyLink})
  `.trim()

  await ctx.reply(message, {
    parse_mode: 'Markdown',
    ...Markup.inlineKeyboard([
      Markup.button.url('📄 Apply Now', job.applyLink),
    ]),
    disable_web_page_preview: true,
  })
}

export async function postJobToTelegram(job: Job, botToken: string, chatId: string): Promise<boolean> {
  try {
    const tempBot = new Telegraf(botToken)
    await sendJobMessage(tempBot.telegram, job)
    return true
  } catch (error) {
    console.error('Error posting to Telegram:', error)
    return false
  }
}

export function getBot(): Telegraf | null {
  return bot
}