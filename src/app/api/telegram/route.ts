import { NextRequest, NextResponse } from 'next/server'
import prisma from '@/lib/prisma'
import { postJobToTelegram } from '@/lib/telegram-bot'

export async function POST(request: NextRequest) {
  try {
    const body = await request.json()
    const { jobId, botToken, chatId } = body

    if (!jobId || !botToken || !chatId) {
      return NextResponse.json(
        { success: false, error: 'Missing required parameters' },
        { status: 400 }
      )
    }

    const job = await prisma.job.findUnique({
      where: { id: jobId },
    })

    if (!job) {
      return NextResponse.json(
        { success: false, error: 'Job not found' },
        { status: 404 }
      )
    }

    const success = await postJobToTelegram(job, botToken, chatId)

    await prisma.jobPostLog.create({
      data: {
        jobId,
        status: success ? 'success' : 'failed',
        message: success ? 'Posted to Telegram successfully' : 'Failed to post to Telegram',
      },
    })

    return NextResponse.json({ success })
  } catch (error) {
    console.error('Error posting to Telegram:', error)
    return NextResponse.json(
      { success: false, error: 'Failed to post to Telegram' },
      { status: 500 }
    )
  }
}

export async function GET(request: NextRequest) {
  try {
    const config = await prisma.telegramConfig.findFirst({
      where: { isActive: true },
    })

    if (!config) {
      return NextResponse.json(
        { success: false, error: 'Telegram bot not configured' },
        { status: 404 }
      )
    }

    return NextResponse.json({
      success: true,
      config: {
        botToken: config.botToken,
        chatId: config.chatId,
      },
    })
  } catch (error) {
    console.error('Error fetching Telegram config:', error)
    return NextResponse.json(
      { success: false, error: 'Failed to fetch config' },
      { status: 500 }
    )
  }
}