<script lang="ts" setup>
import { onMounted, ref } from "vue"
import { getAuditStatsApi } from "@/pages/admin/apis"

const stats = ref({
  totalEmployers: 0,
  approvedEmployers: 0,
  pendingEmployers: 0,
  totalCertificates: 0,
  approvedCertificates: 0,
  pendingCertificates: 0
})

onMounted(async () => {
  try {
    const response = await getAuditStatsApi()
    if (response.code === 0) {
      stats.value = response.data
    }
  } catch (error) {
    console.error("获取审核统计失败:", error)
  }
})
</script>

<template>
  <div class="app-container admin-dashboard">
    <el-row :gutter="20">
      <el-col :span="6">
        <el-card class="stat-card">
          <div class="stat-content">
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
        <el-card class="stat-card">
          <div class="stat-content">
            <div class="stat-icon">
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
        <el-card class="stat-card">
          <div class="stat-content">
            <div class="stat-icon">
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
        <el-card class="stat-card">
          <div class="stat-content">
            <div class="stat-icon">
              <el-icon><Document /></el-icon>
            </div>
            <div class="stat-info">
              <div class="stat-number">
                {{ stats.totalCertificates }}
              </div>
              <div class="stat-label">
                资质证书总数
              </div>
            </div>
          </div>
        </el-card>
      </el-col>
    </el-row>

    <el-row :gutter="20" style="margin-top: 20px;">
      <el-col :span="16">
        <el-card>
          <template #header>
            <div class="card-header">
              <span>审核统计概览</span>
            </div>
          </template>
          <div class="stats-overview">
            <div class="stat-item">
              <div class="stat-title">
                资质证书审核
              </div>
              <div class="stat-data">
                <div class="stat-row">
                  <span class="label">已审核：</span>
                  <span class="value approved">{{ stats.approvedCertificates }}</span>
                </div>
                <div class="stat-row">
                  <span class="label">待审核：</span>
                  <span class="value pending">{{ stats.pendingCertificates }}</span>
                </div>
              </div>
            </div>
            <div class="stat-item">
              <div class="stat-title">
                企业审核
              </div>
              <div class="stat-data">
                <div class="stat-row">
                  <span class="label">已审核：</span>
                  <span class="value approved">{{ stats.approvedEmployers }}</span>
                </div>
                <div class="stat-row">
                  <span class="label">待审核：</span>
                  <span class="value pending">{{ stats.pendingEmployers }}</span>
                </div>
              </div>
            </div>
          </div>
        </el-card>
      </el-col>
      <el-col :span="8">
        <el-card>
          <template #header>
            <span>快速操作</span>
          </template>
          <div class="quick-actions">
            <el-button
              type="primary"
              style="width: 100%; margin-bottom: 10px;"
              data-testid="admin-certificates-audit"
              @click="$router.push('/admin/certificates')"
            >
              <el-icon><Document /></el-icon>
              企业资质审核
            </el-button>
            <el-button
              type="success"
              style="width: 100%; margin-bottom: 10px;"
              data-testid="admin-audit-history"
              @click="$router.push('/admin/audit-history')"
            >
              <el-icon><Timer /></el-icon>
              审核历史记录
            </el-button>
            <el-button
              type="info"
              style="width: 100%;"
              data-testid="admin-detailed-stats"
              @click="$router.push('/admin/stats')"
            >
              <el-icon><PieChart /></el-icon>
              详细统计
            </el-button>
          </div>
        </el-card>
      </el-col>
    </el-row>
  </div>
</template>

<style lang="scss" scoped>
.admin-dashboard {
  .stat-card {
    .stat-content {
      display: flex;
      align-items: center;
      gap: 15px;

      .stat-icon {
        font-size: 24px;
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
  }

  .card-header {
    display: flex;
    justify-content: space-between;
    align-items: center;
  }

  .stats-overview {
    display: flex;
    gap: 20px;

    .stat-item {
      flex: 1;
      padding: 20px;
      background: var(--el-fill-color-lighter);
      border-radius: 8px;

      .stat-title {
        font-size: 16px;
        font-weight: bold;
        margin-bottom: 15px;
        color: var(--el-text-color-primary);
      }

      .stat-data {
        .stat-row {
          display: flex;
          justify-content: space-between;
          align-items: center;
          margin-bottom: 10px;

          &:last-child {
            margin-bottom: 0;
          }

          .label {
            font-size: 14px;
            color: var(--el-text-color-regular);
          }

          .value {
            font-size: 16px;
            font-weight: bold;

            &.approved {
              color: var(--el-color-success);
            }

            &.pending {
              color: var(--el-color-warning);
            }
          }
        }
      }
    }
  }

  .quick-actions {
    .el-button {
      display: flex;
      align-items: center;
      justify-content: center;
      gap: 8px;
    }
  }
}
</style>
