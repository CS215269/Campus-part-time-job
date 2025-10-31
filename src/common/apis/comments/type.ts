export interface Comment {
  id: number
  jobId: number
  content: string
  replyToId: number | null
  userId: number
  userNickname: string
  userRole: "ROLE_STUDENT" | "ROLE_EMPLOYER" | "ROLE_ADMIN"
  isJobPublisher: boolean
  isJobParticipant: boolean
  createdAt: string
  updatedAt: string
  replies: Comment[]
  reactionStats: ReactionStats
  userReaction: string | null
}

export interface ReactionStats {
  HAPPY: number
  SAD: number
  ANGRY: number
  LOVE: number
  SURPRISED: number
  THUMBS_UP: number
  THUMBS_DOWN: number
}

export interface CommentCreateRequest {
  jobId: number
  content: string
  replyToId?: number
}

export interface CommentReactionRequest {
  reactionType: "HAPPY" | "SAD" | "ANGRY" | "LOVE" | "SURPRISED" | "THUMBS_UP" | "THUMBS_DOWN"
}

export interface ApiResponse<T = any> {
  code: number
  message: string
  data: T
}

export type CommentData = ApiResponseData<Comment>

export type CommentListResponse = ApiResponseData<{ total: number, comments: Comment[] }>
