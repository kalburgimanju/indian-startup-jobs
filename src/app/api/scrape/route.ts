import { NextRequest, NextResponse } from 'next/server'
import prisma from '@/lib/prisma'
import { fetchAllJobs, createSampleJobs } from '@/lib/job-scraper'
import { postJobToTelegram } from '@/lib/telegram-bot'

const CRON_SECRET = process.env.CRON_SECRET

function verifyCronRequest(request: NextRequest): boolean {
  const authHeader = request.headers.get('authorization')
  return authHeader === `Bearer ${CRON_SECRET}`
}

export async function GET(request: NextRequest) {
  // Verify cron secret for automated calls
  if (CRON_SECRET && !verifyCronRequest(request)) {
    return NextResponse.json(
      { success: false, error: 'Unauthorized' },
      { status: 401 }
    )
  }

  try {
    // Use real scraping in production, sample data in development
    const useSampleData = process.env.NODE_ENV === 'development'
    const postToTelegram = process.env.NODE_ENV === 'production'

    let scrapedJobs

    if (useSampleData) {
      scrapedJobs = createSampleJobs()
    } else {
      scrapedJobs = await fetchAllJobs()
    }

    const results = {
      created: 0,
      updated: 0,
      errors: 0,
      postedToTelegram: 0,
    }

    const telegramConfig = await prisma.telegramConfig.findFirst({
      where: { isActive: true },
    })

    for (const scrapedJob of scrapedJobs) {
      try {
        const existingJob = await prisma.job.findFirst({
          where: {
            title: scrapedJob.title,
            company: scrapedJob.company,
          },
        })

        let job

        if (existingJob) {
          job = await prisma.job.update({
            where: { id: existingJob.id },
            data: {
              description: scrapedJob.description,
              location: scrapedJob.location,
              salary: scrapedJob.salary,
              applyLink: scrapedJob.applyLink,
              tags: scrapedJob.tags,
              isRemote: scrapedJob.isRemote,
              isActive: true,
              updatedAt: new Date(),
            },
          })
          results.updated++
        } else {
          job = await prisma.job.create({
            data: {
              title: scrapedJob.title,
              company: scrapedJob.company,
              description: scrapedJob.description,
              location: scrapedJob.location,
              salary: scrapedJob.salary,
              applyLink: scrapedJob.applyLink,
              tags: scrapedJob.tags,
              isRemote: scrapedJob.isRemote,
              source: 'scraped',
            },
          })
          results.created++
        }

        if (postToTelegram && telegramConfig) {
          const success = await postJobToTelegram(job, telegramConfig.botToken, telegramConfig.chatId)
          if (success) {
            results.postedToTelegram++
          }

          await prisma.jobPostLog.create({
            data: {
              jobId: job.id,
              status: success ? 'success' : 'failed',
              message: success ? 'Posted to Telegram' : 'Failed to post to Telegram',
            },
          })
        }
      } catch (error) {
        console.error('Error processing job:', error)
        results.errors++
      }
    }

    return NextResponse.json({
      success: true,
      results,
      message: `Scraping completed. Created: ${results.created}, Updated: ${results.updated}, Errors: ${results.errors}${postToTelegram ? `, Posted to Telegram: ${results.postedToTelegram}` : ''}`,
    })
  } catch (error) {
    console.error('Scraping error:', error)
    return NextResponse.json(
      { success: false, error: 'Scraping failed' },
      { status: 500 }
    )
  }
}

export async function POST(request: NextRequest) {
  try {
    const body = await request.json()
    const { useSampleData = true, postToTelegram = false } = body

    let scrapedJobs

    if (useSampleData) {
      scrapedJobs = createSampleJobs()
    } else {
      scrapedJobs = await fetchAllJobs()
    }

    const results = {
      created: 0,
      updated: 0,
      errors: 0,
      postedToTelegram: 0,
    }

    const telegramConfig = await prisma.telegramConfig.findFirst({
      where: { isActive: true },
    })

    for (const scrapedJob of scrapedJobs) {
      try {
        const existingJob = await prisma.job.findFirst({
          where: {
            title: scrapedJob.title,
            company: scrapedJob.company,
          },
        })

        let job

        if (existingJob) {
          job = await prisma.job.update({
            where: { id: existingJob.id },
            data: {
              description: scrapedJob.description,
              location: scrapedJob.location,
              salary: scrapedJob.salary,
              applyLink: scrapedJob.applyLink,
              tags: scrapedJob.tags,
              isRemote: scrapedJob.isRemote,
              isActive: true,
              updatedAt: new Date(),
            },
          })
          results.updated++
        } else {
          job = await prisma.job.create({
            data: {
              title: scrapedJob.title,
              company: scrapedJob.company,
              description: scrapedJob.description,
              location: scrapedJob.location,
              salary: scrapedJob.salary,
              applyLink: scrapedJob.applyLink,
              tags: scrapedJob.tags,
              isRemote: scrapedJob.isRemote,
              source: 'scraped',
            },
          })
          results.created++
        }

        if (postToTelegram && telegramConfig) {
          const success = await postJobToTelegram(job, telegramConfig.botToken, telegramConfig.chatId)
          if (success) {
            results.postedToTelegram++
          }

          await prisma.jobPostLog.create({
            data: {
              jobId: job.id,
              status: success ? 'success' : 'failed',
              message: success ? 'Posted to Telegram' : 'Failed to post to Telegram',
            },
          })
        }
      } catch (error) {
        console.error('Error processing job:', error)
        results.errors++
      }
    }

    return NextResponse.json({
      success: true,
      results,
      message: `Scraping completed. Created: ${results.created}, Updated: ${results.updated}, Errors: ${results.errors}${postToTelegram ? `, Posted to Telegram: ${results.postedToTelegram}` : ''}`,
    })
  } catch (error) {
    console.error('Scraping error:', error)
    return NextResponse.json(
      { success: false, error: 'Scraping failed' },
      { status: 500 }
    )
  }
}