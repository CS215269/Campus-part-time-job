import type {
  ApiResponse,
  JobApplicationRequest,
  JobApplicationResponse,
  JobCreateRequest,
  JobDetail,
  JobListQuery
} from "../types"
import { request } from "@/http/axios"

/** 获取企业岗位列表 */
export function getEmployerJobsApi(params?: JobListQuery) {
  return request<ApiResponse<JobDetail[]>>({
    url: `/jobs/employer${params?.status ? `?status=${params.status}` : ""}`,
    method: "get"
  })
}

/** 获取岗位详情 */
export function getJobDetailApi(id: number) {
  return request<ApiResponse<JobDetail>>({
    url: `/jobs/${id}`,
    method: "get"
  })
}

/** 创建岗位 */
export function createJobApi(data: JobCreateRequest) {
  return request<ApiResponse<JobDetail>>({
    url: "/jobs",
    method: "post",
    data
  })
}

/** 更新岗位 */
export function updateJobApi(id: number, data: JobCreateRequest) {
  return request<ApiResponse<JobDetail>>({
    url: `/jobs/${id}`,
    method: "put",
    data
  })
}

/** 删除岗位 */
export function deleteJobApi(id: number) {
  return request<ApiResponse>({
    url: `/jobs/${id}`,
    method: "delete"
  })
}

/** 发布岗位 */
export function publishJobApi(id: number) {
  return request<ApiResponse>({
    url: `/jobs/${id}/publish`,
    method: "post"
  })
}

/** 获取已发布岗位列表（学生端） */
export function getPublishedJobsApi() {
  return request<ApiResponse<JobDetail[]>>({
    url: "jobs/published",
    method: "get"
  })
}

// 申请相关API
/** 申请岗位 */
export function applyForJobApi(data: JobApplicationRequest) {
  return request<ApiResponse<JobApplicationResponse>>({
    url: "applications",
    method: "post",
    data
  })
}

/** 获取学生申请记录 */
export function getStudentApplicationsApi(status?: string) {
  return request<ApiResponse<JobApplicationResponse[]>>({
    url: `applications/student${status ? `?status=${status}` : ""}`,
    method: "get"
  })
}

/** 获取申请详情 */
export function getApplicationByIdApi(applicationId: number) {
  return request<ApiResponse<JobApplicationResponse>>({
    url: `applications/${applicationId}`,
    method: "get"
  })
}

/** 放弃申请 */
export function withdrawApplicationApi(applicationId: number, reason: string) {
  return request<ApiResponse<JobApplicationResponse>>({
    url: `applications/${applicationId}/withdraw`,
    method: "post",
    params: { reason }
  })
}

/** 统计学生申请数量 */
export function countStudentApplicationsApi() {
  return request<ApiResponse<{ count: number }>>({
    url: "applications/student/count",
    method: "get"
  })
}
