<script setup lang="ts">
import type { JobDetail, JobStatus } from "../types"
import { ElMessage, ElMessageBox } from "element-plus"
import { onMounted, reactive, ref } from "vue"
import { useRouter } from "vue-router"
import { deleteJobApi, getEmployerJobsApi, publishJobApi } from "../api"
import { getStatusText, getStatusType } from "../utils"

const router = useRouter()

const loading = ref(false)
const jobList = ref<JobDetail[]>([])
const total = ref(0)

const queryParams = reactive({
  status: "" as JobStatus | "",
  page: 1,
  size: 10
})

async function fetchJobList() {
  loading.value = true
  try {
    const response = await getEmployerJobsApi({
      status: queryParams.status || undefined,
      page: queryParams.page,
      size: queryParams.size
    })
    if (response.code === 0) {
      jobList.value = response.data || []
      total.value = jobList.value.length
    } else {
      ElMessage.error(response.message || "获取岗位列表失败")
    }
  } catch (error) {
    console.error("获取岗位列表失败:", error)
    ElMessage.error("获取岗位列表失败")
  } finally {
    loading.value = false
  }
}

function handleQuery() {
  queryParams.page = 1
  fetchJobList()
}

function resetQuery() {
  queryParams.status = ""
  queryParams.page = 1
  fetchJobList()
}

function handleSizeChange(val: number) {
  queryParams.size = val
  fetchJobList()
}

function handleCurrentChange(val: number) {
  queryParams.page = val
  fetchJobList()
}

function handleCreate() {
  router.push("/jobs/create")
}

function handleView(row: JobDetail) {
  router.push(`/jobs/detail/${row.jobId}`)
}

function handleEdit(row: JobDetail) {
  router.push(`/jobs/edit/${row.jobId}`)
}

async function handlePublish(row: JobDetail) {
  try {
    await ElMessageBox.confirm("确定要发布该岗位吗？", "提示", {
      type: "warning"
    })

    const response = await publishJobApi(row.jobId)
    if (response.code === 0) {
      ElMessage.success("岗位发布成功")
      fetchJobList()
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

async function handleDelete(row: JobDetail) {
  try {
    await ElMessageBox.confirm("确定要删除该岗位吗？删除后无法恢复！", "警告", {
      type: "warning",
      confirmButtonText: "确定删除",
      confirmButtonClass: "el-button--danger"
    })

    const response = await deleteJobApi(row.jobId)
    if (response.code === 0) {
      ElMessage.success("删除成功")
      fetchJobList()
    } else {
      ElMessage.error(response.message || "删除失败")
    }
  } catch (error) {
    if (error !== "cancel") {
      console.error("删除岗位失败:", error)
      ElMessage.error("删除失败")
    }
  }
}

onMounted(() => {
  fetchJobList()
})
</script>

<template>
  <div class="app-container">
    <el-card class="filter-container">
      <el-form :inline="true" :model="queryParams" class="demo-form-inline">
        <el-form-item label="岗位状态">
          <el-select v-model="queryParams.status" placeholder="请选择状态" clearable @change="handleQuery" style="width: 160px;" data-testid="employer-jobs-status-filter">
            <el-option label="草稿" value="DRAFT" data-testid="employer-jobs-status-draft" />
            <el-option label="已发布" value="PUBLISHED" data-testid="employer-jobs-status-published" />
            <el-option label="已关闭" value="CLOSED" data-testid="employer-jobs-status-closed" />
            <el-option label="已取消" value="CANCELLED" data-testid="employer-jobs-status-cancelled" />
          </el-select>
        </el-form-item>
        <el-form-item>
          <el-button type="primary" @click="handleQuery" data-testid="employer-jobs-query-btn">
            查询
          </el-button>
          <el-button @click="resetQuery" data-testid="employer-jobs-reset-btn">
            重置
          </el-button>
        </el-form-item>
      </el-form>
    </el-card>

    <el-card class="table-container">
      <template #header>
        <div class="card-header">
          <span>岗位列表</span>
          <el-button type="primary" @click="handleCreate" data-testid="employer-jobs-create-btn">
            发布新岗位
          </el-button>
        </div>
      </template>

      <el-table v-loading="loading" :data="jobList" style="width: 100%">
        <el-table-column prop="jobTitle" label="岗位标题" min-width="150" />
        <el-table-column prop="category" label="岗位分类" width="120" />
        <el-table-column prop="location" label="工作地点" width="120" />
        <el-table-column prop="requiredNumber" label="需求人数" width="100" />
        <el-table-column prop="salaryStandard" label="薪资标准" width="120" />
        <el-table-column prop="status" label="状态" width="100">
          <template #default="{ row }">
            <el-tag :type="getStatusType(row.status)">
              {{ getStatusText(row.status) }}
            </el-tag>
          </template>
        </el-table-column>
        <el-table-column prop="createdAt" label="创建时间" width="160" />
        <el-table-column label="操作" width="200" fixed="right">
          <template #default="{ row }">
            <el-button link type="primary" @click="handleView(row)" :data-testid="`employer-jobs-view-${row.jobId}`">
              查看
            </el-button>
            <el-button v-if="row.status === 'DRAFT'" link type="primary" @click="handleEdit(row)" :data-testid="`employer-jobs-edit-${row.jobId}`">
              编辑
            </el-button>
            <el-button v-if="row.status === 'DRAFT'" link type="success" @click="handlePublish(row)" :data-testid="`employer-jobs-publish-${row.jobId}`">
              发布
            </el-button>
            <el-button v-if="row.status !== 'PUBLISHED'" link type="danger" @click="handleDelete(row)" :data-testid="`employer-jobs-delete-${row.jobId}`">
              删除
            </el-button>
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
          data-testid="employer-jobs-pagination"
        />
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
</style>
