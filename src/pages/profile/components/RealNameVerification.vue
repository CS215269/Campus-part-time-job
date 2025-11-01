<script setup lang="ts">
import type { FormInstance, UploadUserFile } from "element-plus"
import type { RealNameVerificationRequestData, RealNameVerificationResponse } from "../apis/type"
import {
  Close,
  InfoFilled,
  Loading,
  Upload
} from "@element-plus/icons-vue"
import { ElMessage } from "element-plus"
import { onMounted, reactive, ref, watch } from "vue"
import { getRealNameVerificationApi, submitRealNameVerificationApi } from "../apis"

const props = defineProps<{
  visible: boolean
}>()

const emit = defineEmits<{
  "update:visible": [value: boolean]
  "verified": [data: RealNameVerificationResponse]
}>()

// 监听props变化
watch(() => props.visible, (newVal) => {
  visible.value = newVal
  loadVerificationStatus()
})

const visible = ref(props.visible)

const formRef = ref<FormInstance>()
const saving = ref(false)
const verificationStatus = ref<string>("none")
const verificationData = ref<RealNameVerificationResponse | null>(null)

const formData = reactive<RealNameVerificationRequestData>({
  realName: "",
  idCardNumber: "",
  frontPhotoUrl: "",
  backPhotoUrl: ""
})

const frontFile = ref<File | null>(null)
const backFile = ref<File | null>(null)

const frontFileList = ref<UploadUserFile[]>([])
const backFileList = ref<UploadUserFile[]>([])

function createUploadHandler(type: "front" | "back") {
  return (uploadFile: UploadUserFile) => {
    console.log("上传文件:", uploadFile)
    if (uploadFile.raw) {
      if (!uploadFile.raw.type.startsWith("image/")) {
        ElMessage.error("请上传图片文件")
        return false
      }
      if (uploadFile.raw.size > 5 * 1024 * 1024) {
        ElMessage.error("图片大小不能超过5MB")
        return false
      }

      const reader = new FileReader()
      reader.onload = (e) => {
        if (type === "front") {
          if (uploadFile.raw) {
            frontFile.value = uploadFile.raw
          }
          formData.frontPhotoUrl = e.target?.result as string
          frontFileList.value = [{
            name: uploadFile.name,
            url: URL.createObjectURL(uploadFile.raw!)
          }]
        } else {
          if (uploadFile.raw) {
            backFile.value = uploadFile.raw
          }
          formData.backPhotoUrl = e.target?.result as string
          backFileList.value = [{
            name: uploadFile.name,
            url: URL.createObjectURL(uploadFile.raw!)
          }]
        }
      }
      reader.readAsDataURL(uploadFile.raw)
    }
  }
}

const handleFrontChange = createUploadHandler("front")
const handleBackChange = createUploadHandler("back")

function handleRemove(type: "front" | "back") {
  if (type === "front") {
    frontFile.value = null
    formData.frontPhotoUrl = ""
    frontFileList.value = []
  } else {
    backFile.value = null
    formData.backPhotoUrl = ""
    backFileList.value = []
  }
}

async function loadVerificationStatus() {
  try {
    console.log("加载实名认证状态...")
    const response = await getRealNameVerificationApi()
    if (response.code === 0 && response.data) {
      verificationData.value = response.data
      verificationStatus.value = response.data.status || "none"
      console.log("实名认证响应:", response.data)
      console.log("实名认证状态:", verificationStatus.value)
      // if (response.data.) {
      //   formData.realName = response.data.realName
      // }
      // if (response.data.idCardNumber) {
      // formData.idCardNumber = response.data.idCardNumber
      // }
      if (response.data.frontPhotoUrl) {
        formData.frontPhotoUrl = response.data.frontPhotoUrl
        frontFileList.value = [{ name: "身份证正面", url: response.data.frontPhotoUrl }]
      }
      if (response.data.backPhotoUrl) {
        formData.backPhotoUrl = response.data.backPhotoUrl
        backFileList.value = [{ name: "身份证背面", url: response.data.backPhotoUrl }]
      }
    }
  } catch (error) {
    console.error("加载实名认证状态失败:", error)
  }
}

async function handleSubmit() {
  if (!formRef.value) return

  try {
    await formRef.value.validate()
    saving.value = true

    // 验证文件是否已上传
    if (!frontFile.value || !backFile.value) {
      ElMessage.error("请上传身份证正反面照片")
      return
    }

    // 创建FormData对象
    const formDataObj = new FormData()
    formDataObj.append("frontPhoto", frontFile.value)
    formDataObj.append("backPhoto", backFile.value)

    const response = await submitRealNameVerificationApi(formDataObj)
    if (response.code === 0) {
      ElMessage.success("实名认证提交成功，请等待审核")
      verificationStatus.value = "PENDING"
      if (response.data) {
        emit("verified", response.data)
      }
      emit("update:visible", false)
    } else {
      ElMessage.error(response.message || "提交失败")
    }
  } catch (error) {
    ElMessage.error("提交失败")
    console.error(error)
  } finally {
    saving.value = false
  }
}

function handleClose() {
  visible.value = false
  if (saving.value) return
  emit("update:visible", false)
}

/**
 *
 * @param relativePath 相对路径或完整URL
 * @returns 完整的图片URL
 */
function getFullImageUrl(relativePath: string): string {
  // 如果已经是完整URL则直接返回
  if (relativePath.startsWith("http")) {
    const url = new URL(relativePath)
    return url.toString()
  }

  // 否则构建完整URL
  // @todo: 这里的baseUrl需要根据实际情况调整
  const baseUrl = "http://localhost:8080"
  const url = new URL(`${baseUrl}${relativePath}`)
  return url.toString()
}

onMounted(() => {
  console.log("实名认证组件已挂载")
})
</script>

<template>
  <el-dialog
    v-model="visible"
    title="实名认证"
    width="800px"
    :close-on-click-modal="false"
    @close="handleClose"
  >
    <div class="verification-content">
      <!-- 认证状态显示 -->
      <div v-if="verificationStatus !== 'none'" class="status-section">
        <el-alert
          :title="verificationStatus === 'PENDING' ? '审核中' : verificationStatus === 'approved' ? '已通过' : '已拒绝'"
          :type="verificationStatus === 'PENDING' ? 'info' : verificationStatus === 'approved' ? 'success' : 'error'"
          :closable="false"
          show-icon
        >
          <div v-if="verificationStatus === 'PENDING'">
            您的实名认证信息正在审核中，请耐心等待
          </div>
          <div v-else-if="verificationStatus === 'approved'">
            恭喜！您的实名认证已通过审核
          </div>
          <div v-else-if="verificationStatus === 'rejected' && verificationData?.rejectionReason">
            拒绝原因：{{ verificationData.rejectionReason }}
          </div>
        </el-alert>
      </div>

      <!-- 认证表单 -->
      <el-form
        v-if="verificationStatus !== 'approved'"
        ref="formRef"
        :model="formData"
        label-width="120px"
        class="verification-form"
      >
        <el-form-item label="身份证照片" required>
          <div class="upload-section">
            <div class="upload-item">
              <div class="upload-label">
                <el-icon><InfoFilled /></el-icon>
                身份证正面（人像面）
              </div>
              <el-upload
                v-model:file-list="frontFileList"
                class="upload-area"
                :auto-upload="false"
                :show-file-list="true"
                :disabled="verificationStatus === 'PENDING'"
                @change="handleFrontChange"
              >
                <!-- :before-upload="beforeUpload" -->
                <div v-if="!formData.frontPhotoUrl" class="upload-placeholder">
                  <el-icon><Upload /></el-icon>
                  <div>点击上传正面照片</div>
                  <div class="upload-tip">
                    支持jpg、png格式，大小不超过5MB
                  </div>
                </div>
                <div v-else class="upload-preview">
                  <img :src="getFullImageUrl(formData.frontPhotoUrl)" alt="身份证正面">
                  <div class="preview-actions">
                    <el-button
                      type="danger"
                      size="small"
                      :icon="Close"
                      circle
                      @click.stop="handleRemove('front')"
                      :disabled="verificationStatus === 'PENDING'"
                      data-testid="verification-remove-front"
                    />
                  </div>
                </div>
              </el-upload>
            </div>

            <div class="upload-item">
              <div class="upload-label">
                <el-icon><InfoFilled /></el-icon>
                身份证背面（国徽面）
              </div>
              <el-upload
                v-model:file-list="backFileList"
                class="upload-area"
                :auto-upload="false"
                :show-file-list="true"
                :disabled="verificationStatus === 'PENDING'"
                @change="handleBackChange"
              >
                <!-- :before-upload="beforeUpload" -->

                <div v-if="!formData.backPhotoUrl" class="upload-placeholder">
                  <el-icon><Upload /></el-icon>
                  <div>点击上传背面照片</div>
                  <div class="upload-tip">
                    支持jpg、png格式，大小不超过5MB
                  </div>
                </div>
                <div v-else class="upload-preview">
                  <img :src="getFullImageUrl(formData.backPhotoUrl)" alt="身份证背面">
                  <div class="preview-actions">
                    <el-button
                      type="danger"
                      size="small"
                      :icon="Close"
                      circle
                      @click.stop="handleRemove('back')"
                      :disabled="verificationStatus === 'PENDING'"
                      data-testid="verification-remove-back"
                    />
                  </div>
                </div>
              </el-upload>
            </div>
          </div>
        </el-form-item>

        <el-form-item>
          <div class="form-tips">
            <el-alert
              title="认证说明"
              type="info"
              :closable="false"
            >
              <ul>
                <li>请上传清晰的身份证正反面照片</li>
                <li>身份证照片需完整无遮挡，无反光</li>
                <li>(未来的功能)系统将自动识别身份证信息进行实名认证</li>
                <li>认证通过后不可修改，请仔细核对照片</li>
                <li>我们承诺保护您的个人信息安全</li>
              </ul>
            </el-alert>
          </div>
        </el-form-item>
      </el-form>
    </div>

    <template #footer>
      <div class="dialog-footer">
        <el-button @click="handleClose" :disabled="saving" data-testid="verification-cancel-btn">
          {{ verificationStatus === 'approved' ? '关闭' : '取消' }}
        </el-button>
        <el-button
          v-if="verificationStatus !== 'approved'"
          type="primary"
          @click="handleSubmit"
          :loading="saving"
          :disabled="verificationStatus === 'PENDING'"
          data-testid="verification-submit-btn"
        >
          <el-icon v-if="saving">
            <Loading />
          </el-icon>
          {{ verificationStatus === 'PENDING' ? '审核中' : '提交认证' }}
        </el-button>
      </div>
    </template>
  </el-dialog>
</template>

<style scoped>
.verification-content {
  padding: 20px 0;
}

.status-section {
  margin-bottom: 20px;
}

.verification-form {
  margin-top: 20px;
}

.upload-section {
  display: flex;
  gap: 20px;
  flex-wrap: wrap;
}

.upload-item {
  flex: 1;
  min-width: 280px;
}

.upload-label {
  display: flex;
  align-items: center;
  gap: 8px;
  margin-bottom: 12px;
  font-size: 14px;
  color: #606266;
  font-weight: 500;
}

.upload-area {
  border: 2px dashed #dcdfe6;
  border-radius: 8px;
  transition: all 0.3s;
}

.upload-area:hover {
  border-color: #409eff;
}

.upload-placeholder {
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: center;
  padding: 40px 20px;
  color: #909399;
  cursor: pointer;
}

.upload-placeholder .el-icon {
  font-size: 32px;
  margin-bottom: 12px;
  color: #c0c4cc;
}

.upload-placeholder > div {
  font-size: 14px;
  line-height: 1.5;
}

.upload-tip {
  font-size: 12px;
  color: #c0c4cc;
  margin-top: 8px;
}

.upload-preview {
  position: relative;
  padding: 10px;
}

.upload-preview img {
  width: 100%;
  max-width: 280px;
  height: auto;
  border-radius: 4px;
  display: block;
}

.preview-actions {
  position: absolute;
  top: 20px;
  right: 20px;
  display: flex;
  gap: 8px;
}

.form-tips {
  margin-top: 20px;
}

.form-tips ul {
  margin: 8px 0 0 0;
  padding-left: 20px;
}

.form-tips li {
  margin: 4px 0;
  color: #606266;
  font-size: 13px;
  line-height: 1.5;
}

.dialog-footer {
  display: flex;
  justify-content: flex-end;
  gap: 12px;
}

@media (max-width: 768px) {
  .upload-section {
    flex-direction: column;
  }

  .upload-item {
    min-width: auto;
  }
}
</style>
