export interface AuditStatsResponseData {
  totalEmployers: number
  approvedEmployers: number
  pendingEmployers: number
  totalCertificates: number
  approvedCertificates: number
  pendingCertificates: number
}

export interface CertificateAuditRequest {
  auditStatus: "APPROVED" | "REJECTED"
  auditComment?: string
  revokeApproved?: boolean
}

export interface Certificate {
  certificateId: number
  employerId: number
  companyName: string
  certificateName: string
  certificateType: "BUSINESS_LICENSE" | "TAX_REGISTRATION" | "ORGANIZATION_CODE" | "UNIFIED_SOCIAL_CREDIT_CODE" | "OTHER"
  auditStatus: "PENDING" | "APPROVED" | "REJECTED" | "REVOKED"
  filePath?: string
  description?: string
  auditComment?: string
  createdAt?: string
  updatedAt?: string
}

export interface AuditHistory {
  historyId: number
  certificateId: number
  employerId: number
  companyName: string
  certificateName: string
  fromStatus: string
  toStatus: string
  adminId: number
  adminName: string
  auditComment?: string
  createdAt?: string
}
/** 审核状态枚举类型 */
export type AuditStatusKey = "PENDING" | "APPROVED" | "REJECTED" | "REVOKED"

/** 管理员审核企业的资质证书的响应 */
export interface AuditResponse {
  certificateId: number
  auditStatus: AuditStatusKey
  auditComment: string | null
}

export type AuditStatsResponse = ApiResponseData<AuditStatsResponseData>
export type CertificatesResponse = ApiResponseData<Certificate[]>
export type AuditHistoryResponse = ApiResponseData<AuditHistory[]>
export type AuditResponseData = ApiResponseData<AuditResponse>
