import type * as Application from "./type"
import { request } from "@/http/axios"

/** 获取用人单位收到的申请列表 */
export function getEmployerApplicationsApi(params?: { status?: string }) {
  return request<Application.ApplicationList>({
    url: "applications/employer",
    method: "get",
    params
  })
}

/** 获取申请详情 */
export function getApplicationDetailApi(applicationId: number) {
  return request<Application.ApplicationDetail>({
    url: `applications/${applicationId}`,
    method: "get"
  })
}

/** 更新申请状态（审核） */
export function updateApplicationStatusApi(applicationId: number, data: Application.StatusUpdateRequest) {
  return request<Application.ApplicationDetail>({
    url: `applications/${applicationId}/status`,
    method: "put",
    data
  })
}

/** 统计用人单位收到的申请数量 */
export function countEmployerApplicationsApi() {
  return request<ApiResponseData<{ count: number }>>({
    url: "applications/employer/count",
    method: "get"
  })
}
