export interface RealNameVerificationRequestData {
  /** 真实姓名 */
  realName?: string
  /** 身份证号 */
  idCardNumber?: string
  /** 身份证正面照片 */
  frontPhotoUrl?: string
  /** 身份证背面照片 */
  backPhotoUrl?: string
}

/**
 * 响应数据
 *
 * 实名认证响应数据
 */
export interface RealNameVerificationResponse {
  /**
   * 身份证背面照片URL
   */
  backPhotoUrl?: string
  /**
   * 创建时间
   */
  createdAt?: string
  /**
   * 身份证正面照片URL
   */
  frontPhotoUrl?: string
  /**
   * 认证ID
   */
  id?: number
  /**
   * 拒绝原因
   */
  rejectionReason?: string
  /**
   * 认证状态
   */
  status?: string
  /**
   * 学生ID
   */
  studentId?: number
  /**
   * 认证时间
   */
  verifiedAt?: string
}

export interface StudentProfileRequestData {
  /** 学生姓名 */
  fullName: string
  /** 学生性别 */
  gender: string
  /** 学生年龄 */
  age: number
  /** 学生专业 */
  major: string
  /** 学生班级 */
  className: string
  /** 学生手机号 */
  phoneNumber: string
}

export interface EmployerProfileRequestData {
  /** 企业名称 */
  name: string
  /** 企业邮箱 */
  email: string
  /** 企业电话 */
  phone: string
  /** 企业地址 */
  address: string
  /** 所属行业 */
  industry: string
  /** 企业介绍 */
  introduction: string
  /** 官方网站 */
  website: string
}

export interface StudentProfileResponse {
  /** 学生ID */
  id?: number
  /** 用户ID */
  userId?: number
  /** 学生姓名 */
  fullName?: string
  /** 学生性别 */
  gender?: string
  /** 学生年龄 */
  age?: number
  /** 学生专业 */
  major?: string
  /** 学生班级 */
  className?: string
  /** 学生手机号 */
  phoneNumber?: string
  /** 是否已完善信息 */
  profileCompleted?: boolean
}

export interface EmployerProfileResponse {
  /** 企业ID */
  id?: number
  /** 用户ID */
  userId?: number
  /** 企业名称 */
  name?: string
  /** 企业邮箱 */
  email?: string
  /** 企业电话 */
  phone?: string
  /** 企业地址 */
  address?: string
  /** 所属行业 */
  industry?: string
  /** 企业介绍 */
  introduction?: string
  /** 官方网站 */
  website?: string
  /** 是否已完善信息 */
  profileCompleted?: boolean
}

export interface ProfileStatusResponse {
  /** 是否已完善信息 */
  profileCompleted?: boolean
}

export interface ApiResponseData<T = any> {
  /** 响应状态码 */
  code: number
  /** 响应消息 */
  message?: string
  /** 响应数据 */
  data?: T
}

export type StudentProfileResponseData = ApiResponseData<StudentProfileResponse>
export type EmployerProfileResponseData = ApiResponseData<EmployerProfileResponse>
export type ProfileStatusResponseData = ApiResponseData<ProfileStatusResponse>
export type RealNameVerificationResponseData = ApiResponseData<RealNameVerificationResponse>
export type PendingVerificationsResponseData = ApiResponseData<RealNameVerificationResponse[]>
