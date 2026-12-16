export interface Job {
  id: string
  title: string
  company: string
  description: string
  location: string
  salary: string
  applyLink: string
  source: string
  tags: string[]
  isRemote: boolean
  isActive: boolean
  postedAt: string | Date
  createdAt: string | Date
  updatedAt: string | Date
}

export interface TelegramConfig {
  id: string
  botToken: string
  chatId: string
  isActive: boolean
  createdAt: string | Date
  updatedAt: string | Date
}

export interface JobPostLog {
  id: string
  jobId: string
  status: 'success' | 'failed'
  message?: string
  postedAt: string | Date
}

export interface ApiResponse<T> {
  success: boolean
  data?: T
  error?: string
  jobs?: Job[]
}

export interface JobFilters {
  search?: string
  location?: string
  role?: string
  minSalary?: number
  remoteOnly?: boolean
  page?: number
  limit?: number
}