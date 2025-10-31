/**
 * 注册请求体
 * @export
 * @interface RegisterRequest
 */
export interface RegisterRequest {
  /**
   * 用户名（学生为学号，管理员为手机号，企业为自定义账号）
   * @type {string}
   * @memberof RegisterRequest
   */
  username: string
  /**
   * 登录密码（至少6位）
   * @type {string}
   * @memberof RegisterRequest
   */
  password: string
  /**
   * 用户昵称
   * @type {string}
   * @memberof RegisterRequest
   */
  nickname?: string
  /**
   * 用户角色
   * @type {string}
   * @memberof RegisterRequest
   */
  role: typeof RegisterRequestRoleEnum[keyof typeof RegisterRequestRoleEnum]
  /**
   * 图片验证码
   * @type {string}
   * @memberof RegisterRequest
   */
  code: string
  /**
   * 学生姓名（仅学生角色可选，登录后可完善）
   * @type {string}
   * @memberof RegisterRequest
   */
  studentName?: string
  /**
   * 学生性别（仅学生角色可选，登录后可完善）
   * @type {string}
   * @memberof RegisterRequest
   */
  studentGender?: string
  /**
   * 学生年龄（仅学生角色可选，登录后可完善）
   * @type {number}
   * @memberof RegisterRequest
   */
  studentAge?: number
  /**
   * 学生专业（仅学生角色可选，登录后可完善）
   * @type {string}
   * @memberof RegisterRequest
   */
  studentMajor?: string
  /**
   * 学生班级（仅学生角色可选，登录后可完善）
   * @type {string}
   * @memberof RegisterRequest
   */
  studentClassName?: string
  /**
   * 学生手机号（仅学生角色可选，登录后可完善）
   * @type {string}
   * @memberof RegisterRequest
   */
  studentPhone?: string
  /**
   * 企业名称（仅企业角色可选，登录后可完善）
   * @type {string}
   * @memberof RegisterRequest
   */
  companyName?: string
  /**
   * 企业邮箱（仅企业角色可选，登录后可完善）
   * @type {string}
   * @memberof RegisterRequest
   */
  companyEmail?: string
}

export const RegisterRequestRoleEnum = {
  RoleStudent: "ROLE_STUDENT",
  RoleEmployer: "ROLE_EMPLOYER",
  RoleAdmin: "ROLE_ADMIN"
} as const

export interface CaptchaData {
  /** 验证码图片URL */
  fileName: string
}

export interface RegisterResponseData {
  accessToken: string
  tokenType: "Bearer"
  username: string
  role: typeof RegisterRequestRoleEnum[keyof typeof RegisterRequestRoleEnum]
  nickname: null

}

export type CaptchaResponseData = ApiResponseData<string>

export type RegisterResponse = ApiResponseData<RegisterResponseData>
