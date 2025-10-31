// 基础API响应格式
export interface ApiResponseData<T> {
  code: number
  message: string
  data: T
}

// 分页响应格式
export interface PageResponse<T> {
  totalElements: number
  totalPages: number
  size: number
  content: T[]
  number: number
  first: boolean
  last: boolean
  numberOfElements: number
  empty: boolean
}

// 用户相关类型
export interface User {
  id: number
  username: string
  role: "ROLE_STUDENT" | "ROLE_EMPLOYER" | "ROLE_ADMIN" | "ROLE_SUPERADMIN"
  nickname?: string
  enabled: boolean
  createdAt?: string
  updatedAt?: string
}

export interface UserCreateRequest {
  username: string
  password: string
  role: "ROLE_STUDENT" | "ROLE_EMPLOYER" | "ROLE_ADMIN" | "ROLE_SUPERADMIN"
  nickname?: string
}

export interface UserUpdateRequest {
  nickname?: string
  password?: string
}

// 学生相关类型
export interface Student {
  id: number
  userId: number
  username: string
  role: "ROLE_STUDENT"
  fullName: string
  gender: "男" | "女"
  age: number
  major: string
  className: string
  phoneNumber: string
  isVerified: boolean
  createdAt?: string
  updatedAt?: string
}

export interface StudentCreateRequest {
  fullName: string
  gender: "男" | "女"
  age: number
  major: string
  className: string
  phoneNumber: string
  isVerified?: boolean
  userId?: number // 可选：关联现有用户ID
  username?: string // 可选：直接创建用户名
  password?: string // 可选：直接创建用户密码
}

export interface StudentUpdateRequest {
  fullName?: string
  gender?: "男" | "女"
  age?: number
  major?: string
  className?: string
  phoneNumber?: string
  isVerified?: boolean
}

// 企业相关类型
export interface Employer {
  id: number
  userId: number
  username: string
  role: "ROLE_EMPLOYER"
  name: string
  email: string
  phone: string
  address: string
  industry: string
  introduction: string
  website: string
  createdAt?: string
  updatedAt?: string
}

export interface EmployerCreateRequest {
  name: string
  email: string
  phone: string
  address: string
  industry: string
  introduction: string
  website: string
  userId: number
  username?: string
  password?: string
}

export interface EmployerUpdateRequest {
  name?: string
  email?: string
  phone?: string
  address?: string
  industry?: string
  introduction?: string
  website?: string
}

// 管理员相关类型
export interface Admin {
  id: number
  userId: number
  username: string
  name: string
  email: string
  phone?: string
  status: "ENABLED" | "DISABLED"
  remarks?: string
  createdAt?: string
  updatedAt?: string
}

export interface AdminCreateRequest {
  username: string
  password: string
  name: string
  email?: string
  phone: string
  remarks?: string
}

export interface AdminUpdateRequest {
  name?: string
  email?: string
  phone?: string
  remarks?: string
}

// 系统统计相关类型
export interface SystemStats {
  totalUsers: number
  studentCount: number
  employerCount: number
  adminCount: number
  verifiedStudentCount: number
}

// API响应类型
export type UserResponse = ApiResponseData<User>
export type UsersResponse = ApiResponseData<PageResponse<User>>
export type StudentResponse = ApiResponseData<Student>
export type StudentsResponse = ApiResponseData<PageResponse<Student>>
export type EmployerResponse = ApiResponseData<Employer>
export type EmployersResponse = ApiResponseData<PageResponse<Employer>>
export type AdminResponse = ApiResponseData<Admin>
export type AdminsResponse = ApiResponseData<PageResponse<Admin>>
export type SystemStatsResponse = ApiResponseData<SystemStats>
export type EmptyResponse = ApiResponseData<null>
