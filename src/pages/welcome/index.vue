<script setup lang="ts">
import type { JobDetail } from "../jobs/types/index"
import { ElMessage } from "element-plus"
import { computed, onMounted, reactive, ref } from "vue"
import { useRouter } from "vue-router"
import { getToken } from "@/common/utils/cache/cookies"
import { getPublishedJobsApi } from "../jobs/api"

const router = useRouter()

const loading = ref(false)
const jobList = ref<JobDetail[]>([])
const total = ref(0)

// 计算用户是否已登录
const isLoggedIn = computed(() => !!getToken())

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

function goToLogin() {
  router.push("/login")
}

function goToRegister() {
  router.push("/register")
}

onMounted(() => {
  fetchJobList()
})
</script>

<template>
  <div class="app-container">
    <!-- 欢迎横幅 -->
    <div class="welcome-banner">
      <div class="welcome-content">
        <h1 class="welcome-title">
          欢迎来到校园兼职平台
        </h1>
        <p class="welcome-subtitle">
          发现优质兼职机会，开启您的职业发展之旅
        </p>

        <!-- 如果未登录，显示登录/注册按钮 -->
        <div v-if="!isLoggedIn" class="auth-buttons">
          <el-button type="primary" size="large" @click="goToLogin">
            立即登录
          </el-button>
          <el-button size="large" @click="goToRegister">
            注册账号
          </el-button>
        </div>

        <!-- 如果已登录，显示欢迎信息 -->
        <div v-else class="user-welcome">
          <p class="welcome-message">
            欢迎回来！您可以浏览兼职岗位并投递简历
          </p>
        </div>
      </div>
    </div>

    <el-card class="filter-container">
      <el-form :inline="true" :model="queryParams" class="demo-form-inline">
        <el-form-item label="关键词">
          <el-input
            v-model="queryParams.keyword"
            placeholder="搜索岗位标题或描述"
            clearable
            @keyup.enter="handleQuery"
          />
        </el-form-item>
        <el-form-item label="岗位分类">
          <el-select v-model="queryParams.category" placeholder="请选择分类" clearable @change="handleQuery" style="width: 160px;">
            <el-option label="技术类" value="技术类" />
            <el-option label="服务类" value="服务类" />
            <el-option label="教育类" value="教育类" />
            <el-option label="销售类" value="销售类" />
            <el-option label="行政类" value="行政类" />
            <el-option label="设计类" value="设计类" />
            <el-option label="其他" value="其他" />
          </el-select>
        </el-form-item>
        <el-form-item label="工作地点">
          <el-input
            v-model="queryParams.location"
            placeholder="请输入工作地点"
            clearable
            @keyup.enter="handleQuery"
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
          />
        </el-form-item>
        <el-form-item>
          <el-button type="primary" @click="handleQuery">
            查询
          </el-button>
          <el-button @click="resetQuery">
            重置
          </el-button>
        </el-form-item>
      </el-form>
    </el-card>

    <el-card class="table-container">
      <template #header>
        <div class="card-header">
          <span>最新兼职岗位</span>
          <span v-if="!isLoggedIn" class="tip-text">登录后可申请心仪岗位</span>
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
            <el-button link type="primary" @click="handleView(row)">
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
        />
      </div>

      <div v-else-if="!loading" class="empty-container">
        <el-empty description="暂无兼职信息" />
      </div>
    </el-card>
  </div>
</template>

<style scoped>
.app-container {
  padding: 20px;
  max-width: 1200px;
  margin: 0 auto;
}

.welcome-banner {
  background: linear-gradient(135deg, #667eea 0%, #764ba2 100%);
  color: white;
  padding: 60px 20px;
  margin-bottom: 30px;
  border-radius: 12px;
  text-align: center;
}

.welcome-content {
  max-width: 600px;
  margin: 0 auto;
}

.welcome-title {
  font-size: 2.5rem;
  font-weight: bold;
  margin-bottom: 16px;
  text-shadow: 2px 2px 4px rgba(0, 0, 0, 0.3);
}

.welcome-subtitle {
  font-size: 1.2rem;
  margin-bottom: 30px;
  opacity: 0.9;
}

.auth-buttons {
  display: flex;
  gap: 16px;
  justify-content: center;
}

.user-welcome {
  margin-top: 20px;
}

.welcome-message {
  font-size: 1.1rem;
  opacity: 0.9;
}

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

.tip-text {
  color: #909399;
  font-size: 0.9rem;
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

.mx-2 {
  margin: 0 8px;
}

@media (max-width: 768px) {
  .welcome-title {
    font-size: 2rem;
  }

  .welcome-subtitle {
    font-size: 1rem;
  }

  .auth-buttons {
    flex-direction: column;
    align-items: center;
  }

  .app-container {
    padding: 10px;
  }
}
</style>
