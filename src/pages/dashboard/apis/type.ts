export interface ProfileStatusResponse {
  code: number
  data: boolean
  message?: string
}

export interface JobsResponseData {
  id: string
  jobTitle: string
  employer?: string
  status?: "PUBLISHED" | "DRAFT"
  salaryStandard: string
  location: string
}

// 资质证书相关类型定义
export interface Certificate {
  id: number
  employerId: number
  certificateName: string
  certificateType: string
  auditStatus: "PENDING" | "APPROVED" | "REJECTED"
  filePath?: string
  description?: string
  auditComment?: string
  createdAt?: string
  updatedAt?: string
}

export interface EmployerCertificateCreateRequest {
  certificateName: string
  certificateType: string
  filePath: string
  description?: string
}

export interface EmployerCertificateUpdateRequest {
  certificateName: string
  certificateType: string
  filePath: string
  description?: string
}

export interface CertificateAuditRequest {
  auditStatus: "APPROVED" | "REJECTED"
  auditComment?: string
  revokeApproved?: boolean
}

export interface AuditStatusResponseData {
  employerId: number
  auditStatus: "PENDING" | "APPROVED" | "REJECTED"
  isApproved: boolean
  auditComment?: string
  certificateCount: number
  approvedCertificateCount: number
}

export type JobsResponse = ApiResponseData<JobsResponseData[]>
export type CertificatesResponse = ApiResponseData<Certificate[]>
export type CertificateResponse = ApiResponseData<Certificate>
export type AuditStatusResponse = ApiResponseData<AuditStatusResponseData>
export type IsApprovedResponse = ApiResponseData<boolean>
