import type * as Register from "./type"
import { request } from "@/http/axios"

export function registerApi(data: Register.RegisterRequest) {
  return request<Register.RegisterResponse>({
    url: "/auth/register",
    method: "post",
    data
  })
}
