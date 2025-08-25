import type * as Resume from "./type"
import { request } from "@/http/axios"

/** 获取简历列表 */
export function getResumeListApi() {
  return request<Resume.ResumeListResponse>({
    url: "resumes",
    method: "get"
  })
}

/** 获取默认简历 */
export function getDefaultResumeApi() {
  return request<Resume.ResumeResponse>({
    url: "resumes/default",
    method: "get"
  })
}

/** 获取简历详情 */
export function getResumeDetailApi(resumeId: number) {
  return request<Resume.ResumeResponse>({
    url: `resumes/${resumeId}`,
    method: "get"
  })
}

/** 创建简历 */
export function createResumeApi(data: Resume.ResumeCreateRequest) {
  return request<Resume.ResumeResponse>({
    url: "resumes",
    method: "post",
    data
  })
}

/** 更新简历 */
export function updateResumeApi(resumeId: number, data: Resume.ResumeUpdateRequest) {
  return request<Resume.ResumeResponse>({
    url: `resumes/${resumeId}`,
    method: "put",
    data
  })
}

/** 删除简历 */
export function deleteResumeApi(resumeId: number) {
  return request<Resume.ResumeDeleteResponse>({
    url: `resumes/${resumeId}`,
    method: "delete"
  })
}

/** 发布简历 */
export function publishResumeApi(resumeId: number) {
  return request<Resume.ResumeResponse>({
    url: `resumes/${resumeId}/publish`,
    method: "put"
  })
}

/** 取消发布简历 */
export function unpublishResumeApi(resumeId: number) {
  return request<Resume.ResumeResponse>({
    url: `resumes/${resumeId}/unpublish`,
    method: "put"
  })
}

/** 设置默认简历 */
export function setDefaultResumeApi(resumeId: number) {
  return request<Resume.ResumeResponse>({
    url: `resumes/${resumeId}/default`,
    method: "put"
  })
}
