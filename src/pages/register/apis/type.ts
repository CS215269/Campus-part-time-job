/**
 * 注册请求体
 * @export
 * @interface RegisterRequest
 */
export interface RegisterRequest {
  /**
   * 用户名（学号/手机号/企业账号）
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
