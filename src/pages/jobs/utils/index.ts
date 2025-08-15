import type { JobStatus, TagType } from "../types"

export function getStatusType(status: JobStatus): TagType {
  const map: Record<JobStatus, TagType> = {
    DRAFT: "info",
    PUBLISHED: "success",
    CLOSED: "warning",
    CANCELLED: "danger"
  }
  return map[status] || "info"
}

export function getStatusText(status: JobStatus): string {
  const map: Record<JobStatus, string> = {
    DRAFT: "草稿",
    PUBLISHED: "已发布",
    CLOSED: "已关闭",
    CANCELLED: "已取消"
  }
  return map[status] || status
}

export const jobCategories = [
  "技术类",
  "设计类",
  "运营类",
  "市场类",
  "行政类",
  "客服类",
  "其他"
] as const
