<script lang="ts" setup>
import type {
  AuditStatusResponseData,
  Certificate,
  EmployerCertificateCreateRequest
} from "@/common/apis/certificates/type"
import { ElMessage, ElMessageBox } from "element-plus"
import { onMounted, reactive, ref } from "vue"
import {
  deleteCertificateApi,
  getAuditStatusApi,
  getCertificatesApi,
  isCertificateApprovedApi,
  submitCertificateApi,
  updateCertificateApi
} from "@/common/apis/certificates"

// 状态变量
const certificates = ref<Certificate[]>([])
const auditStatus = ref<AuditStatusResponseData | null>(null)
const isApproved = ref(false)
const loading = ref(false)
const dialogVisible = ref(false)
const isEdit = ref(false)
const currentCertificate = ref<Certificate | null>(null)

// 表单数据
const form = reactive<EmployerCertificateCreateRequest>({
  certificateName: "",
  certificateType: "",
  filePath: "",
  description: ""
})

// 证书类型选项
const certificateTypes = [
  { label: "营业执照", value: "BUSINESS_LICENSE" },
  { label: "税务登记证", value: "TAX_REGISTRATION" },
  { label: "组织机构代码证", value: "ORGANIZATION_CODE" },
  { label: "统一社会信用代码证", value: "UNIFIED_SOCIAL_CREDIT_CODE" },
  { label: "其他资质证书", value: "OTHER" }
]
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
  REJECTED: { label: "已拒绝", type: "danger" }
} as const

// 获取资质证书列表
async function fetchCertificates() {
  loading.value = true
  try {
    const response = await getCertificatesApi()
    if (response.code === 0) {
      certificates.value = response.data || []
    }
  } catch (error) {
    ElMessage.error("获取资质证书列表失败")
    console.error("获取资质证书列表失败:", error)
  } finally {
    loading.value = false
  }
}

// 获取审核状态
async function fetchAuditStatus() {
  try {
    const response = await getAuditStatusApi()
    if (response.code === 0) {
      auditStatus.value = response.data
    }
  } catch (error) {
    console.error("获取审核状态失败:", error)
  }
}

// 检查是否通过审核
async function checkApprovedStatus() {
  try {
    const response = await isCertificateApprovedApi()
    if (response.code === 0) {
      isApproved.value = response.data
    }
  } catch (error) {
    console.error("检查审核状态失败:", error)
  }
}

// 显示添加对话框
function showAddDialog() {
  isEdit.value = false
  Object.assign(form, {
    certificateName: "",
    certificateType: "",
    filePath: "",
    description: ""
  })
  dialogVisible.value = true
}

// 显示编辑对话框
function showEditDialog(certificate: Certificate) {
  isEdit.value = true
  currentCertificate.value = certificate
  Object.assign(form, {
    certificateName: certificate.certificateName,
    certificateType: certificate.certificateType,
    filePath: certificate.filePath || "",
    description: certificate.description || ""
  })
  dialogVisible.value = true
}

// 提交表单
async function submitForm() {
  if (!form.certificateName || !form.certificateType || !form.filePath) {
    ElMessage.warning("请填写必填字段")
    return
  }

  try {
    if (isEdit.value && currentCertificate.value) {
      // 更新证书
      const response = await updateCertificateApi(currentCertificate.value.id, form)
      if (response.code === 0) {
        ElMessage.success("资质证书更新成功")
      }
    } else {
      // 新增证书
      const response = await submitCertificateApi(form)
      if (response.code === 0) {
        ElMessage.success("资质证书提交成功")
      }
    }

    dialogVisible.value = false
    fetchCertificates()
    fetchAuditStatus()
    checkApprovedStatus()
  } catch (error) {
    ElMessage.error(isEdit.value ? "更新资质证书失败" : "提交资质证书失败")
    console.error("提交表单失败:", error)
  }
}

// 删除证书
async function deleteCertificate(certificate: Certificate) {
  if (certificate.auditStatus === "APPROVED") {
    ElMessage.warning("已通过的证书不能删除")
    return
  }

  try {
    await ElMessageBox.confirm(
      "确定要删除该资质证书吗？此操作不可恢复。",
      "删除确认",
      {
        confirmButtonText: "确定",
        cancelButtonText: "取消",
        type: "warning"
      }
    )

    const response = await deleteCertificateApi(certificate.id)
    if (response.code === 0) {
      ElMessage.success("资质证书删除成功")
      fetchCertificates()
      fetchAuditStatus()
      checkApprovedStatus()
    }
  } catch (error) {
    if (error !== "cancel") {
      ElMessage.error("删除资质证书失败")
      console.error("删除资质证书失败:", error)
    }
  }
}

// 打开文件
function openFile(filePath: string) {
  window.open(filePath, "_blank")
}

// 页面加载时获取数据
onMounted(() => {
  fetchCertificates()
  fetchAuditStatus()
  checkApprovedStatus()
})
</script>

<template>
  <div class="app-container certificate-management">
    <!-- 审核状态卡片 -->
    <el-row :gutter="20" style="margin-bottom: 20px;">
      <el-col :span="8">
        <el-card>
          <div class="status-card">
            <div class="status-icon" :class="{ approved: isApproved }">
              <el-icon><Document /></el-icon>
            </div>
            <div class="status-info">
              <div class="status-title">
                资质审核状态
              </div>
              <div class="status-value">
                <el-tag
                  :type="auditStatus?.auditStatus === 'APPROVED' ? 'success'
                    : auditStatus?.auditStatus === 'REJECTED' ? 'danger' : 'warning'"
                  size="large"
                >
                  {{ auditStatus?.auditStatus === 'APPROVED' ? '已通过'
                    : auditStatus?.auditStatus === 'REJECTED' ? '已拒绝' : '待审核' }}
                </el-tag>
              </div>
            </div>
          </div>
        </el-card>
      </el-col>
      <el-col :span="8">
        <el-card>
          <div class="status-card">
            <div class="status-icon">
              <el-icon><Files /></el-icon>
            </div>
            <div class="status-info">
              <div class="status-title">
                证书统计
              </div>
              <div class="status-value">
                {{ auditStatus?.approvedCertificateCount || 0 }} / {{ auditStatus?.certificateCount || 0 }}
              </div>
            </div>
          </div>
        </el-card>
      </el-col>
      <el-col :span="8">
        <el-card>
          <div class="status-card">
            <div class="status-icon">
              <el-icon><InfoFilled /></el-icon>
            </div>
            <div class="status-info">
              <div class="status-title">
                审核意见
              </div>
              <div class="status-comment">
                {{ auditStatus?.auditComment || '暂无审核意见' }}
              </div>
            </div>
          </div>
        </el-card>
      </el-col>
    </el-row>

    <!-- 操作按钮 -->
    <div class="action-bar">
      <el-button type="primary" @click="showAddDialog">
        <el-icon><Plus /></el-icon>
        提交资质证书
      </el-button>
      <el-button @click="fetchCertificates">
        <el-icon><Refresh /></el-icon>
        刷新列表
      </el-button>
    </div>

    <!-- 证书列表 -->
    <el-card>
      <template #header>
        <div class="card-header">
          <span>我的资质证书</span>
        </div>
      </template>

      <el-table
        :data="certificates"
        v-loading="loading"
        style="width: 100%"
      >
        <el-table-column prop="certificateName" label="证书名称" />
        <el-table-column prop="certificateType" label="证书类型">
          <template #default="{ row }">
            {{ certificateTypes.find(t => t.value === row.certificateType)?.label || row.certificateType }}
          </template>
        </el-table-column>
        <el-table-column prop="auditStatus" label="审核状态">
          <template #default="{ row }:{ row: Certificate }">
            <el-tag :type="auditStatusMap[row.auditStatus].type">
              {{ auditStatusMap[row.auditStatus].label }}
            </el-tag>
          </template>
        </el-table-column>
        <el-table-column prop="auditComment" label="审核意见" />
        <el-table-column prop="description" label="描述" show-overflow-tooltip />
        <el-table-column label="操作" width="200">
          <template #default="{ row }">
            <el-button
              v-if="row.auditStatus !== 'APPROVED'"
              type="primary"
              size="small"
              @click="showEditDialog(row)"
            >
              编辑
            </el-button>
            <el-button
              v-if="row.auditStatus !== 'APPROVED'"
              type="danger"
              size="small"
              @click="deleteCertificate(row)"
            >
              删除
            </el-button>
            <el-button
              v-if="row.filePath"
              type="info"
              size="small"
              @click="openFile(row.filePath)"
            >
              查看文件
            </el-button>
          </template>
        </el-table-column>
      </el-table>

      <div v-if="certificates.length === 0 && !loading" class="empty-state">
        <el-empty description="暂无资质证书">
          <el-button type="primary" @click="showAddDialog">
            提交第一个资质证书
          </el-button>
        </el-empty>
      </div>
    </el-card>

    <!-- 提交/编辑对话框 -->
    <el-dialog
      :title="isEdit ? '编辑资质证书' : '提交资质证书'"
      v-model="dialogVisible"
      width="500px"
    >
      <el-form :model="form" label-width="100px">
        <el-form-item label="证书名称" required>
          <el-input v-model="form.certificateName" placeholder="请输入证书名称" />
        </el-form-item>
        <el-form-item label="证书类型" required>
          <el-select v-model="form.certificateType" placeholder="请选择证书类型" style="width: 100%">
            <el-option
              v-for="type in certificateTypes"
              :key="type.value"
              :label="type.label"
              :value="type.value"
            />
          </el-select>
        </el-form-item>
        <el-form-item label="文件路径" required>
          <el-input v-model="form.filePath" placeholder="请输入证书文件路径" />
          <div class="form-help-text">
            请上传证书文件到服务器并获取文件路径
          </div>
        </el-form-item>
        <el-form-item label="描述">
          <el-input
            v-model="form.description"
            type="textarea"
            :rows="3"
            placeholder="请输入证书描述（选填）"
          />
        </el-form-item>
      </el-form>

      <template #footer>
        <div class="dialog-footer">
          <el-button @click="dialogVisible = false">
            取消
          </el-button>
          <el-button type="primary" @click="submitForm">
            {{ isEdit ? '更新' : '提交' }}
          </el-button>
        </div>
      </template>
    </el-dialog>
  </div>
</template>

<style lang="scss" scoped>
.certificate-management {
  .status-card {
    display: flex;
    align-items: center;
    gap: 15px;

    .status-icon {
      font-size: 32px;
      color: var(--el-color-primary);

      &.approved {
        color: var(--el-color-success);
      }
    }

    .status-info {
      flex: 1;

      .status-title {
        font-size: 14px;
        color: var(--el-text-color-secondary);
        margin-bottom: 5px;
      }

      .status-value {
        font-size: 18px;
        font-weight: bold;
        color: var(--el-text-color-primary);
      }

      .status-comment {
        font-size: 14px;
        color: var(--el-text-color-secondary);
        line-height: 1.4;
      }
    }
  }

  .action-bar {
    margin-bottom: 20px;
    display: flex;
    gap: 10px;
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

  .form-help-text {
    font-size: 12px;
    color: var(--el-text-color-secondary);
    margin-top: 5px;
  }

  .dialog-footer {
    text-align: right;
  }
}
</style>
