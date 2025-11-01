<script lang="ts" setup>
import { onMounted, ref } from "vue"
import { getPublishedJobsApi, getStudentProfileStatusApi } from "@/pages/dashboard/apis"

const stats = ref({
  totalJobs: 0,
  appliedJobs: 0,
  interviews: 0,
  profileCompleted: false
})

interface Job {
  id: string
  jobTitle: string
  employer?: string
  salaryStandard: string
  location: string
}

const recentJobs = ref<Job[]>([])

onMounted(async () => {
  // 这里可以添加获取学生数据的逻辑
  try {
    // 获取学生信息完善状态
    const profileStatus = await getStudentProfileStatusApi()
    if (profileStatus.code === 0) {
      stats.value.profileCompleted = profileStatus.data || false
    }

    // 获取已发布的岗位列表
    const jobsResponse = await getPublishedJobsApi()
    if (jobsResponse.code === 0) {
      recentJobs.value = jobsResponse.data?.slice(0, 5) || []
      stats.value.totalJobs = recentJobs.value.length
    }
  } catch (error) {
    console.error("获取学生数据失败:", error)
  }
})
</script>

<template>
  <div class="app-container student-dashboard">
    <el-row :gutter="20">
      <el-col :span="6">
        <el-card class="stat-card">
          <div class="stat-content">
            <div class="stat-icon">
              <el-icon><Document /></el-icon>
            </div>
            <div class="stat-info">
              <div class="stat-number">
                {{ stats.totalJobs }}
              </div>
              <div class="stat-label">
                可申请岗位
              </div>
            </div>
          </div>
        </el-card>
      </el-col>
      <el-col :span="6">
        <el-card class="stat-card">
          <div class="stat-content">
            <div class="stat-icon">
              <el-icon><Position /></el-icon>
            </div>
            <div class="stat-info">
              <div class="stat-number">
                {{ stats.appliedJobs }}
              </div>
              <div class="stat-label">
                已申请
              </div>
            </div>
          </div>
        </el-card>
      </el-col>
      <el-col :span="6">
        <el-card class="stat-card">
          <div class="stat-content">
            <div class="stat-icon">
              <el-icon><VideoCamera /></el-icon>
            </div>
            <div class="stat-info">
              <div class="stat-number">
                {{ stats.interviews }}
              </div>
              <div class="stat-label">
                面试邀请
              </div>
            </div>
          </div>
        </el-card>
      </el-col>
      <el-col :span="6">
        <el-card class="stat-card">
          <div class="stat-content">
            <div class="stat-icon">
              <el-icon><User /></el-icon>
            </div>
            <div class="stat-info">
              <div class="stat-number">
                {{ stats.profileCompleted ? '已完善' : '未完善' }}
              </div>
              <div class="stat-label">
                个人信息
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
              <span>最新岗位推荐</span>
              <el-button type="primary" size="small" data-testid="student-view-all-jobs" @click="$router.push('/job-market/list')">
                查看全部
              </el-button>
            </div>
          </template>
          <div v-if="recentJobs.length > 0">
            <div v-for="job in recentJobs" :key="job.id" class="job-item" :data-testid="`student-job-item-${job.id}`">
              <div class="job-title">
                {{ job.jobTitle }}
              </div>
              <div class="job-info">
                <span>{{ job.employer }}</span>
                <span>{{ job.salaryStandard }}</span>
                <span>{{ job.location }}</span>
              </div>
              <div class="job-actions">
                <el-button type="primary" size="small" :data-testid="`student-apply-job-${job.id}`">
                  立即申请
                </el-button>
                <el-button size="small" :data-testid="`student-view-job-detail-${job.id}`">
                  查看详情
                </el-button>
              </div>
            </div>
          </div>
          <div v-else class="empty-state">
            <el-empty description="暂无岗位信息" />
          </div>
        </el-card>
      </el-col>
      <el-col :span="8">
        <el-card>
          <template #header>
            <span>个人信息完善</span>
          </template>
          <div v-if="!stats.profileCompleted" class="profile-reminder">
            <el-alert
              title="个人信息未完善"
              type="warning"
              description="请完善个人信息以提高求职成功率"
              show-icon
            />
            <el-button type="primary" style="margin-top: 10px; width: 100%;" data-testid="student-complete-profile" @click="$router.push('/profile/student')">
              立即完善
            </el-button>
          </div>
          <div v-else class="profile-completed">
            <el-result
              icon="success"
              title="个人信息已完善"
              sub-title="您的个人信息已完整填写"
            >
              <template #extra>
                <el-button type="primary" data-testid="student-edit-profile" @click="$router.push('/profile/student')">
                  编辑信息
                </el-button>
              </template>
            </el-result>
          </div>
        </el-card>
      </el-col>
    </el-row>
  </div>
</template>

<style lang="scss" scoped>
.student-dashboard {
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

  .job-item {
    padding: 15px 0;
    border-bottom: 1px solid var(--el-border-color-lighter);

    &:last-child {
      border-bottom: none;
    }

    .job-title {
      font-size: 16px;
      font-weight: bold;
      margin-bottom: 8px;
    }

    .job-info {
      display: flex;
      gap: 15px;
      font-size: 14px;
      color: var(--el-text-color-secondary);
      margin-bottom: 10px;
    }

    .job-actions {
      display: flex;
      gap: 10px;
    }
  }

  .empty-state {
    text-align: center;
    padding: 40px 0;
  }

  .profile-reminder,
  .profile-completed {
    text-align: center;
  }
}
</style>
