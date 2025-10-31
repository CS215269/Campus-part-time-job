import type * as Comments from "./type"
import { request } from "@/http/axios"

/** 获取岗位评论列表 */
export function getJobCommentsApi(jobId: number) {
  return request<Comments.CommentListResponse>({
    url: `comments/job/${jobId}`,
    method: "get"
  })
}

/** 获取评论详情 */
export function getCommentByIdApi(commentId: number) {
  return request<Comments.CommentData>({
    url: `comments/${commentId}`,
    method: "get"
  })
}

/** 创建评论 */
export function createCommentApi(data: Comments.CommentCreateRequest) {
  return request<Comments.CommentData>({
    url: "comments",
    method: "post",
    data
  })
}

/** 更新评论 */
export function updateCommentApi(commentId: number, content: string) {
  return request<Comments.CommentData>({
    url: `comments/${commentId}`,
    method: "put",
    data: content
  })
}

/** 删除评论 */
export function deleteCommentApi(commentId: number) {
  return request<ApiResponseData<null>>({
    url: `comments/${commentId}`,
    method: "delete"
  })
}

/** 对评论表态 */
export function addCommentReactionApi(commentId: number, data: Comments.CommentReactionRequest) {
  return request<Comments.CommentData>({
    url: `comments/${commentId}/reactions`,
    method: "post",
    data
  })
}

/** 取消评论表态 */
export function removeCommentReactionApi(commentId: number) {
  return request<Comments.CommentData>({
    url: `comments/${commentId}/reactions`,
    method: "delete"
  })
}
