export interface ApiResponse<T = any> {
  code: number
  message: string
  data: T
}

export interface CurrentUserData {
  id: number
  username: string
  nickname: string
  role: string
  roles: string[]
}

export type CurrentUserResponseData = ApiResponse<CurrentUserData>
