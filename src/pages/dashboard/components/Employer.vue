<script lang="ts" setup>
import { onMounted, ref } from "vue"
import { getEmployerJobsApi, getEmployerProfileStatusApi } from "@/pages/dashboard/apis"

const stats = ref({
  totalJobs: 0,
  publishedJobs: 0,
  draftJobs: 0,
  applications: 0,
  profileCompleted: false
})

interface Job {
  id: string
  jobTitle: string
  employer?: string
  status?: "PUBLISHED" | "DRAFT"
  salaryStandard: string
  location: string
}

const recentJobs = ref<Job[]>([])

onMounted(async () => {
  // 这里可以添加获取企业数据的逻辑
  try {
    // 获取企业信息完善状态
    const profileStatus = await getEmployerProfileStatusApi()
    if (profileStatus.code === 0) {
      stats.value.profileCompleted = profileStatus.data || false
    }

    // 获取企业岗位列表
    const jobsResponse = await getEmployerJobsApi()
    if (jobsResponse.code === 0) {
      const jobs = jobsResponse.data || []
      recentJobs.value = jobs.slice(0, 5)
      stats.value.totalJobs = jobs.length
      stats.value.publishedJobs = jobs.filter((job: any) => job.status === "PUBLISHED").length
      stats.value.draftJobs = jobs.filter((job: any) => job.status === "DRAFT").length
    }
  } catch (error) {
    console.error("获取企业数据失败:", error)
  }
})
</script>

<template>
  <div class="app-container employer-dashboard">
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
                全部岗位
              </div>
            </div>
          </div>
        </el-card>
      </el-col>
      <el-col :span="6">
        <el-card class="stat-card">
          <div class="stat-content">
            <div class="stat-icon">
              <el-icon><View /></el-icon>
            </div>
            <div class="stat-info">
              <div class="stat-number">
                {{ stats.publishedJobs }}
              </div>
              <div class="stat-label">
                已发布
              </div>
            </div>
          </div>
        </el-card>
      </el-col>
      <el-col :span="6">
        <el-card class="stat-card">
          <div class="stat-content">
            <div class="stat-icon">
              <el-icon><EditPen /></el-icon>
            </div>
            <div class="stat-info">
              <div class="stat-number">
                {{ stats.draftJobs }}
              </div>
              <div class="stat-label">
                草稿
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
                {{ stats.applications }}
              </div>
              <div class="stat-label">
                收到申请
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
              <span>我的岗位</span>
              <el-button type="primary" size="small" data-testid="employer-create-job" @click="$router.push('/jobs/create')">
                发布新岗位
              </el-button>
            </div>
          </template>
          <div v-if="recentJobs.length > 0">
            <div v-for="job in recentJobs" :key="job.id" class="job-item" :data-testid="`employer-job-item-${job.id}`">
              <div class="job-title">
                {{ job.jobTitle }}
              </div>
              <div class="job-info">
                <el-tag :type="job.status === 'PUBLISHED' ? 'success' : 'info'" size="small">
                  {{ job.status === 'PUBLISHED' ? '已发布' : '草稿' }}
                </el-tag>
                <span>{{ job.salaryStandard }}</span>
                <span>{{ job.location }}</span>
              </div>
              <div class="job-actions">
                <el-button v-if="job.status === 'DRAFT'" type="primary" size="small" :data-testid="`employer-publish-job-${job.id}`" @click="$router.push(`/jobs/edit/${job.id}`)">
                  发布
                </el-button>
                <el-button size="small" :data-testid="`employer-edit-job-${job.id}`" @click="$router.push(`/jobs/edit/${job.id}`)">
                  编辑
                </el-button>
                <el-button size="small" :data-testid="`employer-view-applications-${job.id}`" @click="$router.push(`/jobs/detail/${job.id}`)">
                  查看申请
                </el-button>
              </div>
            </div>
          </div>
          <div v-else class="empty-state">
            <el-empty description="暂无岗位信息">
              <el-button type="primary" data-testid="employer-create-first-job" @click="$router.push('/jobs/create')">
                发布第一个岗位
              </el-button>
            </el-empty>
          </div>
        </el-card>
      </el-col>
      <el-col :span="8">
        <el-card>
          <template #header>
            <span>企业信息</span>
          </template>
          <div v-if="!stats.profileCompleted" class="profile-reminder">
            <el-alert
              title="企业信息未完善"
              type="warning"
              description="请完善企业信息以发布岗位"
              show-icon
            />
            <el-button type="primary" style="margin-top: 10px; width: 100%;" data-testid="employer-complete-profile" @click="$router.push('/profile/employer')">
              立即完善
            </el-button>
          </div>
          <div v-else class="profile-completed">
            <el-result
              icon="success"
              title="企业信息已完善"
              sub-title="您的企业信息已完整填写"
            >
              <template #extra>
                <el-button type="primary" data-testid="employer-edit-profile" @click="$router.push('/profile/employer')">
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
.employer-dashboard {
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
      align-items: center;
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
