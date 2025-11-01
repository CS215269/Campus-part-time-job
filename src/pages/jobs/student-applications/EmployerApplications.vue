<script setup lang="ts">
import type { ApplicationListItemData } from "./api/type"
import { ElMessage, ElMessageBox } from "element-plus"
import { onMounted, reactive, ref } from "vue"
import { formatDateTime } from "@/common/utils/datetime"
import { countEmployerApplicationsApi, getEmployerApplicationsApi, updateApplicationStatusApi } from "./api"
import { ApplicationStatus, STATUS_OPTIONS } from "./api/type"
import ApplicationDetail from "./components/ApplicationDetail.vue"

// 响应式数据
const loading = ref(false)
const applications = ref<ApplicationListItemData[]>([])
const totalCount = ref(0)
const pendingCount = ref(0)
const currentPage = ref(1)
const pageSize = ref(20)
const total = ref(0)

// 筛选表单
const filterForm = reactive({
  status: "",
  jobTitle: ""
})

// 对话框状态
const detailDialogVisible = ref(false)
const interviewDialogVisible = ref(false)
const selectedApplication = ref<ApplicationListItemData | null>(null)

// 面试表单
const interviewFormRef = ref()
const interviewForm = reactive({
  interviewTime: "",
  feedback: ""
})

const interviewRules = {
  interviewTime: [
    { required: true, message: "请选择面试时间", trigger: "change" }
  ],
  feedback: [
    { required: true, message: "请输入反馈信息", trigger: "blur" }
  ]
}

// 获取申请列表
async function fetchApplications() {
  loading.value = true
  try {
    const params: any = {
      page: currentPage.value,
      pageSize: pageSize.value
    }

    if (filterForm.status) {
      params.status = filterForm.status
    }

    const response = await getEmployerApplicationsApi(params)
    applications.value = response.data || []
    console.log("获取申请列表:", applications.value)
    total.value = response.data?.length || 0
  } catch (error) {
    console.error("获取申请列表失败:", error)
    ElMessage.error("获取申请列表失败")
  } finally {
    loading.value = false
  }
}

// 获取统计数据
async function fetchStats() {
  try {
    const response = await countEmployerApplicationsApi()
    totalCount.value = response.data?.count || 0
    // 计算待处理数量（已申请状态）
    pendingCount.value = applications.value.filter(app => app.status === ApplicationStatus.APPLIED).length
  } catch (error) {
    console.error("获取统计数据失败:", error)
  }
}

// 状态更新
async function updateStatus(applicationId: number, status: string, data?: any) {
  try {
    await updateApplicationStatusApi(applicationId, {
      status: status as any,
      ...data
    })
    ElMessage.success("状态更新成功")
    fetchApplications()
    fetchStats()
  } catch (error) {
    console.error("状态更新失败:", error)
    ElMessage.error("状态更新失败")
  }
}

// 事件处理
function handleFilterChange() {
  currentPage.value = 1
  fetchApplications()
}

function resetFilter() {
  filterForm.status = ""
  filterForm.jobTitle = ""
  currentPage.value = 1
  fetchApplications()
}

function handleSizeChange(val: number) {
  pageSize.value = val
  fetchApplications()
}

function handleCurrentChange(val: number) {
  currentPage.value = val
  fetchApplications()
}

function handleRowClick(row: ApplicationListItemData) {
  viewDetail(row)
}

function viewDetail(row: ApplicationListItemData) {
  selectedApplication.value = row
  detailDialogVisible.value = true
}

function handleDetailClose() {
  detailDialogVisible.value = false
  selectedApplication.value = null
}

function handleAction(row: ApplicationListItemData, status: string) {
  ElMessageBox.confirm(
    `确认要将该申请状态更新为"${getStatusLabel(status)}"吗？`,
    "确认操作",
    {
      confirmButtonText: "确认",
      cancelButtonText: "取消",
      type: "warning"
    }
  ).then(() => {
    updateStatus(row.id, status)
  })
}

function handleInterview(row: ApplicationListItemData) {
  selectedApplication.value = row
  interviewForm.interviewTime = ""
  interviewForm.feedback = ""
  interviewDialogVisible.value = true
}

async function submitInterview() {
  if (!interviewFormRef.value || !selectedApplication.value) return

  try {
    await interviewFormRef.value.validate()
    await updateStatus(selectedApplication.value.id, ApplicationStatus.INTERVIEW_INVITED, {
      interviewTime: interviewForm.interviewTime,
      feedback: interviewForm.feedback
    })
    interviewDialogVisible.value = false
  } catch (error) {
    console.error("提交面试邀请失败:", error)
  }
}

function handleStatusUpdated() {
  fetchApplications()
  fetchStats()
}

// 工具函数
function getStatusColor(status: string) {
  const option = STATUS_OPTIONS.find(opt => opt.value === status)
  return option?.color_type || "info"
}

function getStatusLabel(status: string) {
  const option = STATUS_OPTIONS.find(opt => opt.value === status)
  return option?.label || status
}

// 生命周期
onMounted(() => {
  fetchApplications()
  fetchStats()
})
</script>

<template>
  <div class="applications-container">
    <div class="page-header">
      <h2>求职申请管理</h2>
      <div class="stats">
        <el-tag type="info">
          总申请数: {{ totalCount }}
        </el-tag>
        <el-tag type="warning">
          待处理: {{ pendingCount }}
        </el-tag>
      </div>
    </div>

    <!-- 筛选器 -->
    <div class="filter-section">
      <el-form :inline="true" :model="filterForm">
        <el-form-item label="申请状态">
          <el-select v-model="filterForm.status" placeholder="请选择状态" clearable @change="handleFilterChange" style="width: 160px;" data-testid="employer-applications-status-filter">
            <el-option
              v-for="option in STATUS_OPTIONS"
              :key="option.value"
              :label="option.label"
              :value="option.value"
              :data-testid="`employer-applications-status-${option.value}`"
            />
          </el-select>
        </el-form-item>
        <el-form-item label="岗位名称">
          <el-input
            v-model="filterForm.jobTitle"
            placeholder="请输入岗位名称"
            clearable
            @keyup.enter="handleFilterChange"
            data-testid="employer-applications-job-title-filter"
          />
        </el-form-item>
        <el-form-item>
          <el-button type="primary" @click="handleFilterChange" data-testid="employer-applications-filter-btn">
            筛选
          </el-button>
          <el-button @click="resetFilter" data-testid="employer-applications-reset-btn">
            重置
          </el-button>
        </el-form-item>
      </el-form>
    </div>

    <!-- 申请列表 -->
    <div class="applications-list">
      <el-table
        v-loading="loading"
        :data="applications"
        style="width: 100%"
        @row-click="handleRowClick"
      >
        <el-table-column prop="jobTitle" label="岗位名称" min-width="150" />
        <el-table-column prop="status" label="申请状态" width="120">
          <template #default="{ row }">
            <el-tag size="large" :type="getStatusColor(row.status)" effect="light">
              {{ getStatusLabel(row.status) }}
            </el-tag>
          </template>
        </el-table-column>
        <el-table-column prop="applicationTime" label="申请时间" width="180">
          <template #default="{ row }">
            {{ formatDateTime(row.applicationTime) }}
          </template>
        </el-table-column>
        <el-table-column prop="applicationNote" label="申请备注" min-width="200" show-overflow-tooltip />
        <el-table-column label="操作" width="200" fixed="right">
          <template #default="{ row }">
            <el-button type="primary" size="small" @click.stop="viewDetail(row)" :data-testid="`employer-applications-view-${row.id}`">
              查看详情
            </el-button>
            <el-button
              v-if="row.status === 'APPLIED'"
              type="success"
              size="small"
              @click.stop="handleAction(row, 'VIEWED')"
              :data-testid="`employer-applications-mark-viewed-${row.id}`"
            >
              标记已查看
            </el-button>
            <el-button
              v-if="row.status === 'VIEWED'"
              type="warning"
              size="small"
              @click.stop="handleInterview(row)"
              :data-testid="`employer-applications-interview-${row.id}`"
            >
              邀请面试
            </el-button>
          </template>
        </el-table-column>
      </el-table>

      <!-- 分页 -->
      <div class="pagination">
        <el-pagination
          v-model:current-page="currentPage"
          v-model:page-size="pageSize"
          :page-sizes="[10, 20, 50, 100]"
          :total="total"
          layout="total, sizes, prev, pager, next, jumper"
          @size-change="handleSizeChange"
          @current-change="handleCurrentChange"
          data-testid="employer-applications-pagination"
        />
      </div>
    </div>

    <!-- 申请详情对话框 -->
    <el-dialog
      v-model="detailDialogVisible"
      title="申请详情"
      width="800px"
      :before-close="handleDetailClose"
    >
      <ApplicationDetail
        v-if="selectedApplication"
        :application="selectedApplication"
        @status-updated="handleStatusUpdated"
        @close="handleDetailClose"
      />
    </el-dialog>

    <!-- 面试邀请对话框 -->
    <el-dialog
      v-model="interviewDialogVisible"
      title="邀请面试"
      width="500px"
    >
      <el-form
        ref="interviewFormRef"
        :model="interviewForm"
        :rules="interviewRules"
        label-width="100px"
      >
        <el-form-item label="面试时间" prop="interviewTime">
          <el-date-picker
            v-model="interviewForm.interviewTime"
            type="datetime"
            placeholder="请选择面试时间"
            format="YYYY-MM-DD HH:mm"
            value-format="YYYY-MM-DDTHH:mm:ss"
            style="width: 100%"
            data-testid="employer-applications-interview-time"
          />
        </el-form-item>
        <el-form-item label="反馈信息" prop="feedback">
          <el-input
            v-model="interviewForm.feedback"
            type="textarea"
            :rows="3"
            placeholder="请输入反馈信息"
            data-testid="employer-applications-feedback"
          />
        </el-form-item>
      </el-form>
      <template #footer>
        <el-button @click="interviewDialogVisible = false" data-testid="employer-applications-interview-cancel">
          取消
        </el-button>
        <el-button type="primary" @click="submitInterview" data-testid="employer-applications-interview-submit">
          确认邀请
        </el-button>
      </template>
    </el-dialog>
  </div>
</template>

<style scoped>
.applications-container {
  padding: 20px;
}

.page-header {
  display: flex;
  justify-content: space-between;
  align-items: center;
  margin-bottom: 20px;
}

.page-header h2 {
  margin: 0;
}

.stats {
  display: flex;
  gap: 10px;
}

.filter-section {
  background: #f5f5f5;
  padding: 15px;
  border-radius: 8px;
  margin-bottom: 20px;
}

.applications-list {
  background: white;
  border-radius: 8px;
  padding: 20px;
}

.pagination {
  margin-top: 20px;
  text-align: center;
}

:deep(.el-table__row) {
  cursor: pointer;
}
</style>
