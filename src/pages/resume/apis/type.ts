export interface ApiResponse<T = any> {
  code: number
  message: string
  data: T
}

export interface BaseResumeData {
  title: string
  jobIntention?: string
  selfIntroduction?: string
  educationBackgrounds?: EducationBackgroundDto[]
  workExperiences?: WorkExperienceDto[]
  skills?: SkillDto[]
  projectExperiences?: ProjectExperienceDto[]
  certificates?: CertificateDto[]
}

export interface ResumeCreateRequest extends BaseResumeData {}

export interface ResumeUpdateRequest extends BaseResumeData {
  status?: number // 0-草稿, 1-已发布
}

export interface EducationBackgroundDto {
  schoolName: string
  major: string
  degree: string
  startDate: string
  endDate?: string
  isCurrent?: boolean
  description?: string
}

export interface WorkExperienceDto {
  companyName: string
  position: string
  jobDescription?: string
  startDate: string
  endDate?: string
  isCurrent?: boolean
}

export interface SkillDto {
  skillName: string
  proficiency: number // 1-5
  description?: string
}

export interface ProjectExperienceDto {
  projectName: string
  role?: string
  description?: string
  startDate: string
  endDate?: string
  isCurrent?: boolean
}

export interface CertificateDto {
  certificateName: string
  obtainDate: string
  issuingAuthority?: string
  description?: string
}

export interface EducationBackgroundResponse {
  id: number
  schoolName: string
  major: string
  degree: string
  startDate: string
  endDate?: string
  isCurrent: boolean
  description?: string
}

export interface WorkExperienceResponse {
  id: number
  companyName: string
  position: string
  jobDescription?: string
  startDate: string
  endDate?: string
  isCurrent: boolean
}

export interface SkillResponse {
  id: number
  skillName: string
  proficiency: number
  description?: string
}

export interface ProjectExperienceResponse {
  id: number
  projectName: string
  role?: string
  description?: string
  startDate: string
  endDate?: string
  isCurrent: boolean
}

export interface CertificateResponse {
  id: number
  certificateName: string
  obtainDate: string
  issuingAuthority?: string
  description?: string
}

export interface ResumeDataResponse {
  resumeId: number
  title: string
  jobIntention?: string
  selfIntroduction?: string
  status: number // 0-草稿, 1-已发布
  isDefault: boolean
  createdAt: string
  updatedAt: string
  studentId: number
  educationBackgrounds?: EducationBackgroundResponse[]
  workExperiences?: WorkExperienceResponse[]
  skills?: SkillResponse[]
  projectExperiences?: ProjectExperienceResponse[]
  certificates?: CertificateResponse[]
}

export type ResumeStatus = "draft" | "published"

export interface ResumeFormData extends BaseResumeData {
  status?: ResumeStatus
}

export interface ResumeListResponse extends ApiResponse<ResumeDataResponse[]> {}

export interface ResumeResponse extends ApiResponse<ResumeDataResponse> {}

export interface ResumeDeleteResponse extends ApiResponse<{ data: string }> {}
