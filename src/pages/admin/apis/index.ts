import type * as Admin from "./type"
import { request } from "@/http/axios"

/** 获取审核统计 */
export function getAuditStatsApi() {
  return request<Admin.AuditStatsResponse>({
    url: "admin/audit/audit-stats",
    method: "get"
  })
}

/** 获取待审核资质证书 */
export function getPendingCertificatesApi(params?: {
  auditStatus?: "PENDING" | "APPROVED" | "REJECTED" | "REVOKED"
  certificateType?: string
  companyName?: string
}) {
  return request<Admin.CertificatesResponse>({
    url: "admin/audit/certificates/pending",
    method: "get",
    params
  })
}

/** 获取证书详情 */
export function getCertificateByIdApi(certificateId: number) {
  return request<ApiResponseData<Admin.Certificate>>({
    url: `admin/audit/certificates/${certificateId}`,
    method: "get"
  })
}

/** 审核资质证书 */
export function auditCertificateApi(certificateId: number, data: Admin.CertificateAuditRequest) {
  return request<Admin.AuditResponseData>({
    url: `admin/audit/certificates/${certificateId}/audit`,
    method: "put",
    data
  })
}

/** 批量审核资质证书 */
export function batchAuditCertificatesApi(
  certificateIds: number[],
  auditStatus: "APPROVED" | "REJECTED",
  auditComment?: string
) {
  return request<ApiResponseData<number>>({
    url: "admin/audit/certificates/batch-audit",
    method: "put",
    params: { auditStatus, auditComment },
    data: certificateIds
  })
}

/** 获取审核历史记录 */
export function getAuditHistoryApi(params?: {
  certificateId?: number
  employerId?: number
  adminId?: number
  toStatus?: "PENDING" | "APPROVED" | "REJECTED" | "REVOKED"
  limit?: number
}) {
  return request<Admin.AuditHistoryResponse>({
    url: "admin/audit/audit-history",
    method: "get",
    params
  })
}

/** 获取证书审核历史 */
export function getCertificateAuditHistoryApi(certificateId: number) {
  return request<Admin.AuditHistoryResponse>({
    url: `admin/audit/certificates/${certificateId}/audit-history`,
    method: "get"
  })
}
