import type * as Profile from "./type"
import { request } from "@/http/axios"

/** 获取学生个人信息 */
export function getStudentProfileApi() {
  return request<Profile.StudentProfileResponseData>({
    url: "/profile/student",
    method: "get"
  })
}

/** 创建学生个人信息 */
export function createStudentProfileApi(data: Profile.StudentProfileRequestData) {
  return request<Profile.StudentProfileResponseData>({
    url: "/profile/student",
    method: "post",
    data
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

/** 创建用人单位个人信息 */
export function createEmployerProfileApi(data: Profile.EmployerProfileRequestData) {
  return request<Profile.EmployerProfileResponseData>({
    url: "/profile/employer",
    method: "post",
    data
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

/** 获取学生个人信息完善状态 */
export function getStudentProfileStatusApi() {
  return request<Profile.ProfileStatusResponseData>({
    url: "/profile/student/status",
    method: "get"
  })
}

/** 获取用人单位个人信息完善状态 */
export function getEmployerProfileStatusApi() {
  return request<Profile.ProfileStatusResponseData>({
    url: "profile/employer/status",
    method: "get"
  })
}

/** 获取个人信息完善状态 */
export function getProfileStatusApi() {
  return request<Profile.ProfileStatusResponseData>({
    url: "profile/status",
    method: "get"
  })
}

/** 获取实名认证状态 */
export function getRealNameVerificationApi() {
  return request<Profile.RealNameVerificationResponseData>({
    url: "verification/status",
    method: "get"
  })
}

/** 提交实名认证 */
export function submitRealNameVerificationApi(data: FormData) {
  return request<Profile.RealNameVerificationResponseData>({
    url: "verification/submit",
    method: "post",
    data,
    headers: {
      "Content-Type": "multipart/form-data"
    }
  })
}

/** 审核认证申请（管理员） */
export function reviewVerificationApi(verificationId: number, approved: boolean, reason?: string) {
  return request<Profile.RealNameVerificationResponseData>({
    url: `/api/verification/review/${verificationId}`,
    method: "post",
    params: {
      approved,
      reason: reason || undefined
    }
  })
}

/** 获取待审核申请（管理员） */
export function getPendingVerificationsApi() {
  return request<Profile.PendingVerificationsResponseData>({
    url: "/api/verification/pending",
    method: "get"
  })
}
