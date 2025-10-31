<script setup lang="ts">
import type { JobDetail } from "../types"
import { ElMessage, ElMessageBox } from "element-plus"
import { onMounted, ref } from "vue"
import { useRoute, useRouter } from "vue-router"
import Comments from "@/common/components/Comments"
import { getJobDetailApi, publishJobApi } from "../api"
import { getStatusText, getStatusType } from "../utils"

const router = useRouter()
const route = useRoute()

const loading = ref(false)
const jobDetail = ref<JobDetail>({} as JobDetail)

async function fetchJobDetail(id: string) {
  loading.value = true
  try {
    const response = await getJobDetailApi(Number(id))
    if (response.code === 0) {
      jobDetail.value = response.data
    } else {
      ElMessage.error(response.message || "获取岗位详情失败")
      router.push("/jobs/list")
    }
  } catch (error) {
    console.error("获取岗位详情失败:", error)
    ElMessage.error("获取岗位详情失败")
    router.push("/jobs/list")
  } finally {
    loading.value = false
  }
}

function handleEdit() {
  router.push(`/jobs/edit/${route.params.id}`)
}

async function handlePublish() {
  try {
    await ElMessageBox.confirm("确定要发布该岗位吗？", "提示", {
      type: "warning"
    })

    const response = await publishJobApi(Number(route.params.id))
    if (response.code === 0) {
      ElMessage.success("岗位发布成功")
      fetchJobDetail(route.params.id as string)
    } else {
      ElMessage.error(response.message || "发布失败")
    }
  } catch (error) {
    if (error !== "cancel") {
      console.error("发布岗位失败:", error)
      ElMessage.error("发布失败")
    }
  }
}

async function handleDelete() {
  ElMessageBox.confirm(
    "proxy will permanently delete the file. Continue?",
    "Warning",
    {
      confirmButtonText: "确定删除",
      cancelButtonText: "取消",
      type: "warning"
    }
  )
    .then(() => {
      ElMessage({
        type: "success",
        message: "Delete completed"
      })
    })
    .catch(() => {
      ElMessage({
        type: "info",
        message: "Delete canceled"
      })
    })
}

function handleBack() {
  router.push("/jobs/list")
}

onMounted(() => {
  const id = route.params.id as string
  if (id) {
    fetchJobDetail(id)
  }
})
</script>

<template>
  <div class="app-container">
    <el-card v-loading="loading">
      <template #header>
        <div class="card-header">
          <span>岗位详情</span>
          <div class="header-actions">
            <el-button v-if="jobDetail.status === 'DRAFT'" type="primary" @click="handleEdit">
              编辑
            </el-button>
            <el-button v-if="jobDetail.status === 'DRAFT'" type="success" @click="handlePublish">
              发布
            </el-button>
            <el-button v-if="jobDetail.status !== 'PUBLISHED'" type="danger" @click="handleDelete">
              删除
            </el-button>
            <el-button @click="handleBack">
              返回
            </el-button>
          </div>
        </div>
      </template>

      <div v-if="jobDetail" class="job-detail">
        <el-descriptions :column="2" border>
          <el-descriptions-item label="岗位标题" :span="2">
            <span class="job-title">{{ jobDetail.jobTitle }}</span>
            <el-tag :type="getStatusType(jobDetail.status)" style="margin-left: 10px;">
              {{ getStatusText(jobDetail.status) }}
            </el-tag>
          </el-descriptions-item>

          <el-descriptions-item label="岗位分类">
            {{ jobDetail.category }}
          </el-descriptions-item>
          <el-descriptions-item label="工作地点">
            {{ jobDetail.location }}
          </el-descriptions-item>

          <el-descriptions-item label="岗位性质">
            {{ jobDetail.isSchoolInternal ? '校内兼职' : '校外兼职' }}
          </el-descriptions-item>
          <el-descriptions-item label="工作类型">
            {{ jobDetail.isFullTime ? '全职' : '兼职' }}
          </el-descriptions-item>

          <el-descriptions-item label="需求人数">
            {{ jobDetail.requiredNumber }}人
          </el-descriptions-item>
          <el-descriptions-item label="薪资标准">
            {{ jobDetail.salaryStandard }}
          </el-descriptions-item>

          <el-descriptions-item label="申请截止时间">
            {{ jobDetail.applicationDeadline }}
          </el-descriptions-item>
          <el-descriptions-item label="工作开始时间">
            {{ jobDetail.startDate }}
          </el-descriptions-item>

          <el-descriptions-item v-if="jobDetail.endDate" label="工作结束时间">
            {{ jobDetail.endDate }}
          </el-descriptions-item>
          <el-descriptions-item label="创建时间">
            {{ jobDetail.createdAt }}
          </el-descriptions-item>
        </el-descriptions>

        <div class="detail-section">
          <h3>工作时间安排</h3>
          <div class="section-content">
            {{ jobDetail.workTime || '暂无描述' }}
          </div>
        </div>

        <div class="detail-section">
          <h3>岗位描述</h3>
          <div class="section-content">
            {{ jobDetail.jobDescription || '暂无描述' }}
          </div>
        </div>

        <div v-if="jobDetail.publishedAt" class="detail-section">
          <h3>发布信息</h3>
          <el-descriptions :column="2" border>
            <el-descriptions-item label="发布时间">
              {{ jobDetail.publishedAt }}
            </el-descriptions-item>
            <el-descriptions-item label="发布状态">
              已发布
            </el-descriptions-item>
          </el-descriptions>
        </div>

        <!-- 评论功能 -->
        <div v-if="jobDetail.status === 'PUBLISHED'" class="detail-section">
          <Comments :job-id="Number(route.params.id)" />
        </div>
      </div>
    </el-card>
  </div>
</template>

<style scoped>
.app-container {
  padding: 20px;
}

.card-header {
  display: flex;
  justify-content: space-between;
  align-items: center;
}

.header-actions {
  display: flex;
  gap: 10px;
}

.job-detail {
  padding: 20px 0;
}

.job-title {
  font-size: 20px;
  font-weight: bold;
  color: #303133;
}

.detail-section {
  margin-top: 30px;
}

.detail-section h3 {
  font-size: 16px;
  font-weight: bold;
  color: #303133;
  margin-bottom: 15px;
  padding-bottom: 10px;
  border-bottom: 1px solid #ebeef5;
}

.section-content {
  line-height: 1.6;
  color: #606266;
  white-space: pre-wrap;
}
</style>
