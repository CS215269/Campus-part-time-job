import type * as SuperAdmin from "./type"
import { request } from "@/http/axios"

// 系统统计API
export function getSystemStatsApi() {
  return request<SuperAdmin.SystemStatsResponse>({
    url: "admin/stats",
    method: "get"
  })
}

// 用户管理API
export function getUsersApi(params?: {
  page?: number
  size?: number
  username?: string
  role?: "ROLE_STUDENT" | "ROLE_EMPLOYER" | "ROLE_ADMIN"
}) {
  return request<SuperAdmin.UsersResponse>({
    url: "admin/users",
    method: "get",
    params
  })
}

export function getUserByIdApi(id: number) {
  return request<SuperAdmin.UserResponse>({
    url: `admin/users/${id}`,
    method: "get"
  })
}

export function createUserApi(data: SuperAdmin.UserCreateRequest) {
  return request<SuperAdmin.UserResponse>({
    url: "admin/users",
    method: "post",
    data
  })
}

export function updateUserApi(id: number, data: SuperAdmin.UserUpdateRequest) {
  return request<SuperAdmin.UserResponse>({
    url: `admin/users/${id}`,
    method: "put",
    data
  })
}

export function deleteUserApi(id: number) {
  return request<SuperAdmin.EmptyResponse>({
    url: `admin/users/${id}`,
    method: "delete"
  })
}

// 学生管理API
export function getStudentsApi(params?: {
  page?: number
  size?: number
  fullName?: string
  major?: string
}) {
  return request<SuperAdmin.StudentsResponse>({
    url: "admin/students",
    method: "get",
    params
  })
}

export function getStudentByIdApi(id: number) {
  return request<SuperAdmin.StudentResponse>({
    url: `admin/students/${id}`,
    method: "get"
  })
}

export function createStudentApi(data: SuperAdmin.StudentCreateRequest) {
  return request<SuperAdmin.StudentResponse>({
    url: "admin/students",
    method: "post",
    data
  })
}

export function updateStudentApi(id: number, data: SuperAdmin.StudentUpdateRequest) {
  return request<SuperAdmin.StudentResponse>({
    url: `admin/students/${id}`,
    method: "put",
    data
  })
}

export function deleteStudentApi(id: number) {
  return request<SuperAdmin.EmptyResponse>({
    url: `admin/students/${id}`,
    method: "delete"
  })
}

// 企业管理API
export function getEmployersApi(params?: {
  page?: number
  size?: number
  name?: string
}) {
  return request<SuperAdmin.EmployersResponse>({
    url: "admin/employers",
    method: "get",
    params
  })
}

export function getEmployerByIdApi(id: number) {
  return request<SuperAdmin.EmployerResponse>({
    url: `admin/employers/${id}`,
    method: "get"
  })
}

export function createEmployerApi(data: SuperAdmin.EmployerCreateRequest) {
  return request<SuperAdmin.EmployerResponse>({
    url: "admin/employers",
    method: "post",
    data
  })
}

export function updateEmployerApi(id: number, data: SuperAdmin.EmployerUpdateRequest) {
  return request<SuperAdmin.EmployerResponse>({
    url: `admin/employers/${id}`,
    method: "put",
    data
  })
}

export function deleteEmployerApi(id: number) {
  return request<SuperAdmin.EmptyResponse>({
    url: `admin/employers/${id}`,
    method: "delete"
  })
}

// 管理员管理API
export function getAdminsApi(params?: {
  page?: number
  size?: number
  name?: string
  status?: "ENABLED" | "DISABLED"
}) {
  return request<SuperAdmin.AdminsResponse>({
    url: "admin/admins",
    method: "get",
    params
  })
}

export function getAdminByIdApi(id: number) {
  return request<SuperAdmin.AdminResponse>({
    url: `admin/admins/${id}`,
    method: "get"
  })
}

export function createAdminApi(data: SuperAdmin.AdminCreateRequest) {
  return request<SuperAdmin.AdminResponse>({
    url: "admin/admins",
    method: "post",
    data
  })
}

export function updateAdminApi(id: number, data: SuperAdmin.AdminUpdateRequest) {
  return request<SuperAdmin.AdminResponse>({
    url: `admin/admins/${id}`,
    method: "put",
    data
  })
}

export function deleteAdminApi(id: number) {
  return request<SuperAdmin.EmptyResponse>({
    url: `admin/admins/${id}`,
    method: "delete"
  })
}
