<script lang="ts" setup>
import type { AuditHistory } from "@/pages/admin/apis/type"
import { ElMessage } from "element-plus"
import { onMounted, ref } from "vue"
import { getAuditHistoryApi } from "@/pages/admin/apis"

const loading = ref(false)
const auditHistory = ref<AuditHistory[]>([])
interface SearchForm {
  certificateId: string
  employerId: string
  adminId: string
  toStatus: "PENDING" | "APPROVED" | "REJECTED" | "REVOKED"
  limit: number
}

const searchForm = ref<SearchForm>({
  certificateId: "",
  employerId: "",
  adminId: "",
  toStatus: "PENDING" as "PENDING" | "APPROVED" | "REJECTED" | "REVOKED",
  limit: 20
})

function getStatusTagType(status: string) {
  switch (status) {
    case "PENDING": return "warning"
    case "APPROVED": return "success"
    case "REJECTED": return "danger"
    case "REVOKED": return "info"
    default: return "info"
  }
}

function getStatusText(status: string) {
  switch (status) {
    case "PENDING": return "待审核"
    case "APPROVED": return "已通过"
    case "REJECTED": return "已拒绝"
    case "REVOKED": return "已撤销"
    default: return "未知"
  }
}

async function loadAuditHistory() {
  loading.value = true
  try {
    const params = {
      ...searchForm.value,
      certificateId: searchForm.value.certificateId ? Number.parseInt(searchForm.value.certificateId) : undefined,
      employerId: searchForm.value.employerId ? Number.parseInt(searchForm.value.employerId) : undefined,
      adminId: searchForm.value.adminId ? Number.parseInt(searchForm.value.adminId) : undefined,
      toStatus: searchForm.value.toStatus || undefined,
      limit: searchForm.value.limit
    }

    const response = await getAuditHistoryApi(params)
    if (response.code === 0) {
      auditHistory.value = response.data
    } else {
      ElMessage.error(response.message || "获取审核历史失败")
    }
  } catch (error) {
    console.error("获取审核历史失败:", error)
    ElMessage.error("获取审核历史失败")
  } finally {
    loading.value = false
  }
}

function handleSearch() {
  loadAuditHistory()
}

function handleReset() {
  searchForm.value = {
    certificateId: "",
    employerId: "",
    adminId: "",
    toStatus: "PENDING" as "PENDING" | "APPROVED" | "REJECTED" | "REVOKED",
    limit: 20
  }
  loadAuditHistory()
}

onMounted(() => {
  loadAuditHistory()
})
</script>

<template>
  <div class="app-container audit-history">
    <el-card>
      <template #header>
        <div class="card-header">
          <span>审核历史记录</span>
        </div>
      </template>

      <!-- 搜索表单 -->
      <el-form :model="searchForm" inline class="search-form">
        <el-form-item label="证书ID">
          <el-input v-model="searchForm.certificateId" placeholder="请输入证书ID" clearable />
        </el-form-item>
        <el-form-item label="企业ID">
          <el-input v-model="searchForm.employerId" placeholder="请输入企业ID" clearable />
        </el-form-item>
        <el-form-item label="管理员ID">
          <el-input v-model="searchForm.adminId" placeholder="请输入管理员ID" clearable />
        </el-form-item>
        <el-form-item label="审核状态">
          <el-select v-model="searchForm.toStatus" placeholder="请选择审核状态" clearable>
            <el-option label="待审核" value="PENDING" />
            <el-option label="已通过" value="APPROVED" />
            <el-option label="已拒绝" value="REJECTED" />
            <el-option label="已撤销" value="REVOKED" />
          </el-select>
        </el-form-item>
        <el-form-item label="限制数量">
          <el-input-number v-model="searchForm.limit" :min="1" :max="100" placeholder="请输入限制数量" />
        </el-form-item>
        <el-form-item>
          <el-button type="primary" @click="handleSearch">
            搜索
          </el-button>
          <el-button @click="handleReset">
            重置
          </el-button>
        </el-form-item>
      </el-form>

      <!-- 审核历史列表 -->
      <el-table
        v-loading="loading"
        :data="auditHistory"
        style="width: 100%"
      >
        <el-table-column prop="historyId" label="历史ID" width="80" />
        <el-table-column prop="certificateId" label="证书ID" width="80" />
        <el-table-column prop="employerId" label="企业ID" width="80" />
        <el-table-column prop="companyName" label="企业名称" min-width="150" />
        <el-table-column prop="certificateName" label="证书名称" min-width="120" />
        <el-table-column prop="fromStatus" label="原状态" width="100">
          <template #default="{ row }">
            <el-tag :type="getStatusTagType(row.fromStatus)">
              {{ getStatusText(row.fromStatus) }}
            </el-tag>
          </template>
        </el-table-column>
        <el-table-column prop="toStatus" label="新状态" width="100">
          <template #default="{ row }">
            <el-tag :type="getStatusTagType(row.toStatus)">
              {{ getStatusText(row.toStatus) }}
            </el-tag>
          </template>
        </el-table-column>
        <el-table-column prop="adminName" label="审核管理员" width="120" />
        <el-table-column prop="auditComment" label="审核意见" min-width="150" show-overflow-tooltip />
        <el-table-column prop="createdAt" label="审核时间" width="180" />
      </el-table>

      <div v-if="auditHistory.length === 0 && !loading" class="empty-state">
        <el-empty description="暂无审核历史记录" />
      </div>
    </el-card>
  </div>
</template>

<style lang="scss" scoped>
.audit-history {
  .card-header {
    display: flex;
    justify-content: space-between;
    align-items: center;
  }

  .search-form {
    margin-bottom: 20px;
  }

  .empty-state {
    text-align: center;
    padding: 40px 0;
  }
}
</style>
