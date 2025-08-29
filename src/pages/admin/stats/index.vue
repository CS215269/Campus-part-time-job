<script lang="ts" setup>
import type { AuditHistory, AuditStatsResponseData } from "@/pages/admin/apis/type"
import { ElMessage } from "element-plus"
import { onMounted, ref } from "vue"
import { getAuditHistoryApi, getAuditStatsApi } from "@/pages/admin/apis"

const loading = ref(false)
const stats = ref<AuditStatsResponseData>({
  totalEmployers: 0,
  approvedEmployers: 0,
  pendingEmployers: 0,
  totalCertificates: 0,
  approvedCertificates: 0,
  pendingCertificates: 0
})

const recentAuditHistory = ref<AuditHistory[]>([])

async function loadStats() {
  loading.value = true
  try {
    const response = await getAuditStatsApi()
    if (response.code === 0) {
      stats.value = response.data
    } else {
      ElMessage.error(response.message || "获取统计数据失败")
    }
  } catch (error) {
    console.error("获取统计数据失败:", error)
    ElMessage.error("获取统计数据失败")
  } finally {
    loading.value = false
  }
}

async function loadRecentHistory() {
  try {
    const response = await getAuditHistoryApi({ limit: 10 })
    if (response.code === 0) {
      recentAuditHistory.value = response.data
    }
  } catch (error) {
    console.error("获取最近审核历史失败:", error)
  }
}

function getStatusTagType(status: string) {
  switch (status) {
    case "PENDING": return "warning"
    case "APPROVED": return "success"
    case "REJECTED": return "danger"
    case "REVOKED": return "info"
    default: return "info"
  }
}

function getStatusText(status: string) {
  switch (status) {
    case "PENDING": return "待审核"
    case "APPROVED": return "已通过"
    case "REJECTED": return "已拒绝"
    case "REVOKED": return "已撤销"
    default: return "未知"
  }
}

function getEmployerApprovalRate() {
  if (stats.value.totalEmployers === 0) return 0
  return Math.round((stats.value.approvedEmployers / stats.value.totalEmployers) * 100)
}

function getCertificateApprovalRate() {
  if (stats.value.totalCertificates === 0) return 0
  return Math.round((stats.value.approvedCertificates / stats.value.totalCertificates) * 100)
}

onMounted(() => {
  loadStats()
  loadRecentHistory()
})
</script>

<template>
  <div class="app-container admin-stats">
    <!-- 统计概览 -->
    <el-row :gutter="20" style="margin-bottom: 20px;">
      <el-col :span="6">
        <el-card>
          <div class="stat-card">
            <div class="stat-icon">
              <el-icon><OfficeBuilding /></el-icon>
            </div>
            <div class="stat-info">
              <div class="stat-number">
                {{ stats.totalEmployers }}
              </div>
              <div class="stat-label">
                企业总数
              </div>
            </div>
          </div>
        </el-card>
      </el-col>
      <el-col :span="6">
        <el-card>
          <div class="stat-card">
            <div class="stat-icon success">
              <el-icon><SuccessFilled /></el-icon>
            </div>
            <div class="stat-info">
              <div class="stat-number">
                {{ stats.approvedEmployers }}
              </div>
              <div class="stat-label">
                已审核企业
              </div>
            </div>
          </div>
        </el-card>
      </el-col>
      <el-col :span="6">
        <el-card>
          <div class="stat-card">
            <div class="stat-icon warning">
              <el-icon><Clock /></el-icon>
            </div>
            <div class="stat-info">
              <div class="stat-number">
                {{ stats.pendingEmployers }}
              </div>
              <div class="stat-label">
                待审核企业
              </div>
            </div>
          </div>
        </el-card>
      </el-col>
      <el-col :span="6">
        <el-card>
          <div class="stat-card">
            <div class="stat-rate">
              {{ getEmployerApprovalRate() }}%
            </div>
            <div class="stat-info">
              <div class="stat-label">
                企业审核通过率
              </div>
            </div>
          </div>
        </el-card>
      </el-col>
    </el-row>

    <!-- 证书统计 -->
    <el-row :gutter="20" style="margin-bottom: 20px;">
      <el-col :span="6">
        <el-card>
          <div class="stat-card">
            <div class="stat-icon">
              <el-icon><Document /></el-icon>
            </div>
            <div class="stat-info">
              <div class="stat-number">
                {{ stats.totalCertificates }}
              </div>
              <div class="stat-label">
                证书总数
              </div>
            </div>
          </div>
        </el-card>
      </el-col>
      <el-col :span="6">
        <el-card>
          <div class="stat-card">
            <div class="stat-icon success">
              <el-icon><CircleCheck /></el-icon>
            </div>
            <div class="stat-info">
              <div class="stat-number">
                {{ stats.approvedCertificates }}
              </div>
              <div class="stat-label">
                已审核证书
              </div>
            </div>
          </div>
        </el-card>
      </el-col>
      <el-col :span="6">
        <el-card>
          <div class="stat-card">
            <div class="stat-icon warning">
              <el-icon><Clock /></el-icon>
            </div>
            <div class="stat-info">
              <div class="stat-number">
                {{ stats.pendingCertificates }}
              </div>
              <div class="stat-label">
                待审核证书
              </div>
            </div>
          </div>
        </el-card>
      </el-col>
      <el-col :span="6">
        <el-card>
          <div class="stat-card">
            <div class="stat-rate">
              {{ getCertificateApprovalRate() }}%
            </div>
            <div class="stat-info">
              <div class="stat-label">
                证书审核通过率
              </div>
            </div>
          </div>
        </el-card>
      </el-col>
    </el-row>

    <!-- 详细统计 -->
    <el-row :gutter="20">
      <el-col :span="12">
        <el-card>
          <template #header>
            <span>企业审核统计</span>
          </template>
          <div class="stats-detail">
            <div class="stats-item">
              <div class="stats-title">
                企业总数
              </div>
              <div class="stats-value">
                {{ stats.totalEmployers }}
              </div>
            </div>
            <div class="stats-item">
              <div class="stats-title">
                已审核企业
              </div>
              <div class="stats-value success">
                {{ stats.approvedEmployers }}
              </div>
            </div>
            <div class="stats-item">
              <div class="stats-title">
                待审核企业
              </div>
              <div class="stats-value warning">
                {{ stats.pendingEmployers }}
              </div>
            </div>
            <div class="stats-item">
              <div class="stats-title">
                审核通过率
              </div>
              <div class="stats-value">
                {{ getEmployerApprovalRate() }}%
              </div>
            </div>
          </div>
        </el-card>
      </el-col>
      <el-col :span="12">
        <el-card>
          <template #header>
            <span>证书审核统计</span>
          </template>
          <div class="stats-detail">
            <div class="stats-item">
              <div class="stats-title">
                证书总数
              </div>
              <div class="stats-value">
                {{ stats.totalCertificates }}
              </div>
            </div>
            <div class="stats-item">
              <div class="stats-title">
                已审核证书
              </div>
              <div class="stats-value success">
                {{ stats.approvedCertificates }}
              </div>
            </div>
            <div class="stats-item">
              <div class="stats-title">
                待审核证书
              </div>
              <div class="stats-value warning">
                {{ stats.pendingCertificates }}
              </div>
            </div>
            <div class="stats-item">
              <div class="stats-title">
                审核通过率
              </div>
              <div class="stats-value">
                {{ getCertificateApprovalRate() }}%
              </div>
            </div>
          </div>
        </el-card>
      </el-col>
    </el-row>

    <!-- 最近审核记录 -->
    <el-card style="margin-top: 20px;">
      <template #header>
        <span>最近审核记录</span>
      </template>
      <el-table :data="recentAuditHistory" style="width: 100%">
        <el-table-column prop="companyName" label="企业名称" min-width="150" />
        <el-table-column prop="certificateName" label="证书名称" min-width="120" />
        <el-table-column prop="fromStatus" label="原状态" width="100">
          <template #default="{ row }">
            <el-tag :type="getStatusTagType(row.fromStatus)">
              {{ getStatusText(row.fromStatus) }}
            </el-tag>
          </template>
        </el-table-column>
        <el-table-column prop="toStatus" label="新状态" width="100">
          <template #default="{ row }">
            <el-tag :type="getStatusTagType(row.toStatus)">
              {{ getStatusText(row.toStatus) }}
            </el-tag>
          </template>
        </el-table-column>
        <el-table-column prop="adminName" label="审核管理员" width="120" />
        <el-table-column prop="createdAt" label="审核时间" width="180" />
      </el-table>

      <div v-if="recentAuditHistory.length === 0" class="empty-state">
        <el-empty description="暂无审核记录" />
      </div>
    </el-card>
  </div>
</template>

<style lang="scss" scoped>
.admin-stats {
  .stat-card {
    display: flex;
    align-items: center;
    gap: 15px;

    .stat-icon {
      font-size: 24px;
      color: var(--el-color-primary);

      &.success {
        color: var(--el-color-success);
      }

      &.warning {
        color: var(--el-color-warning);
      }
    }

    .stat-rate {
      font-size: 24px;
      font-weight: bold;
      color: var(--el-color-primary);
    }

    .stat-info {
      .stat-number {
        font-size: 24px;
        font-weight: bold;
        color: var(--el-text-color-primary);
      }

      .stat-label {
        font-size: 14px;
        color: var(--el-text-color-secondary);
      }
    }
  }

  .stats-detail {
    .stats-item {
      display: flex;
      justify-content: space-between;
      align-items: center;
      padding: 12px 0;
      border-bottom: 1px solid var(--el-border-color-lighter);

      &:last-child {
        border-bottom: none;
      }

      .stats-title {
        font-size: 14px;
        color: var(--el-text-color-regular);
      }

      .stats-value {
        font-size: 16px;
        font-weight: bold;
        color: var(--el-text-color-primary);

        &.success {
          color: var(--el-color-success);
        }

        &.warning {
          color: var(--el-color-warning);
        }
      }
    }
  }

  .empty-state {
    text-align: center;
    padding: 40px 0;
  }
}
</style>
