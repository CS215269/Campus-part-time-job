import type * as Profile from "./type"
import { request } from "@/http/axios"

/** 获取学生信息完善状态 */
export function getStudentProfileStatusApi() {
  return request<Profile.ProfileStatusResponse>({
    url: "profile/student/status",
    method: "get"
  })
}

/** 获取已发布的岗位列表 */
export function getPublishedJobsApi() {
  return request<Profile.JobsResponse>({
    url: "jobs/published",
    method: "get"
  })
}

/** 获取企业信息完善状态 */
export function getEmployerProfileStatusApi() {
  return request<Profile.ProfileStatusResponse>({
    url: "profile/employer/status",
    method: "get"
  })
}

/** 获取企业岗位列表 */
export function getEmployerJobsApi() {
  return request<Profile.JobsResponse>({
    url: "jobs/employer",
    method: "get"
  })
}
