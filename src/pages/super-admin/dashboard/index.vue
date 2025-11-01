<script lang="ts" setup>
import type { SystemStats } from "@/pages/super-admin/apis/type"
import { ElMessage } from "element-plus"
import { onMounted, ref } from "vue"
import { getSystemStatsApi } from "@/pages/super-admin/apis"

// 状态变量
const stats = ref<SystemStats | null>(null)
const loading = ref(false)
const lastUpdateTime = ref<string>("")

// 获取系统统计信息
async function fetchSystemStats() {
  loading.value = true
  try {
    const response = await getSystemStatsApi()
    if (response.code === 0) {
      stats.value = response.data
      lastUpdateTime.value = new Date().toLocaleString()
    } else {
      ElMessage.error(response.message || "获取系统统计信息失败")
    }
  } catch (error) {
    ElMessage.error("获取系统统计信息失败")
    console.error("获取系统统计信息失败:", error)
  } finally {
    loading.value = false
  }
}

// 页面加载时获取数据
onMounted(() => {
  fetchSystemStats()
})
</script>

<template>
  <div class="app-container super-admin-dashboard">
    <!-- 页面标题和刷新按钮 -->
    <div class="page-header">
      <div class="title-section">
        <h2>系统统计概览</h2>
        <p class="subtitle">
          查看平台用户数据统计和系统状态
        </p>
        <p v-if="lastUpdateTime" class="update-time">
          最后更新时间: {{ lastUpdateTime }}
        </p>
      </div>
      <div class="action-section">
        <el-button data-testid="super-admin-refresh-data" @click="fetchSystemStats" :loading="loading">
          <el-icon><Refresh /></el-icon>
          刷新数据
        </el-button>
      </div>
    </div>

    <!-- 统计卡片 -->
    <div v-loading="loading">
      <el-row :gutter="20" style="margin-bottom: 30px;">
        <el-col :span="6">
          <el-card class="stat-card total-users">
            <div class="stat-content">
              <div class="stat-icon">
                <el-icon><UserFilled /></el-icon>
              </div>
              <div class="stat-info">
                <div class="stat-number">
                  {{ stats?.totalUsers || 0 }}
                </div>
                <div class="stat-label">
                  总用户数
                </div>
                <div class="stat-description">
                  平台注册用户总数
                </div>
              </div>
            </div>
          </el-card>
        </el-col>

        <el-col :span="6">
          <el-card class="stat-card students">
            <div class="stat-content">
              <div class="stat-icon">
                <el-icon><School /></el-icon>
              </div>
              <div class="stat-info">
                <div class="stat-number">
                  {{ stats?.studentCount || 0 }}
                </div>
                <div class="stat-label">
                  学生用户
                </div>
                <div class="stat-description">
                  已认证学生: {{ stats?.verifiedStudentCount || 0 }}
                </div>
              </div>
            </div>
          </el-card>
        </el-col>

        <el-col :span="6">
          <el-card class="stat-card employers">
            <div class="stat-content">
              <div class="stat-icon">
                <el-icon><OfficeBuilding /></el-icon>
              </div>
              <div class="stat-info">
                <div class="stat-number">
                  {{ stats?.employerCount || 0 }}
                </div>
                <div class="stat-label">
                  企业用户
                </div>
                <div class="stat-description">
                  注册企业总数
                </div>
              </div>
            </div>
          </el-card>
        </el-col>

        <el-col :span="6">
          <el-card class="stat-card admins">
            <div class="stat-content">
              <div class="stat-icon">
                <el-icon><User /></el-icon>
              </div>
              <div class="stat-info">
                <div class="stat-number">
                  {{ stats?.adminCount || 0 }}
                </div>
                <div class="stat-label">
                  管理员
                </div>
                <div class="stat-description">
                  系统管理员总数
                </div>
              </div>
            </div>
          </el-card>
        </el-col>
      </el-row>

      <!-- 详细统计信息 -->
      <el-row :gutter="20">
        <el-col :span="12">
          <el-card class="detail-card">
            <template #header>
              <div class="card-header">
                <span>用户构成分析</span>
                <el-icon><PieChart /></el-icon>
              </div>
            </template>

            <div v-if="stats" class="user-breakdown">
              <div class="breakdown-item">
                <div class="item-info">
                  <span class="label">学生用户占比</span>
                  <span class="percentage">
                    {{ ((stats.studentCount / stats.totalUsers) * 100).toFixed(1) }}%
                  </span>
                </div>
                <el-progress
                  :percentage="((stats.studentCount / stats.totalUsers) * 100)"
                  :show-text="false"
                  color="#409EFF"
                />
                <div class="item-count">
                  {{ stats.studentCount }} / {{ stats.totalUsers }}
                </div>
              </div>

              <div class="breakdown-item">
                <div class="item-info">
                  <span class="label">企业用户占比</span>
                  <span class="percentage">
                    {{ ((stats.employerCount / stats.totalUsers) * 100).toFixed(1) }}%
                  </span>
                </div>
                <el-progress
                  :percentage="((stats.employerCount / stats.totalUsers) * 100)"
                  :show-text="false"
                  color="#67C23A"
                />
                <div class="item-count">
                  {{ stats.employerCount }} / {{ stats.totalUsers }}
                </div>
              </div>

              <div class="breakdown-item">
                <div class="item-info">
                  <span class="label">管理员占比</span>
                  <span class="percentage">
                    {{ ((stats.adminCount / stats.totalUsers) * 100).toFixed(1) }}%
                  </span>
                </div>
                <el-progress
                  :percentage="((stats.adminCount / stats.totalUsers) * 100)"
                  :show-text="false"
                  color="#E6A23C"
                />
                <div class="item-count">
                  {{ stats.adminCount }} / {{ stats.totalUsers }}
                </div>
              </div>
            </div>

            <div v-else class="empty-state">
              <el-empty description="暂无数据" />
            </div>
          </el-card>
        </el-col>

        <el-col :span="12">
          <el-card class="detail-card">
            <template #header>
              <div class="card-header">
                <span>认证统计</span>
                <el-icon><CircleCheck /></el-icon>
              </div>
            </template>

            <div v-if="stats" class="verification-stats">
              <div class="verification-item">
                <div class="verification-icon verified">
                  <el-icon><CircleCheck /></el-icon>
                </div>
                <div class="verification-info">
                  <div class="verification-number">
                    {{ stats.verifiedStudentCount }}
                  </div>
                  <div class="verification-label">
                    已认证学生
                  </div>
                </div>
              </div>

              <div class="verification-item">
                <div class="verification-icon pending">
                  <el-icon><Clock /></el-icon>
                </div>
                <div class="verification-info">
                  <div class="verification-number">
                    {{ stats.studentCount - stats.verifiedStudentCount }}
                  </div>
                  <div class="verification-label">
                    未认证学生
                  </div>
                </div>
              </div>

              <div class="verification-rate">
                <div class="rate-label">
                  学生认证率
                </div>
                <div class="rate-number">
                  {{ stats.studentCount > 0 ? ((stats.verifiedStudentCount / stats.studentCount) * 100).toFixed(1) : 0 }}%
                </div>
                <el-progress
                  :percentage="stats.studentCount > 0 ? ((stats.verifiedStudentCount / stats.studentCount) * 100) : 0"
                  :show-text="false"
                  :stroke-width="8"
                  color="#67C23A"
                />
              </div>
            </div>

            <div v-else class="empty-state">
              <el-empty description="暂无数据" />
            </div>
          </el-card>
        </el-col>
      </el-row>

      <!-- 系统信息 -->
      <el-row style="margin-top: 20px;">
        <el-col :span="24">
          <el-card class="system-info">
            <template #header>
              <div class="card-header">
                <span>系统信息</span>
                <el-icon><InfoFilled /></el-icon>
              </div>
            </template>

            <div class="info-grid">
              <div class="info-item">
                <span class="info-label">系统名称</span>
                <span class="info-value">校园兼职平台</span>
              </div>
              <div class="info-item">
                <span class="info-label">当前时间</span>
                <span class="info-value">{{ new Date().toLocaleString() }}</span>
              </div>
              <div class="info-item">
                <span class="info-label">统计状态</span>
                <span class="info-value">
                  <el-tag type="success" v-if="stats">数据正常</el-tag>
                  <el-tag type="danger" v-else>数据异常</el-tag>
                </span>
              </div>
              <div class="info-item">
                <span class="info-label">最后更新</span>
                <span class="info-value">{{ lastUpdateTime || '未更新' }}</span>
              </div>
            </div>
          </el-card>
        </el-col>
      </el-row>
    </div>
  </div>
</template>

<style lang="scss" scoped>
.super-admin-dashboard {
  .page-header {
    display: flex;
    justify-content: space-between;
    align-items: flex-start;
    margin-bottom: 30px;
    padding: 20px;
    background: linear-gradient(135deg, #667eea 0%, #764ba2 100%);
    border-radius: 12px;
    color: white;

    .title-section {
      h2 {
        margin: 0 0 8px 0;
        font-size: 24px;
        font-weight: 600;
      }

      .subtitle {
        margin: 0 0 8px 0;
        opacity: 0.9;
        font-size: 14px;
      }

      .update-time {
        margin: 0;
        opacity: 0.7;
        font-size: 12px;
      }
    }

    .action-section {
      .el-button {
        background: rgba(255, 255, 255, 0.2);
        border: 1px solid rgba(255, 255, 255, 0.3);
        color: white;

        &:hover {
          background: rgba(255, 255, 255, 0.3);
          border-color: rgba(255, 255, 255, 0.5);
        }
      }
    }
  }

  .stat-card {
    .stat-content {
      display: flex;
      align-items: center;
      gap: 20px;

      .stat-icon {
        font-size: 48px;
        display: flex;
        align-items: center;
        justify-content: center;
        width: 80px;
        height: 80px;
        border-radius: 12px;
        color: white;
      }

      .stat-info {
        flex: 1;

        .stat-number {
          font-size: 32px;
          font-weight: bold;
          color: var(--el-text-color-primary);
          margin-bottom: 4px;
        }

        .stat-label {
          font-size: 16px;
          font-weight: 500;
          color: var(--el-text-color-primary);
          margin-bottom: 4px;
        }

        .stat-description {
          font-size: 14px;
          color: var(--el-text-color-secondary);
        }
      }
    }

    &.total-users .stat-icon {
      background: linear-gradient(135deg, #667eea 0%, #764ba2 100%);
    }

    &.students .stat-icon {
      background: linear-gradient(135deg, #409eff 0%, #53a8ff 100%);
    }

    &.employers .stat-icon {
      background: linear-gradient(135deg, #67c23a 0%, #85ce61 100%);
    }

    &.admins .stat-icon {
      background: linear-gradient(135deg, #e6a23c 0%, #f3d19e 100%);
    }
  }

  .detail-card {
    .card-header {
      display: flex;
      justify-content: space-between;
      align-items: center;
      font-weight: 600;
    }

    .user-breakdown {
      .breakdown-item {
        margin-bottom: 20px;

        &:last-child {
          margin-bottom: 0;
        }

        .item-info {
          display: flex;
          justify-content: space-between;
          align-items: center;
          margin-bottom: 8px;

          .label {
            font-weight: 500;
            color: var(--el-text-color-primary);
          }

          .percentage {
            font-weight: 600;
            color: var(--el-color-primary);
          }
        }

        .item-count {
          text-align: right;
          font-size: 12px;
          color: var(--el-text-color-secondary);
          margin-top: 4px;
        }
      }
    }

    .verification-stats {
      .verification-item {
        display: flex;
        align-items: center;
        margin-bottom: 20px;
        padding: 15px;
        border-radius: 8px;
        background: var(--el-fill-color-light);

        .verification-icon {
          font-size: 24px;
          margin-right: 15px;
          display: flex;
          align-items: center;
          justify-content: center;
          width: 48px;
          height: 48px;
          border-radius: 8px;

          &.verified {
            color: var(--el-color-success);
            background: rgba(103, 194, 58, 0.1);
          }

          &.pending {
            color: var(--el-color-warning);
            background: rgba(230, 162, 60, 0.1);
          }
        }

        .verification-info {
          flex: 1;

          .verification-number {
            font-size: 24px;
            font-weight: bold;
            color: var(--el-text-color-primary);
            margin-bottom: 4px;
          }

          .verification-label {
            color: var(--el-text-color-secondary);
          }
        }
      }

      .verification-rate {
        text-align: center;
        padding: 20px;
        border-radius: 8px;
        background: linear-gradient(135deg, #f5f7fa 0%, #c3cfe2 100%);

        .rate-label {
          font-size: 14px;
          color: var(--el-text-color-secondary);
          margin-bottom: 8px;
        }

        .rate-number {
          font-size: 28px;
          font-weight: bold;
          color: var(--el-color-success);
          margin-bottom: 10px;
        }
      }
    }

    .empty-state {
      text-align: center;
      padding: 40px 0;
    }
  }

  .system-info {
    .card-header {
      display: flex;
      justify-content: space-between;
      align-items: center;
      font-weight: 600;
    }

    .info-grid {
      display: grid;
      grid-template-columns: repeat(auto-fit, minmax(250px, 1fr));
      gap: 20px;

      .info-item {
        display: flex;
        justify-content: space-between;
        align-items: center;
        padding: 12px;
        border-radius: 8px;
        background: var(--el-fill-color-light);

        .info-label {
          font-weight: 500;
          color: var(--el-text-color-secondary);
        }

        .info-value {
          font-weight: 600;
          color: var(--el-text-color-primary);
        }
      }
    }
  }
}
</style>
