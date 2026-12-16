import { PrismaClient } from '@prisma/client'
import { createSampleJobs } from '../src/lib/job-scraper'

const prisma = new PrismaClient()

async function main() {
  console.log('Seeding database with sample jobs...')

  const sampleJobs = createSampleJobs()

  for (const job of sampleJobs) {
    await prisma.job.upsert({
      where: {
        title_company: {
          title: job.title,
          company: job.company,
        },
      },
      update: {
        title: job.title,
        company: job.company,
        description: job.description,
        location: job.location,
        salary: job.salary,
        applyLink: job.applyLink,
        tags: job.tags,
        isRemote: job.isRemote,
        isActive: true,
      },
      create: {
        title: job.title,
        company: job.company,
        description: job.description,
        location: job.location,
        salary: job.salary,
        applyLink: job.applyLink,
        tags: job.tags,
        isRemote: job.isRemote,
        source: 'sample',
      },
    })
  }

  console.log('Seeding completed!')
}

main()
  .catch((e) => {
    console.error(e)
    process.exit(1)
  })
  .finally(async () => {
    await prisma.$disconnect()
  })