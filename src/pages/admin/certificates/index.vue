<script lang="ts" setup>
import type { Certificate, CertificateAuditRequest } from "@/pages/admin/apis/type"
import { ElMessage } from "element-plus"
import { computed, onMounted, reactive, ref } from "vue"
import {
  auditCertificateApi,
  batchAuditCertificatesApi,
  getPendingCertificatesApi
} from "@/pages/admin/apis"

// 状态变量
const certificates = ref<Certificate[]>([])
const loading = ref(false)
const dialogVisible = ref(false)
const batchDialogVisible = ref(false)
const selectedCertificates = ref<number[]>([])
const currentCertificate = ref<Certificate | null>(null)

// 筛选状态
const filterStatus = ref<string>("all")
const searchKeyword = ref("")

// 表单数据
const auditForm = reactive<CertificateAuditRequest>({
  auditStatus: "APPROVED",
  auditComment: ""
})

// 批量审核表单
const batchAuditForm = reactive({
  auditStatus: "APPROVED" as "APPROVED" | "REJECTED",
  auditComment: ""
})

// 证书类型选项
const certificateTypes = {
  BUSINESS_LICENSE: "营业执照",
  TAX_REGISTRATION: "税务登记证",
  ORGANIZATION_CODE: "组织机构代码证",
  UNIFIED_SOCIAL_CREDIT_CODE: "统一社会信用代码证",
  OTHER: "其他资质证书"
}

// 为"审核状态映射"定义类型
type AuditStatusType = "warning" | "success" | "danger"
type AuditStatusKey = Certificate["auditStatus"]

interface AuditStatusInfo {
  label: string
  type: AuditStatusType
}

// 审核状态映射
const auditStatusMap: Record<AuditStatusKey, AuditStatusInfo> = {
  PENDING: { label: "待审核", type: "warning" },
  APPROVED: { label: "已通过", type: "success" },
  REJECTED: { label: "已拒绝", type: "danger" },
  REVOKED: { label: "已撤销", type: "warning" }
} as const

// 筛选后的证书列表
const filteredCertificates = computed(() => {
  let result = certificates.value

  if (filterStatus.value !== "all") {
    result = result.filter(cert => cert.auditStatus === filterStatus.value)
  }

  if (searchKeyword.value) {
    const keyword = searchKeyword.value.toLowerCase()
    result = result.filter(cert =>
      cert.certificateName.toLowerCase().includes(keyword)
      || cert.description?.toLowerCase().includes(keyword)
      || cert.companyName?.toLowerCase().includes(keyword)
      || cert.certificateId.toString().includes(keyword)
    )
  }

  return result
})

// 统计数据
const statistics = computed(() => {
  const total = certificates.value.length
  const pending = certificates.value.filter(cert => cert.auditStatus === "PENDING").length
  const approved = certificates.value.filter(cert => cert.auditStatus === "APPROVED").length
  const rejected = certificates.value.filter(cert => cert.auditStatus === "REJECTED").length

  return { total, pending, approved, rejected }
})

// 获取证书列表
async function fetchCertificates() {
  loading.value = true
  try {
    const response = await getPendingCertificatesApi()
    if (response.code === 0) {
      certificates.value = response.data
    } else {
      ElMessage.error(response.message || "获取证书列表失败")
    }
  } catch (error) {
    ElMessage.error("获取证书列表失败")
    console.error("获取证书列表失败:", error)
  } finally {
    loading.value = false
  }
}

// 显示审核对话框
function showAuditDialog(certificate: Certificate) {
  currentCertificate.value = certificate
  Object.assign(auditForm, {
    auditStatus: "APPROVED",
    auditComment: ""
  })
  dialogVisible.value = true
}

// 提交审核
async function submitAudit() {
  if (!currentCertificate.value) return

  if (!auditForm.auditStatus) {
    ElMessage.warning("请选择审核状态")
    return
  }

  try {
    const response = await auditCertificateApi(currentCertificate.value.certificateId, auditForm)
    if (response.code === 0) {
      ElMessage.success("审核完成")
      dialogVisible.value = false

      // 更新本地数据
      const index = certificates.value.findIndex(cert => cert.certificateId === currentCertificate.value?.certificateId)
      if (index !== -1) {
        certificates.value[index] = {
          ...certificates.value[index],
          auditStatus: auditForm.auditStatus,
          auditComment: auditForm.auditComment
        }
      }
    } else {
      ElMessage.error(response.message || "审核失败")
    }
  } catch (error) {
    ElMessage.error("审核失败")
    console.error("审核失败:", error)
  }
}

// 显示批量审核对话框
function showBatchAuditDialog() {
  if (selectedCertificates.value.length === 0) {
    ElMessage.warning("请选择要审核的证书")
    return
  }

  batchAuditForm.auditStatus = "APPROVED"
  batchAuditForm.auditComment = ""
  batchDialogVisible.value = true
}

// 批量审核
async function submitBatchAudit() {
  if (selectedCertificates.value.length === 0) return

  try {
    const response = await batchAuditCertificatesApi(
      selectedCertificates.value,
      batchAuditForm.auditStatus,
      batchAuditForm.auditComment
    )

    if (response.code === 0) {
      ElMessage.success(`批量审核成功，共处理${response.data || selectedCertificates.value.length}个证书`)
      batchDialogVisible.value = false
      selectedCertificates.value = []

      // 刷新列表
      fetchCertificates()
    } else {
      ElMessage.error(response.message || "批量审核失败")
    }
  } catch (error) {
    ElMessage.error("批量审核失败")
    console.error("批量审核失败:", error)
  }
}

// 选择证书
function handleSelectionChange(selection: Certificate[]) {
  selectedCertificates.value = selection.map(cert => cert.certificateId)
}

// 查看证书文件
function viewCertificate(filePath?: string) {
  if (!filePath) {
    ElMessage.warning("无效的文件路径")
    return
  }
  // @todo: 这里的baseUrl需要根据实际情况调整
  const baseUrl = "http://localhost:8080"
  const url = new URL(`${baseUrl}${filePath}`)
  window.open(url, "_blank")
}

// 页面加载时获取数据
onMounted(() => {
  fetchCertificates()
})
</script>

<template>
  <div class="app-container admin-certificate-audit">
    <!-- 统计卡片 -->
    <el-row :gutter="20" style="margin-bottom: 20px;">
      <el-col :span="6">
        <el-card>
          <div class="stat-card">
            <div class="stat-icon">
              <el-icon><Document /></el-icon>
            </div>
            <div class="stat-info">
              <div class="stat-number">
                {{ statistics.total }}
              </div>
              <div class="stat-label">
                总证书数
              </div>
            </div>
          </div>
        </el-card>
      </el-col>
      <el-col :span="6">
        <el-card>
          <div class="stat-card">
            <div class="stat-icon warning">
              <el-icon><Clock /></el-icon>
            </div>
            <div class="stat-info">
              <div class="stat-number">
                {{ statistics.pending }}
              </div>
              <div class="stat-label">
                待审核
              </div>
            </div>
          </div>
        </el-card>
      </el-col>
      <el-col :span="6">
        <el-card>
          <div class="stat-card">
            <div class="stat-icon success">
              <el-icon><CircleCheck /></el-icon>
            </div>
            <div class="stat-info">
              <div class="stat-number">
                {{ statistics.approved }}
              </div>
              <div class="stat-label">
                已通过
              </div>
            </div>
          </div>
        </el-card>
      </el-col>
      <el-col :span="6">
        <el-card>
          <div class="stat-card">
            <div class="stat-icon danger">
              <el-icon><CircleClose /></el-icon>
            </div>
            <div class="stat-info">
              <div class="stat-number">
                {{ statistics.rejected }}
              </div>
              <div class="stat-label">
                已拒绝
              </div>
            </div>
          </div>
        </el-card>
      </el-col>
    </el-row>

    <!-- 筛选和操作 -->
    <el-card style="margin-bottom: 20px;">
      <div class="filter-bar">
        <div class="filter-left">
          <el-input
            v-model="searchKeyword"
            placeholder="搜索证书名称、描述或企业名称"
            style="width: 300px;"
            clearable
          >
            <template #prefix>
              <el-icon><Search /></el-icon>
            </template>
          </el-input>

          <el-select v-model="filterStatus" placeholder="筛选状态" style="width: 150px; margin-left: 10px;">
            <el-option label="全部状态" value="all" />
            <el-option label="待审核" value="PENDING" />
            <el-option label="已通过" value="APPROVED" />
            <el-option label="已拒绝" value="REJECTED" />
          </el-select>
        </div>

        <div class="filter-right">
          <el-button
            type="primary"
            :disabled="selectedCertificates.length === 0"
            @click="showBatchAuditDialog"
          >
            <el-icon><Check /></el-icon>
            批量审核 ({{ selectedCertificates.length }})
          </el-button>
          <el-button @click="fetchCertificates">
            <el-icon><Refresh /></el-icon>
            刷新
          </el-button>
        </div>
      </div>
    </el-card>

    <!-- 证书列表 -->
    <el-card>
      <template #header>
        <div class="card-header">
          <span>企业资质审核</span>
        </div>
      </template>

      <el-table
        :data="filteredCertificates"
        v-loading="loading"
        style="width: 100%"
        @selection-change="handleSelectionChange"
      >
        <el-table-column type="selection" width="55" />
        <el-table-column prop="certificateId" label="ID" width="80" />
        <el-table-column prop="companyName" label="企业名称" min-width="150" />
        <el-table-column prop="certificateName" label="证书名称" min-width="120" />
        <el-table-column prop="certificateType" label="证书类型" min-width="120">
          <template #default="{ row }:{ row: Certificate }">
            {{ certificateTypes[row.certificateType] || row.certificateType }}
          </template>
        </el-table-column>
        <el-table-column prop="auditStatus" label="审核状态" width="100">
          <template #default="{ row }:{ row: Certificate }">
            <el-tag :type="auditStatusMap[row.auditStatus].type">
              {{ auditStatusMap[row.auditStatus].label }}
            </el-tag>
          </template>
        </el-table-column>
        <el-table-column prop="auditComment" label="审核意见" min-width="150" show-overflow-tooltip />
        <el-table-column prop="createdAt" label="提交时间" width="180" />
        <el-table-column label="操作" width="200" fixed="right">
          <template #default="{ row }">
            <el-button
              v-if="row.auditStatus === 'PENDING'"
              type="primary"
              size="small"
              @click="showAuditDialog(row)"
            >
              审核
            </el-button>
            <el-button
              v-if="row.filePath"
              type="info"
              size="small"
              @click="viewCertificate(row.filePath)"
            >
              查看文件
            </el-button>
          </template>
        </el-table-column>
      </el-table>

      <div v-if="filteredCertificates.length === 0 && !loading" class="empty-state">
        <el-empty description="暂无证书数据" />
      </div>
    </el-card>

    <!-- 审核对话框 -->
    <el-dialog
      title="审核资质证书"
      v-model="dialogVisible"
      width="500px"
    >
      <div v-if="currentCertificate" class="audit-info">
        <div class="info-item">
          <span class="label">企业名称：</span>
          <span>{{ currentCertificate.companyName }}</span>
        </div>
        <div class="info-item">
          <span class="label">证书名称：</span>
          <span>{{ currentCertificate.certificateName }}</span>
        </div>
        <div class="info-item">
          <span class="label">证书类型：</span>
          <span>{{ certificateTypes[currentCertificate.certificateType] || currentCertificate.certificateType }}</span>
        </div>
        <div class="info-item">
          <span class="label">描述：</span>
          <span>{{ currentCertificate.description || '无' }}</span>
        </div>
        <div class="info-item">
          <el-button type="warning" @click="viewCertificate(currentCertificate.filePath)">
            查看文件
          </el-button>
        </div>
      </div>

      <el-form :model="auditForm" label-width="100px" style="margin-top: 20px;">
        <el-form-item label="审核状态" required>
          <el-radio-group v-model="auditForm.auditStatus">
            <el-radio label="APPROVED">
              通过
            </el-radio>
            <el-radio label="REJECTED">
              拒绝
            </el-radio>
          </el-radio-group>
        </el-form-item>

        <el-form-item label="审核意见">
          <el-input
            v-model="auditForm.auditComment"
            type="textarea"
            :rows="3"
            placeholder="请输入审核意见（选填）"
          />
        </el-form-item>
      </el-form>

      <template #footer>
        <div class="dialog-footer">
          <el-button @click="dialogVisible = false">
            取消
          </el-button>
          <el-button type="primary" @click="submitAudit">
            确认审核
          </el-button>
        </div>
      </template>
    </el-dialog>

    <!-- 批量审核对话框 -->
    <el-dialog
      title="批量审核资质证书"
      v-model="batchDialogVisible"
      width="500px"
    >
      <div class="batch-info">
        <el-alert
          :title="`已选择 ${selectedCertificates.length} 个证书进行批量审核`"
          type="info"
          :closable="false"
        />
      </div>

      <el-form :model="batchAuditForm" label-width="100px" style="margin-top: 20px;">
        <el-form-item label="审核状态" required>
          <el-radio-group v-model="batchAuditForm.auditStatus">
            <el-radio label="APPROVED">
              通过
            </el-radio>
            <el-radio label="REJECTED">
              拒绝
            </el-radio>
          </el-radio-group>
        </el-form-item>

        <el-form-item label="审核意见">
          <el-input
            v-model="batchAuditForm.auditComment"
            type="textarea"
            :rows="3"
            placeholder="请输入审核意见（选填）"
          />
        </el-form-item>
      </el-form>

      <template #footer>
        <div class="dialog-footer">
          <el-button @click="batchDialogVisible = false">
            取消
          </el-button>
          <el-button type="primary" @click="submitBatchAudit">
            确认批量审核
          </el-button>
        </div>
      </template>
    </el-dialog>
  </div>
</template>

<style lang="scss" scoped>
.admin-certificate-audit {
  .stat-card {
    display: flex;
    align-items: center;
    gap: 15px;

    .stat-icon {
      font-size: 24px;
      color: var(--el-color-primary);

      &.warning {
        color: var(--el-color-warning);
      }

      &.success {
        color: var(--el-color-success);
      }

      &.danger {
        color: var(--el-color-danger);
      }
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

  .filter-bar {
    display: flex;
    justify-content: space-between;
    align-items: center;

    .filter-left {
      display: flex;
      align-items: center;
    }

    .filter-right {
      display: flex;
      gap: 10px;
    }
  }

  .card-header {
    display: flex;
    justify-content: space-between;
    align-items: center;
  }

  .empty-state {
    text-align: center;
    padding: 40px 0;
  }

  .audit-info {
    .info-item {
      margin-bottom: 10px;

      .label {
        font-weight: bold;
        color: var(--el-text-color-secondary);
        margin-right: 10px;
      }
    }
  }

  .batch-info {
    margin-bottom: 20px;
  }

  .dialog-footer {
    text-align: right;
  }
}
</style>
