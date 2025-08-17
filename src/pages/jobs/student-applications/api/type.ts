/** 申请状态枚举 */
export enum ApplicationStatus {
  APPLIED = "APPLIED", // 已申请
  VIEWED = "VIEWED", // 已查看
  INTERVIEW_INVITED = "INTERVIEW_INVITED", // 已邀请面试
  HIRED = "HIRED", // 已录用
  REJECTED = "REJECTED", // 已拒绝
  WITHDRAWN = "WITHDRAWN", // 已撤回
  CANCELLED = "CANCELLED" // 已取消
}

/** 申请列表项 */
export interface ApplicationListItemData {
  id: number
  jobId: number
  jobTitle: string
  employerName: string
  status: ApplicationStatus
  applicationNote: string
  applicationTime: string
  viewedTime: string | null
  interviewTime: string | null
  hiredTime: string | null
  employerFeedback: string | null
  withdrawnTime: string | null
  withdrawalReason: string | null
}

/** 申请详情 */
export interface ApplicationDetail {
  id: number
  jobId: number
  jobTitle: string
  employerName: string
  status: ApplicationStatus
  applicationNote: string
  applicationTime: string
  viewedTime: string | null
  interviewTime: string | null
  hiredTime: string | null
  employerFeedback: string | null
  withdrawnTime: string | null
  withdrawalReason: string | null
  // 扩展字段 - 学生信息
  studentInfo?: {
    id: number
    name: string
    studentId: string
    major: string
    grade: string
    phone: string
    email: string
    avatar?: string
    resumeUrl?: string
  }
}

/** 状态更新请求 */
export interface StatusUpdateRequest {
  status: ApplicationStatus
  feedback?: string
  withdrawalReason?: string
  interviewTime?: string
}

type ElTagType = "primary" | "success" | "warning" | "info" | "danger"

/** 申请状态选项 */
export interface StatusOption {
  label: string
  value: ApplicationStatus
  color_type: ElTagType
}
/** 申请状态映射 */
export const STATUS_OPTIONS: StatusOption[] = [
  { label: "已申请", value: ApplicationStatus.APPLIED, color_type: "primary" },
  { label: "已查看", value: ApplicationStatus.VIEWED, color_type: "success" },
  { label: "已邀请面试", value: ApplicationStatus.INTERVIEW_INVITED, color_type: "warning" },
  { label: "已录用", value: ApplicationStatus.HIRED, color_type: "success" },
  { label: "已拒绝", value: ApplicationStatus.REJECTED, color_type: "danger" },
  { label: "已撤回", value: ApplicationStatus.WITHDRAWN, color_type: "info" },
  { label: "已取消", value: ApplicationStatus.CANCELLED, color_type: "info" }
]
export type ApplicationList = ApiResponseData<ApplicationListItemData[]>
