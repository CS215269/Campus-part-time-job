<script setup lang="ts">
import type { JobDetail } from "../types"
import { ElMessage } from "element-plus"
import { onMounted, ref } from "vue"
import { useRoute, useRouter } from "vue-router"
import { getJobDetailApi } from "../api"
import JobApplicationDialog from "../components/JobApplicationDialog.vue"

const route = useRoute()
const router = useRouter()

const loading = ref(false)
const jobDetail = ref<JobDetail | null>(null)
const applicationDialogRef = ref()

/**
 * 获取岗位详情
 */
async function fetchJobDetail() {
  const id = Number(route.params.id)
  if (!id) {
    ElMessage.error("无效的岗位ID")
    router.push("/job-market/list")
    return
  }

  loading.value = true
  try {
    const response = await getJobDetailApi(id)
    if (response.code === 0) {
      jobDetail.value = response.data
    } else {
      ElMessage.error(response.message || "获取岗位详情失败")
      router.push("/job-market/list")
    }
  } catch (error) {
    console.error("获取岗位详情失败:", error)
    ElMessage.error("获取岗位详情失败")
    router.push("/job-market/list")
  } finally {
    loading.value = false
  }
}

/**
 * 返回列表
 */
function handleBack() {
  router.push("/job-market/list")
}

/**
 * 申请成功回调
 */
function handleApplySuccess() {
  ElMessage.success("申请成功！您可以在个人中心查看申请状态。")
}

/**
 * 打开申请对话框
function handleApply() {
  if (applicationDialogRef.value) {
    applicationDialogRef.value.openDialog()
  }
}
 */

/**
 * 格式化日期
 * @param dateString 日期字符串
 * @returns 格式化后的日期字符串
 */
function formatDate(dateString: string) {
  return new Date(dateString).toLocaleDateString()
}

/**
 * 格式化日期时间
 * @param dateString 日期时间字符串
 * @returns 格式化后的日期时间字符串
 */
function formatDateTime(dateString: string) {
  return new Date(dateString).toLocaleString()
}

onMounted(() => {
  fetchJobDetail()
})
</script>

<template>
  <div class="app-container">
    <el-page-header @back="handleBack">
      <template #content>
        <span class="page-title">兼职详情</span>
      </template>
    </el-page-header>

    <el-card v-loading="loading" class="detail-container">
      <template v-if="jobDetail">
        <div class="job-header">
          <div class="job-title-section">
            <h1 class="job-title">
              {{ jobDetail.jobTitle }}
            </h1>
            <div class="job-tags">
              <el-tag v-if="jobDetail.isSchoolInternal" type="success" size="large">
                校内兼职
              </el-tag>
              <el-tag v-else type="info" size="large">
                校外兼职
              </el-tag>
              <el-tag v-if="jobDetail.isFullTime" type="warning" size="large">
                全职
              </el-tag>
              <el-tag v-else type="primary" size="large">
                兼职
              </el-tag>
            </div>
          </div>

          <div class="job-salary">
            <span class="salary-amount">{{ jobDetail.salaryAmount }}</span>
            <span class="salary-unit">元/{{ jobDetail.salaryStandard }}</span>
          </div>
        </div>

        <el-divider />

        <div class="job-info-section">
          <h2>基本信息</h2>
          <el-descriptions :column="2" border>
            <el-descriptions-item label="岗位分类">
              {{ jobDetail.category }}
            </el-descriptions-item>
            <el-descriptions-item label="工作地点">
              {{ jobDetail.location }}
            </el-descriptions-item>
            <el-descriptions-item label="工作时间">
              {{ jobDetail.workTime }}
            </el-descriptions-item>
            <el-descriptions-item label="需求人数">
              {{ jobDetail.requiredNumber }}人
            </el-descriptions-item>
            <el-descriptions-item label="申请截止">
              {{ formatDate(jobDetail.applicationDeadline) }}
            </el-descriptions-item>
            <el-descriptions-item label="开始时间">
              {{ formatDate(jobDetail.startDate) }}
            </el-descriptions-item>
            <el-descriptions-item v-if="jobDetail.endDate" label="结束时间">
              {{ formatDate(jobDetail.endDate) }}
            </el-descriptions-item>
            <el-descriptions-item label="发布时间">
              {{ formatDateTime(jobDetail.publishedAt || jobDetail.createdAt) }}
            </el-descriptions-item>
          </el-descriptions>
        </div>

        <el-divider />

        <div class="job-description-section">
          <h2>岗位描述</h2>
          <div class="description-content">
            {{ jobDetail.jobDescription || "暂无详细描述" }}
          </div>
        </div>

        <div class="job-actions">
          <JobApplicationDialog
            ref="applicationDialogRef"
            :job-id="jobDetail.jobId"
            :job-title="jobDetail.jobTitle"
            @success="handleApplySuccess"
          />
          <el-button size="large" @click="handleBack" data-testid="student-detail-back-btn">
            返回列表
          </el-button>
        </div>
      </template>

      <div v-else-if="!loading" class="empty-state">
        <el-empty description="未找到岗位信息" />
        <el-button type="primary" @click="handleBack" data-testid="student-detail-empty-back-btn">
          返回列表
        </el-button>
      </div>
    </el-card>
  </div>
</template>

<style scoped>
.app-container {
  padding: 20px;
}

.page-title {
  font-size: 18px;
  font-weight: 500;
}

.detail-container {
  margin-top: 20px;
}

.job-header {
  display: flex;
  justify-content: space-between;
  align-items: flex-start;
  margin-bottom: 20px;
}

.job-title-section {
  flex: 1;
}

.job-title {
  margin: 0 0 10px 0;
  font-size: 28px;
  font-weight: 600;
  color: #303133;
}

.job-tags {
  display: flex;
  gap: 10px;
  flex-wrap: wrap;
}

.job-salary {
  text-align: right;
  padding: 20px;
  background: linear-gradient(135deg, #ff6b6b 0%, #ff8e8e 100%);
  border-radius: 8px;
  color: white;
  min-width: 150px;
}

.salary-amount {
  display: block;
  font-size: 32px;
  font-weight: bold;
  line-height: 1;
}

.salary-unit {
  display: block;
  font-size: 14px;
  margin-top: 5px;
  opacity: 0.9;
}

.job-info-section {
  margin: 30px 0;
}

.job-info-section h2 {
  margin: 0 0 20px 0;
  font-size: 20px;
  font-weight: 500;
  color: #303133;
}

.job-description-section {
  margin: 30px 0;
}

.job-description-section h2 {
  margin: 0 0 20px 0;
  font-size: 20px;
  font-weight: 500;
  color: #303133;
}

.description-content {
  line-height: 1.8;
  color: #606266;
  white-space: pre-wrap;
  background-color: #f8f9fa;
  padding: 20px;
  border-radius: 8px;
  border-left: 4px solid #409eff;
}

.job-actions {
  display: flex;
  justify-content: center;
  margin-top: 40px;
  padding-top: 20px;
  border-top: 1px solid #ebeef5;
}

.empty-state {
  text-align: center;
  padding: 60px 20px;
}

.empty-state .el-button {
  margin-top: 20px;
}
</style>
