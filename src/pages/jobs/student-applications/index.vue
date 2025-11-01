<script setup lang="ts">
import type { ApplicationStatus, JobApplicationResponse } from "../types"
import { ElMessage, ElMessageBox } from "element-plus"
import { onMounted, reactive, ref } from "vue"
import { getStudentApplicationsApi, withdrawApplicationApi } from "../api"

const loading = ref(false)
const applicationList = ref<JobApplicationResponse[]>([])
const total = ref(0)

const queryParams = reactive({
  status: "",
  page: 1,
  size: 10
})

const statusOptions = [
  { label: "全部状态", value: "" },
  { label: "已申请", value: "APPLIED" },
  { label: "已查看", value: "VIEWED" },
  { label: "面试邀请", value: "INTERVIEW_INVITED" },
  { label: "已录用", value: "HIRED" },
  { label: "已拒绝", value: "REJECTED" },
  { label: "已撤回", value: "WITHDRAWN" },
  { label: "已取消", value: "CANCELLED" }
]

async function fetchApplicationList() {
  loading.value = true
  try {
    const response = await getStudentApplicationsApi(
      queryParams.status || undefined
    )
    if (response.code === 0) {
      applicationList.value = response.data || []
      total.value = applicationList.value.length
    } else {
      ElMessage.error(response.message || "获取申请记录失败")
    }
  } catch (error) {
    console.error("获取申请记录失败:", error)
    ElMessage.error("获取申请记录失败")
  } finally {
    loading.value = false
  }
}

function handleQuery() {
  queryParams.page = 1
  fetchApplicationList()
}

function resetQuery() {
  queryParams.status = ""
  queryParams.page = 1
  fetchApplicationList()
}

function handleSizeChange(val: number) {
  queryParams.size = val
  fetchApplicationList()
}

function handleCurrentChange(val: number) {
  queryParams.page = val
  fetchApplicationList()
}

async function handleWithdraw(row: JobApplicationResponse) {
  try {
    const { value } = await ElMessageBox.prompt("请输入撤回申请的原因", "撤回申请", {
      confirmButtonText: "确定",
      cancelButtonText: "取消",
      inputPlaceholder: "请输入撤回原因",
      inputValidator: (value: string) => {
        if (!value || value.trim() === "") {
          return "请输入撤回原因"
        }
        return true
      }
    })

    const response = await withdrawApplicationApi(row.id, value)
    if (response.code === 0) {
      ElMessage.success("撤回申请成功")
      fetchApplicationList()
    } else {
      ElMessage.error(response.message || "撤回申请失败")
    }
  } catch (error) {
    if (error !== "cancel") {
      console.error("撤回申请失败:", error)
      ElMessage.error("撤回申请失败")
    }
  }
}

function getStatusText(status: ApplicationStatus): string {
  const statusMap: Record<ApplicationStatus, string> = {
    APPLIED: "已申请",
    VIEWED: "已查看",
    INTERVIEW_INVITED: "面试邀请",
    HIRED: "已录用",
    REJECTED: "已拒绝",
    WITHDRAWN: "已撤回",
    CANCELLED: "已取消"
  }
  return statusMap[status] || status
}

function getStatusType(status: ApplicationStatus): "success" | "warning" | "info" | "danger" | "primary" {
  const typeMap: Record<ApplicationStatus, "success" | "warning" | "info" | "danger" | "primary"> = {
    APPLIED: "primary",
    VIEWED: "info",
    INTERVIEW_INVITED: "warning",
    HIRED: "success",
    REJECTED: "danger",
    WITHDRAWN: "info",
    CANCELLED: "info"
  }
  return typeMap[status] || "info"
}

/**
 * 格式化日期
function formatDate(dateString: string) {
  return new Date(dateString).toLocaleDateString()
}
 */

function formatDateTime(dateString: string) {
  return new Date(dateString).toLocaleString()
}

onMounted(() => {
  fetchApplicationList()
})
</script>

<template>
  <div class="app-container">
    <el-card class="filter-container">
      <el-form :inline="true" :model="queryParams" class="demo-form-inline">
        <el-form-item label="申请状态">
          <el-select v-model="queryParams.status" placeholder="请选择状态" clearable @change="handleQuery" style="width: 160px;" data-testid="student-applications-status-filter">
            <el-option
              v-for="option in statusOptions"
              :key="option.value"
              :label="option.label"
              :value="option.value"
              :data-testid="`student-applications-status-option-${option.value}`"
            />
          </el-select>
        </el-form-item>
        <el-form-item>
          <el-button type="primary" @click="handleQuery" data-testid="student-applications-query-btn">
            查询
          </el-button>
          <el-button @click="resetQuery" data-testid="student-applications-reset-btn">
            重置
          </el-button>
        </el-form-item>
      </el-form>
    </el-card>

    <el-card class="table-container">
      <template #header>
        <div class="card-header">
          <span>我的申请记录</span>
        </div>
      </template>

      <el-table v-loading="loading" :data="applicationList" style="width: 100%">
        <el-table-column prop="jobTitle" label="岗位标题" min-width="180">
          <template #default="{ row }">
            <div class="job-title">
              <strong>{{ row.jobTitle }}</strong>
              <div class="company-name">
                {{ row.employerName }}
              </div>
            </div>
          </template>
        </el-table-column>

        <el-table-column prop="status" label="申请状态" width="100">
          <template #default="{ row }">
            <el-tag :type="getStatusType(row.status)">
              {{ getStatusText(row.status) }}
            </el-tag>
          </template>
        </el-table-column>

        <el-table-column prop="applicationTime" label="申请时间" width="150">
          <template #default="{ row }">
            {{ formatDateTime(row.applicationTime) }}
          </template>
        </el-table-column>

        <el-table-column prop="viewedTime" label="查看时间" width="150">
          <template #default="{ row }">
            {{ row.viewedTime ? formatDateTime(row.viewedTime) : "-" }}
          </template>
        </el-table-column>

        <el-table-column prop="interviewTime" label="面试时间" width="150">
          <template #default="{ row }">
            {{ row.interviewTime ? formatDateTime(row.interviewTime) : "-" }}
          </template>
        </el-table-column>

        <el-table-column prop="employerFeedback" label="企业反馈" min-width="200">
          <template #default="{ row }">
            {{ row.employerFeedback || "-" }}
          </template>
        </el-table-column>

        <el-table-column label="操作" width="100" fixed="right">
          <template #default="{ row }">
            <el-button
              v-if="row.status === 'APPLIED'"
              link
              type="danger"
              @click="handleWithdraw(row)"
              :data-testid="`student-applications-withdraw-${row.id}`"
            >
              撤回
            </el-button>
            <span v-else style="color: #c0c4cc;">-</span>
          </template>
        </el-table-column>
      </el-table>

      <div v-if="total > 0" class="pagination-container">
        <el-pagination
          v-model:current-page="queryParams.page"
          v-model:page-size="queryParams.size"
          :page-sizes="[10, 20, 50, 100]"
          :total="total"
          layout="total, sizes, prev, pager, next, jumper"
          @size-change="handleSizeChange"
          @current-change="handleCurrentChange"
          data-testid="student-applications-pagination"
        />
      </div>

      <div v-else-if="!loading" class="empty-container">
        <el-empty description="暂无申请记录" />
      </div>
    </el-card>
  </div>
</template>

<style scoped>
.filter-container {
  margin-bottom: 20px;
}

.table-container {
  margin-bottom: 20px;
}

.card-header {
  display: flex;
  justify-content: space-between;
  align-items: center;
}

.pagination-container {
  display: flex;
  justify-content: center;
  margin-top: 20px;
}

.empty-container {
  padding: 40px 0;
  text-align: center;
}

.job-title {
  display: flex;
  flex-direction: column;
}

.company-name {
  font-size: 12px;
  color: #909399;
  margin-top: 4px;
}
</style>
