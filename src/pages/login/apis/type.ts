export interface LoginRequestData {
  /** admin 或 editor */
  username: string
  /** 密码 */
  password: string
  /** 验证码 */
  code?: string
}

export interface LoginResponseInfo {
  accessToken: string
  tokenType: "Bearer"
  username: string
  role: string
  nickname: string
}

export type CaptchaResponseData = ApiResponseData<string>

export type LoginResponseData = ApiResponseData<LoginResponseInfo>
