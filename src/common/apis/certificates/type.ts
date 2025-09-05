export interface Certificate {
  id: number
  employerId: number
  certificateName: string
  certificateType: "BUSINESS_LICENSE" | "TAX_REGISTRATION" | "ORGANIZATION_CODE" | "UNIFIED_SOCIAL_CREDIT_CODE" | "OTHER"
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

/** 管理员批量审核资质证书的响应 */
export type BatchAuditResponse = ApiResponseData<number>
export type CertificatesResponse = ApiResponseData<Certificate[]>
export type CertificateResponse = ApiResponseData<Certificate>
export type AuditStatusResponse = ApiResponseData<AuditStatusResponseData>
export type IsApprovedResponse = ApiResponseData<boolean>
