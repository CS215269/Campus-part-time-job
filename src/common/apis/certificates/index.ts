import type * as Certificates from "./type"
import { request } from "@/http/axios"

/** 用人单位获取资质证书列表 */
export function getCertificatesApi() {
  return request<Certificates.CertificatesResponse>({
    url: "employer/certificates",
    method: "get"
  })
}

/** 用人单位提交资质证书 */
export function submitCertificateApi(
  certificateName: string,
  certificateType: string,
  description?: string,
  file?: File
) {
  const formData = new FormData()
  if (file) {
    formData.append("file", file)
  }

  return request<Certificates.CertificateResponse>({
    url: `employer/certificates?certificateName`,
    method: "post",
    data: formData,
    params: { certificateName, certificateType, description },
    headers: {
      "Content-Type": "multipart/form-data"
    }
  })
}

/** 用人单位更新资质证书 */
export function updateCertificateApi(
  certificateId: number,
  certificateName: string,
  certificateType: string,
  description?: string,
  file?: File
) {
  const formData = new FormData()
  if (file) {
    formData.append("file", file)
  }

  return request<Certificates.CertificateResponse>({
    url: `employer/certificates/${certificateId}}`,
    method: "put",
    data: formData,
    params: { certificateName, certificateType, description },
    headers: {
      "Content-Type": "multipart/form-data"
    }
  })
}

/** 用人单位删除资质证书 */
export function deleteCertificateApi(certificateId: number) {
  return request<ApiResponseData<null>>({
    url: `employer/certificates/${certificateId}`,
    method: "delete"
  })
}

/** 用人单位检查是否通过资质审核 */
export function isCertificateApprovedApi() {
  return request<Certificates.IsApprovedResponse>({
    url: "employer/certificates/is-approved",
    method: "get"
  })
}

/** 用人单位获取资质审核状态 */
export function getAuditStatusApi() {
  return request<Certificates.AuditStatusResponse>({
    url: "employer/certificates/audit-status",
    method: "get"
  })
}

/** 管理员审核资质证书 */
export function auditCertificateApi(certificateId: number, data: Certificates.CertificateAuditRequest) {
  return request<Certificates.CertificateResponse>({
    url: `admin/audit/certificates/${certificateId}/audit`,
    method: "put",
    data
  })
}

/** 管理员批量审核资质证书 */
export function batchAuditCertificatesApi(
  certificateIds: number[],
  auditStatus: "APPROVED" | "REJECTED",
  auditComment?: string
) {
  return request<Certificates.BatchAuditResponse>({
    url: `admin/audit/certificates/batch-audit`,
    method: "put",
    params: { auditStatus, auditComment },
    data: certificateIds
  })
}
