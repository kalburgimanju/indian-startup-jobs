import { NextRequest, NextResponse } from 'next/server'
import prisma from '@/lib/prisma'
import { createSampleJobs } from '@/lib/job-scraper'

export async function GET(request: NextRequest) {
  try {
    const { searchParams } = new URL(request.url)
    const page = parseInt(searchParams.get('page') || '1')
    const limit = parseInt(searchParams.get('limit') || '20')
    const location = searchParams.get('location')
    const search = searchParams.get('search')
    const minSalary = searchParams.get('minSalary')
    const remoteOnly = searchParams.get('remoteOnly') === 'true'

    const where: any = {
      isActive: true,
    }

    if (location && location !== 'all') {
      where.location = {
        contains: location,
        mode: 'insensitive',
      }
    }

    if (search) {
      where.OR = [
        { title: { contains: search, mode: 'insensitive' } },
        { company: { contains: search, mode: 'insensitive' } },
        { description: { contains: search, mode: 'insensitive' } },
        { tags: { hasSome: [search] } },
      ]
    }

    if (remoteOnly) {
      where.isRemote = true
    }

    if (minSalary) {
      where.salary = {
        contains: minSalary,
      }
    }

    const [jobs, total] = await Promise.all([
      prisma.job.findMany({
        where,
        orderBy: { postedAt: 'desc' },
        skip: (page - 1) * limit,
        take: limit,
      }),
      prisma.job.count({ where }),
    ])

    return NextResponse.json({
      success: true,
      jobs,
      pagination: {
        page,
        limit,
        total,
        totalPages: Math.ceil(total / limit),
      },
    })
  } catch (error) {
    console.error('Error fetching jobs:', error)
    return NextResponse.json(
      { success: false, error: 'Failed to fetch jobs' },
      { status: 500 }
    )
  }
}

export async function POST(request: NextRequest) {
  try {
    const body = await request.json()
    const { title, company, description, location, salary, applyLink, tags, isRemote, source } = body

    if (!title || !company || !applyLink) {
      return NextResponse.json(
        { success: false, error: 'Missing required fields' },
        { status: 400 }
      )
    }

    const job = await prisma.job.create({
      data: {
        title,
        company,
        description,
        location,
        salary,
        applyLink,
        tags: tags || [],
        isRemote: isRemote || false,
        source: source || 'manual',
      },
    })

    return NextResponse.json({ success: true, job })
  } catch (error) {
    console.error('Error creating job:', error)
    return NextResponse.json(
      { success: false, error: 'Failed to create job' },
      { status: 500 }
    )
  }
}