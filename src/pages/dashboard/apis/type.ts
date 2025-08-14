export interface ProfileStatusResponse {
  code: number
  data: boolean
  message?: string
}

export interface JobsResponse {
  code: number
  data: Array<{
    id: string
    jobTitle: string
    employer?: string
    status?: "PUBLISHED" | "DRAFT"
    salaryStandard: string
    location: string
  }>
  message?: string
}
