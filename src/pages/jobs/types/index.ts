// 岗位相关类型定义

export interface JobDetail {
  jobId: number
  jobTitle: string
  isSchoolInternal: boolean
  isFullTime: boolean
  category: string
  location: string
  workTime: string
  requiredNumber: number
  salaryStandard: string
  salaryAmount: number
  jobDescription: string
  applicationDeadline: string
  startDate: string
  endDate?: string
  status: JobStatus
  createdAt: string
  publishedAt?: string
}

export interface JobCreateRequest {
  jobTitle?: string
  isSchoolInternal: boolean
  isFullTime: boolean
  category?: string
  location?: string
  workTime?: string
  requiredNumber?: number
  salaryStandard?: string
  salaryAmount?: number
  jobDescription?: string
  applicationDeadline?: string
  startDate?: string
  endDate?: string
  publishImmediately?: boolean
}

export interface JobUpdateRequest extends JobCreateRequest {
  id: number
}

export interface JobListQuery {
  status?: JobStatus
  page?: number
  size?: number
}

export interface JobListResponse {
  total: number
  records: JobDetail[]
  page: number
  size: number
}

export type JobStatus = "DRAFT" | "PUBLISHED" | "CLOSED" | "CANCELLED"

export type TagType = "info" | "success" | "warning" | "danger" | "primary"

export interface ApiResponse<T = any> {
  code: number
  message: string
  data: T
}
