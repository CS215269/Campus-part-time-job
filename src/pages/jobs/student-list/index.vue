<script setup lang="ts">
import type { JobDetail } from "../types"
import { ElMessage } from "element-plus"
import { onMounted, reactive, ref } from "vue"
import { useRouter } from "vue-router"
import { getPublishedJobsApi } from "../api"

const router = useRouter()

const loading = ref(false)
const jobList = ref<JobDetail[]>([])
const total = ref(0)

const queryParams = reactive({
  category: "",
  location: "",
  keyword: "",
  minSalaryAmount: 0,
  maxSalaryAmount: 0,
  page: 1,
  size: 10
})

async function fetchJobList() {
  loading.value = true
  try {
    const response = await getPublishedJobsApi()
    if (response.code === 0) {
      // 过滤和搜索逻辑在前端处理
      let filteredData = response.data || []

      if (queryParams.category) {
        filteredData = filteredData.filter(job => job.category === queryParams.category)
      }

      if (queryParams.location) {
        filteredData = filteredData.filter(job => job.location.includes(queryParams.location))
      }

      if (queryParams.minSalaryAmount) {
        filteredData = filteredData.filter(job => job.salaryAmount > queryParams.minSalaryAmount)
        if (queryParams.maxSalaryAmount && queryParams.maxSalaryAmount < queryParams.minSalaryAmount) {
          queryParams.maxSalaryAmount = queryParams.minSalaryAmount + 100
        }
        filteredData = filteredData.filter(job => job.salaryAmount < queryParams.maxSalaryAmount)
      }
      if (queryParams.keyword) {
        filteredData = filteredData.filter(job =>
          job.jobTitle.includes(queryParams.keyword)
          || job.jobDescription.includes(queryParams.keyword)
        )
      }

      // 分页处理
      const startIndex = (queryParams.page - 1) * queryParams.size
      const endIndex = startIndex + queryParams.size
      jobList.value = filteredData.slice(startIndex, endIndex)
      total.value = filteredData.length
    } else {
      ElMessage.error(response.message || "获取兼职列表失败")
    }
  } catch (error) {
    console.error("获取兼职列表失败:", error)
    ElMessage.error("获取兼职列表失败")
  } finally {
    loading.value = false
  }
}

function handleQuery() {
  queryParams.page = 1
  fetchJobList()
}

function resetQuery() {
  queryParams.category = ""
  queryParams.location = ""
  queryParams.keyword = ""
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

function handleView(row: JobDetail) {
  console.log("查看岗位详情:", row)
  router.push(`/job-market/detail/${row.jobId}`)
}

onMounted(() => {
  fetchJobList()
})
</script>

<template>
  <div class="app-container">
    <el-card class="filter-container">
      <el-form :inline="true" :model="queryParams" class="demo-form-inline">
        <el-form-item label="关键词">
          <el-input
            v-model="queryParams.keyword"
            placeholder="搜索岗位标题或描述"
            clearable
            @keyup.enter="handleQuery"
            data-testid="student-jobs-keyword"
          />
        </el-form-item>
        <el-form-item label="岗位分类">
          <el-select v-model="queryParams.category" placeholder="请选择分类" clearable @change="handleQuery" style="width: 160px;" data-testid="student-jobs-category">
            <el-option label="技术类" value="技术类" data-testid="student-jobs-category-tech" />
            <el-option label="服务类" value="服务类" data-testid="student-jobs-category-service" />
            <el-option label="教育类" value="教育类" data-testid="student-jobs-category-education" />
            <el-option label="销售类" value="销售类" data-testid="student-jobs-category-sales" />
            <el-option label="行政类" value="行政类" data-testid="student-jobs-category-admin" />
            <el-option label="设计类" value="设计类" data-testid="student-jobs-category-design" />
            <el-option label="其他" value="其他" data-testid="student-jobs-category-other" />
          </el-select>
        </el-form-item>
        <el-form-item label="工作地点">
          <el-input
            v-model="queryParams.location"
            placeholder="请输入工作地点"
            clearable
            @keyup.enter="handleQuery"
            data-testid="student-jobs-location"
          />
        </el-form-item>
        <el-form-item label="薪资范围">
          <el-input
            v-model.number="queryParams.minSalaryAmount"
            placeholder="最低薪资"
            type="number"
            min="0"
            clearable
            style="width: 100px;"
            @keyup.enter="handleQuery"
            data-testid="student-jobs-min-salary"
          />
          <span class="mx-2">-</span>
          <el-input
            v-model.number="queryParams.maxSalaryAmount"
            placeholder="最高薪资"
            type="number"
            :min="queryParams.minSalaryAmount"
            clearable
            style="width: 100px;"
            @keyup.enter="handleQuery"
            data-testid="student-jobs-max-salary"
          />
        </el-form-item>
        <el-form-item>
          <el-button type="primary" @click="handleQuery" data-testid="student-jobs-search-btn">
            查询
          </el-button>
          <el-button @click="resetQuery" data-testid="student-jobs-reset-btn">
            重置
          </el-button>
        </el-form-item>
      </el-form>
    </el-card>

    <el-card class="table-container">
      <template #header>
        <div class="card-header">
          <span>兼职列表</span>
        </div>
      </template>

      <el-table v-loading="loading" :data="jobList" style="width: 100%">
        <el-table-column prop="jobTitle" label="岗位标题" min-width="180">
          <template #default="{ row }">
            <div class="job-title">
              <strong>{{ row.jobTitle }}</strong>
              <el-tag v-if="row.isSchoolInternal" type="success" size="small" class="ml-2">
                校内
              </el-tag>
              <el-tag v-else type="info" size="small" class="ml-2">
                校外
              </el-tag>
            </div>
          </template>
        </el-table-column>
        <el-table-column prop="category" label="岗位分类" width="100" />
        <el-table-column prop="location" label="工作地点" width="120" />
        <el-table-column prop="workTime" label="工作时间" width="120" />
        <el-table-column prop="requiredNumber" label="需求人数" width="90" />
        <el-table-column prop="salaryAmount" label="薪资" width="100">
          <template #default="{ row }">
            {{ row.salaryAmount }}元/{{ row.salaryStandard }}
          </template>
        </el-table-column>
        <el-table-column prop="applicationDeadline" label="截止日期" width="120">
          <template #default="{ row }">
            {{ new Date(row.applicationDeadline).toLocaleDateString() }}
          </template>
        </el-table-column>
        <el-table-column label="操作" width="100" fixed="right">
          <template #default="{ row }">
            <el-button link type="primary" @click="handleView(row)" :data-testid="`student-jobs-view-detail-${row.jobId}`">
              查看详情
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
          data-testid="student-jobs-pagination"
        />
      </div>

      <div v-else-if="!loading" class="empty-container">
        <el-empty description="暂无兼职信息" />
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
  align-items: center;
}

.ml-2 {
  margin-left: 8px;
}
</style>
