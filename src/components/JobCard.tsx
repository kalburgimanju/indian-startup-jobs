'use client'

import { Job } from '@/types/job'
import { formatDistanceToNow } from 'date-fns'

interface JobCardProps {
  job: Job
}

export default function JobCard({ job }: JobCardProps) {
  const salaryDisplay = job.salary || 'Not disclosed'
  const isHighSalary = job.salary && parseInt(job.salary.replace(/\D/g, '')) >= 50

  return (
    <article className="bg-white rounded-xl border border-gray-200 p-6 hover:shadow-lg transition-shadow duration-200 h-full flex flex-col">
      <div className="flex items-start justify-between gap-2 mb-3">
        <div className="flex-1 min-w-0">
          <h3 className="text-lg font-semibold text-gray-900 truncate">{job.title}</h3>
          <p className="text-sm text-gray-500 mt-1">{job.company}</p>
        </div>
        {isHighSalary && (
          <span className="flex-shrink-0 px-2 py-1 bg-green-100 text-green-700 text-xs font-medium rounded-full">
            ₹50L+
          </span>
        )}
      </div>

      <div className="flex items-center gap-2 text-sm text-gray-500 mb-3 flex-wrap">
        <span className="flex items-center gap-1">
          <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M17.657 16.657L13.414 20.9a1.998 1.998 0 01-2.827 0l-4.244-4.243a8 8 0 1111.314 0z" />
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 11a3 3 0 11-6 0 3 3 0 016 0z" />
          </svg>
          {job.location}
        </span>
        {job.isRemote && (
          <span className="px-2 py-0.5 bg-blue-100 text-blue-700 text-xs rounded-full">Remote</span>
        )}
      </div>

      <p className="text-sm text-gray-600 line-clamp-3 mb-4 flex-1">
        {job.description}
      </p>

      <div className="flex flex-wrap gap-1 mb-4">
        {job.tags.slice(0, 4).map((tag) => (
          <span key={tag} className="px-2 py-0.5 bg-gray-100 text-gray-700 text-xs rounded">
            {tag}
          </span>
        ))}
        {job.tags.length > 4 && (
          <span className="px-2 py-0.5 bg-gray-100 text-gray-500 text-xs rounded">
            +{job.tags.length - 4} more
          </span>
        )}
      </div>

      <div className="pt-4 border-t border-gray-100">
        <div className="flex items-center justify-between text-sm text-gray-500 mb-3">
          <span>Posted {formatDistanceToNow(new Date(job.postedAt), { addSuffix: true })}</span>
          <span className="text-xs bg-gray-100 px-2 py-0.5 rounded">{job.source}</span>
        </div>
        <a
          href={job.applyLink}
          target="_blank"
          rel="noopener noreferrer"
          className="block w-full text-center px-4 py-2 bg-primary-600 text-white rounded-lg hover:bg-primary-700 transition-colors font-medium"
        >
          Apply Now
        </a>
      </div>
    </article>
  )
}