import type * as Register from "./type"
import { request } from "@/http/axios"

/** 获取图片验证码 */
export function getCaptchaApi() {
  return request<Register.CaptchaResponseData>({
    url: "auth/img-code",
    method: "get"
  })
}

export function registerApi(data: Register.RegisterRequest) {
  return request<Register.RegisterResponse>({
    url: "/auth/register",
    method: "post",
    data
  })
}
