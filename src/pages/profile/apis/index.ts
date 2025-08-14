import type * as Profile from "./type"
import { request } from "@/http/axios"

/** 获取学生个人信息 */
export function getStudentProfileApi() {
  return request<Profile.StudentProfileResponseData>({
    url: "/profile/student",
    method: "get"
  })
}

/** 更新学生个人信息 */
export function updateStudentProfileApi(data: Profile.StudentProfileRequestData) {
  return request<Profile.StudentProfileResponseData>({
    url: "/profile/student",
    method: "put",
    data
  })
}

/** 获取用人单位个人信息 */
export function getEmployerProfileApi() {
  return request<Profile.EmployerProfileResponseData>({
    url: "/profile/employer",
    method: "get"
  })
}

/** 更新用人单位个人信息 */
export function updateEmployerProfileApi(data: Profile.EmployerProfileRequestData) {
  return request<Profile.EmployerProfileResponseData>({
    url: "/profile/employer",
    method: "put",
    data
  })
}

/** 获取个人信息完善状态 */
export function getProfileStatusApi() {
  return request<Profile.ProfileStatusResponseData>({
    url: "/profile/status",
    method: "get"
  })
}
