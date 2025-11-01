<script lang="ts" setup>
import type { UploadProps } from "element-plus"
import type {
  AuditStatusResponseData,
  Certificate
} from "@/common/apis/certificates/type"
import {
  Document,
  Files,
  InfoFilled,
  Plus,
  Refresh,
  Upload
} from "@element-plus/icons-vue"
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
const form = reactive({
  certificateName: "",
  certificateType: "",
  file: null as File | null,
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
    file: null,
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
    file: null,
    description: certificate.description || ""
  })
  dialogVisible.value = true
}

// 提交表单
async function submitForm() {
  if (!form.certificateName || !form.certificateType) {
    ElMessage.warning("请填写必填字段")
    return
  }

  if (!isEdit.value && !form.file) {
    ElMessage.warning("请选择证书文件")
    return
  }

  try {
    if (isEdit.value && currentCertificate.value) {
      // 更新证书
      const response = await updateCertificateApi(
        currentCertificate.value.id,
        form.certificateName,
        form.certificateType,
        form.description,
        form.file || undefined
      )
      if (response.code === 0) {
        ElMessage.success("资质证书更新成功")
      }
    } else {
      // 新增证书
      const response = await submitCertificateApi(
        form.certificateName,
        form.certificateType,
        form.description,
        form.file!
      )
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

/**
 *
 * @param relativePath 相对路径或完整URL
 */
function openFile(relativePath: string) {
  // 如果已经是完整URL则直接返回
  if (relativePath.startsWith("http")) {
    const url = new URL(relativePath)
    window.open(url.toString(), "_blank")
  }

  // 否则构建完整URL
  // @todo: 这里的baseUrl需要根据实际情况调整
  const baseUrl = "http://localhost:8080"
  const url = new URL(`${baseUrl}${relativePath}`)
  window.open(url.toString(), "_blank")
}
// 处理文件选择
const handleFileChange: UploadProps["onChange"] = (uploadFile) => {
  // 检查文件扩展名
  const allowedExtensions = [".jpg", ".jpeg", ".png", ".pdf", ".doc", ".docx"]
  const fileName = uploadFile.name.toLowerCase()
  const hasValidExtension = allowedExtensions.some(ext => fileName.endsWith(ext))

  // 验证文件大小 (10MB)
  const maxSize = 10 * 1024 * 1024
  if (uploadFile.size && uploadFile.size > maxSize) {
    ElMessage.error("文件大小不能超过10MB")
    return false
  }

  // 如果扩展名有效，直接通过
  if (hasValidExtension) {
    if (uploadFile.raw instanceof File) {
      form.file = uploadFile.raw
    }
    return true
  }

  // 如果扩展名无效，再检查 MIME 类型（如果有的话）
  const fileWithType = uploadFile as any
  if (fileWithType.type) {
    const allowedTypes = [
      "image/jpeg",
      "image/jpg",
      "image/png",
      "application/pdf",
      "application/msword",
      "application/vnd.openxmlformats-officedocument.wordprocessingml.document"
    ]

    if (!allowedTypes.includes(fileWithType.type)) {
      ElMessage.error("只支持图片文件、PDF文件和Word文档 (jpg, jpeg, png, pdf, doc, docx)")
      return false
    }
  }
  if (uploadFile.raw instanceof File) {
    form.file = uploadFile.raw
  }
  return true
}

// 处理文件上传
/*
function handleFileUpload(event: Event) {
  const target = event.target as HTMLInputElement
  const file = target.files?.[0]
  if (file) {
    handleFileChange(file)
  }
} */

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
      <el-button type="primary" @click="showAddDialog" data-testid="certificates-submit-btn">
        <el-icon><Plus /></el-icon>
        提交资质证书
      </el-button>
      <el-button @click="fetchCertificates" data-testid="certificates-refresh-btn">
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
        <el-table-column label="操作" min-width="300">
          <template #default="{ row }">
            <el-button
              v-if="row.auditStatus !== 'APPROVED'"
              type="primary"
              size="small"
              @click="showEditDialog(row)"
              :data-testid="`certificates-edit-${row.id}`"
            >
              编辑
            </el-button>
            <el-button
              v-if="row.auditStatus !== 'APPROVED'"
              type="danger"
              size="small"
              @click="deleteCertificate(row)"
              :data-testid="`certificates-delete-${row.id}`"
            >
              删除
            </el-button>
            <el-button
              v-if="row.filePath"
              type="info"
              size="small"
              @click="openFile(row.filePath)"
              :data-testid="`certificates-view-file-${row.id}`"
            >
              查看文件
            </el-button>
          </template>
        </el-table-column>
      </el-table>

      <div v-if="certificates.length === 0 && !loading" class="empty-state">
        <el-empty description="暂无资质证书">
          <el-button type="primary" @click="showAddDialog" data-testid="certificates-empty-submit-btn">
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
          <el-input v-model="form.certificateName" placeholder="请输入证书名称" data-testid="certificates-form-name" />
        </el-form-item>
        <el-form-item label="证书类型" required>
          <el-select v-model="form.certificateType" placeholder="请选择证书类型" style="width: 100%" data-testid="certificates-form-type">
            <el-option
              v-for="type in certificateTypes"
              :key="type.value"
              :label="type.label"
              :value="type.value"
              :data-testid="`certificates-form-type-${type.value}`"
            />
          </el-select>
        </el-form-item>
        <el-form-item label="证书文件" :required="!isEdit">
          <el-upload
            class="certificate-upload"
            :auto-upload="false"
            :show-file-list="true"
            :limit="1"
            accept=".jpg,.jpeg,.png,.pdf,.doc,.docx"
            :on-change="handleFileChange"
            data-testid="certificates-form-file-upload"
          >
            <el-button type="primary" data-testid="certificates-form-select-file-btn">
              <el-icon><Upload /></el-icon>
              选择文件
            </el-button>
            <template #tip>
              <div class="upload-tip">
                支持图片文件、PDF文件和Word文档 (jpg, jpeg, png, pdf, doc, docx)，大小不超过10MB
              </div>
            </template>
          </el-upload>
          <div v-if="form.file" class="selected-file">
            已选择文件: {{ form.file.name }}
          </div>
          <div v-if="isEdit" class="form-help-text">
            编辑时文件为选填，不选择则保持原文件不变
          </div>
        </el-form-item>
        <el-form-item label="描述">
          <el-input
            v-model="form.description"
            type="textarea"
            :rows="3"
            placeholder="请输入证书描述（选填）"
            data-testid="certificates-form-description"
          />
        </el-form-item>
      </el-form>

      <template #footer>
        <div class="dialog-footer">
          <el-button @click="dialogVisible = false" data-testid="certificates-form-cancel-btn">
            取消
          </el-button>
          <el-button type="primary" @click="submitForm" data-testid="certificates-form-submit-btn">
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

  .certificate-upload {
    .el-upload {
      width: 100%;
    }

    .el-upload-list {
      margin-top: 10px;
    }
  }

  .upload-tip {
    font-size: 12px;
    color: var(--el-text-color-secondary);
    margin-top: 8px;
    line-height: 1.4;
  }

  .selected-file {
    margin-top: 10px;
    padding: 8px 12px;
    background-color: var(--el-fill-color-light);
    border-radius: 4px;
    font-size: 14px;
    color: var(--el-text-color-primary);
  }

  .dialog-footer {
    text-align: right;
  }
}
</style>
