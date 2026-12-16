import axios from 'axios'
import * as cheerio from 'cheerio'
import { Job } from '@/types/job'

interface ScrapedJob {
  title: string
  company: string
  description: string
  location: string
  salary: string
  applyLink: string
  tags: string[]
  isRemote: boolean
}

const TARGET_KEYWORDS = [
  'ai', 'machine learning', 'ml', 'deep learning', 'nlp', 'computer vision',
  'react', 'reactjs', 'react.js', 'nextjs', 'next.js',
  'architect', 'architecture',
  'senior', 'staff', 'principal', 'lead',
  'manager', 'engineering manager', 'tech lead',
  'project manager', 'program manager',
]

const TARGET_LOCATIONS = [
  'bangalore', 'bengaluru', 'hyderabad', 'hydrabad',
  'remote', 'india', 'mumbai', 'pune', 'delhi', 'chennai', 'gurgaon', 'noida'
]

const SALARY_THRESHOLD = 50 // lakhs

function extractSalary(text: string): string {
  const patterns = [
    /(\d+(?:\.\d+)?)\s*(?:L|LPA|lpa|lakh|lakhs)/gi,
    /₹\s*(\d+(?:\.\d+)?)\s*(?:L|LPA|lpa|lakh|lakhs)/gi,
    /(\d+(?:,\d+)?)\s*(?:L|LPA|lpa|lakh|lakhs)/gi,
  ]

  for (const pattern of patterns) {
    const matches = text.match(pattern)
    if (matches) {
      return matches[0]
    }
  }
  return 'Not disclosed'
}

function parseSalaryToLakhs(salary: string): number {
  const match = salary.match(/(\d+(?:\.\d+)?)/)
  if (match) {
    return parseFloat(match[1])
  }
  return 0
}

function matchesKeywords(text: string): boolean {
  const lowerText = text.toLowerCase()
  return TARGET_KEYWORDS.some(keyword => lowerText.includes(keyword.toLowerCase()))
}

function matchesLocation(text: string): boolean {
  const lowerText = text.toLowerCase()
  return TARGET_LOCATIONS.some(loc => lowerText.includes(loc.toLowerCase()))
}

function extractTags(text: string): string[] {
  const tags: string[] = []
  const lowerText = text.toLowerCase()

  const techTags = [
    'AI', 'Machine Learning', 'Deep Learning', 'NLP', 'Computer Vision',
    'React', 'ReactJS', 'NextJS', 'TypeScript', 'JavaScript', 'NodeJS',
    'Python', 'Go', 'Rust', 'Java', 'Kotlin',
    'Architect', 'System Design', 'Microservices', 'Kubernetes', 'AWS', 'GCP', 'Azure',
    'Senior', 'Staff', 'Principal', 'Lead', 'Manager',
    'DevOps', 'Data Engineering', 'MLOps', 'LLM', 'Generative AI',
  ]

  for (const tag of techTags) {
    if (lowerText.includes(tag.toLowerCase())) {
      tags.push(tag)
    }
  }

  return Array.from(new Set(tags))
}

function isRemote(text: string): boolean {
  const lowerText = text.toLowerCase()
  return lowerText.includes('remote') || lowerText.includes('work from home') || lowerText.includes('wfh')
}

export async function scrapeLinkedInJobs(): Promise<ScrapedJob[]> {
  const jobs: ScrapedJob[] = []

  try {
    // Note: LinkedIn scraping requires authentication and is against ToS
    // This is a placeholder for demonstration
    console.log('LinkedIn scraping requires authenticated session')
  } catch (error) {
    console.error('LinkedIn scraping error:', error)
  }

  return jobs
}

export async function scrapeWellfoundJobs(): Promise<ScrapedJob[]> {
  const jobs: ScrapedJob[] = []

  try {
    const url = 'https://wellfound.com/role/r/software-engineer'
    const response = await axios.get(url, {
      headers: {
        'User-Agent': 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36',
      },
    })

    const $ = cheerio.load(response.data)

    $('[data-test="JobSearchResult"]').each((_, element) => {
      const $el = $(element)
      const title = $el.find('[data-test="JobTitle"]').text().trim()
      const company = $el.find('[data-test="CompanyName"]').text().trim()
      const location = $el.find('[data-test="JobLocation"]').text().trim()
      const salary = $el.find('[data-test="JobSalary"]').text().trim()
      const link = $el.find('a[data-test="JobTitle"]').attr('href')
      const description = $el.find('[data-test="JobDescription"]').text().trim()

      if (title && company) {
        const fullText = `${title} ${company} ${description} ${location} ${salary}`

        if (matchesKeywords(fullText) && matchesLocation(fullText)) {
          const salaryStr = extractSalary(fullText)
          const salaryLakhs = parseSalaryToLakhs(salaryStr)

          if (salaryLakhs >= SALARY_THRESHOLD || salaryStr === 'Not disclosed') {
            jobs.push({
              title,
              company,
              description: description.substring(0, 500),
              location: location || 'India',
              salary: salaryStr,
              applyLink: link ? `https://wellfound.com${link}` : 'https://wellfound.com',
              tags: extractTags(fullText),
              isRemote: isRemote(fullText),
            })
          }
        }
      }
    })
  } catch (error) {
    console.error('Wellfound scraping error:', error)
  }

  return jobs
}

export async function scrapeCutshortJobs(): Promise<ScrapedJob[]> {
  const jobs: ScrapedJob[] = []

  try {
    const url = 'https://cutshort.io/jobs'
    const response = await axios.get(url, {
      headers: {
        'User-Agent': 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36',
      },
    })

    const $ = cheerio.load(response.data)

    $('.job-card, [class*="job-card"]').each((_, element) => {
      const $el = $(element)
      const title = $el.find('h3, h4, [class*="title"]').first().text().trim()
      const company = $el.find('[class*="company"]').first().text().trim()
      const location = $el.find('[class*="location"]').first().text().trim()
      const salary = $el.find('[class*="salary"], [class*="ctc"]').first().text().trim()
      const link = $el.find('a').first().attr('href')
      const description = $el.find('[class*="description"]').first().text().trim()

      if (title && company) {
        const fullText = `${title} ${company} ${description} ${location} ${salary}`

        if (matchesKeywords(fullText) && matchesLocation(fullText)) {
          const salaryStr = extractSalary(fullText)
          const salaryLakhs = parseSalaryToLakhs(salaryStr)

          if (salaryLakhs >= SALARY_THRESHOLD || salaryStr === 'Not disclosed') {
            jobs.push({
              title,
              company,
              description: description.substring(0, 500),
              location: location || 'India',
              salary: salaryStr,
              applyLink: link ? (link.startsWith('http') ? link : `https://cutshort.io${link}`) : 'https://cutshort.io',
              tags: extractTags(fullText),
              isRemote: isRemote(fullText),
            })
          }
        }
      }
    })
  } catch (error) {
    console.error('Cutshort scraping error:', error)
  }

  return jobs
}

export async function scrapeNaukriJobs(): Promise<ScrapedJob[]> {
  const jobs: ScrapedJob[] = []

  try {
    // Naukri has strict anti-scraping measures
    // This would need a proper API or headless browser
    console.log('Naukri scraping requires headless browser or API access')
  } catch (error) {
    console.error('Naukri scraping error:', error)
  }

  return jobs
}

export async function fetchAllJobs(): Promise<ScrapedJob[]> {
  const [wellfoundJobs, cutshortJobs] = await Promise.all([
    scrapeWellfoundJobs(),
    scrapeCutshortJobs(),
  ])

  const allJobs = [...wellfoundJobs, ...cutshortJobs]

  // Deduplicate by title + company
  const uniqueJobs = allJobs.filter((job, index, self) =>
    index === self.findIndex(j => j.title === job.title && j.company === job.company)
  )

  return uniqueJobs
}

export function createSampleJobs(): ScrapedJob[] {
  return [
    {
      title: 'Senior AI Engineer',
      company: 'HealthTech Startup',
      description: 'Building LLMs for healthcare diagnostics. Work with GPT-4, fine-tuning, RAG pipelines. 3+ years exp in ML/DL.',
      location: 'Bangalore, Karnataka',
      salary: '₹65 LPA',
      applyLink: 'https://example.com/apply/1',
      tags: ['AI', 'Machine Learning', 'LLM', 'Python', 'Senior'],
      isRemote: true,
    },
    {
      title: 'Staff Frontend Engineer (React)',
      company: 'FinTech Unicorn',
      description: 'Lead frontend architecture for payment platform. React, Next.js, TypeScript, GraphQL. 8+ years exp.',
      location: 'Hyderabad, Telangana',
      salary: '₹75 LPA',
      applyLink: 'https://example.com/apply/2',
      tags: ['React', 'NextJS', 'TypeScript', 'Staff', 'Frontend'],
      isRemote: false,
    },
    {
      title: 'AI Architect',
      company: 'EdTech Startup',
      description: 'Design AI/ML infrastructure for personalized learning. MLOps, Kubernetes, TensorFlow, PyTorch. 10+ years exp.',
      location: 'Remote (India)',
      salary: '₹85 LPA',
      applyLink: 'https://example.com/apply/3',
      tags: ['AI', 'Architect', 'MLOps', 'Kubernetes', 'Principal'],
      isRemote: true,
    },
    {
      title: 'Engineering Manager - AI Platform',
      company: 'SaaS Startup',
      description: 'Manage team of 15+ engineers building AI products. Hiring, roadmap, technical strategy. 5+ years mgmt exp.',
      location: 'Bangalore, Karnataka',
      salary: '₹90 LPA',
      applyLink: 'https://example.com/apply/4',
      tags: ['Manager', 'AI', 'Leadership', 'Senior'],
      isRemote: false,
    },
    {
      title: 'Principal Backend Engineer',
      company: 'Crypto Startup',
      description: 'Build scalable backend for DeFi platform. Go, Rust, PostgreSQL, Redis, Kubernetes. 12+ years exp.',
      location: 'Hyderabad, Telangana',
      salary: '₹80 LPA',
      applyLink: 'https://example.com/apply/5',
      tags: ['Backend', 'Go', 'Rust', 'Principal', 'Architect'],
      isRemote: true,
    },
    {
      title: 'Senior ML Engineer - Generative AI',
      company: 'Content Tech Startup',
      description: 'Work on diffusion models, LLMs for content generation. PyTorch, Transformers, distributed training. 4+ years.',
      location: 'Remote (India)',
      salary: '₹70 LPA',
      applyLink: 'https://example.com/apply/6',
      tags: ['ML', 'Generative AI', 'PyTorch', 'Senior', 'LLM'],
      isRemote: true,
    },
    {
      title: 'Tech Lead - Full Stack',
      company: 'Logistics Startup',
      description: 'Lead full-stack team building supply chain platform. React, Node.js, PostgreSQL, AWS. 7+ years exp.',
      location: 'Bangalore, Karnataka',
      salary: '₹60 LPA',
      applyLink: 'https://example.com/apply/7',
      tags: ['FullStack', 'React', 'NodeJS', 'Tech Lead', 'AWS'],
      isRemote: false,
    },
    {
      title: 'Staff Data Engineer',
      company: 'Analytics Startup',
      description: 'Build data platform for real-time analytics. Spark, Kafka, Flink, ClickHouse. 8+ years exp.',
      location: 'Hyderabad, Telangana',
      salary: '₹68 LPA',
      applyLink: 'https://example.com/apply/8',
      tags: ['Data Engineering', 'Spark', 'Kafka', 'Staff', 'Architect'],
      isRemote: true,
    },
  ]
}