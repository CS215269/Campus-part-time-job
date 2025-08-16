<script setup lang="ts">
import type { FormInstance, FormRules, UploadProps, UploadUserFile } from "element-plus"
import type { RealNameVerificationRequestData, RealNameVerificationResponse } from "../apis/type"
import {
  Close,
  InfoFilled,
  Loading,
  Upload
} from "@element-plus/icons-vue"
import { ElMessage } from "element-plus"
import { onMounted, reactive, ref } from "vue"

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
})

const visible = ref(props.visible)

const formRef = ref<FormInstance>()
const saving = ref(false)
const verificationStatus = ref<"none" | "pending" | "approved" | "rejected">("none")
const verificationData = ref<RealNameVerificationResponse | null>(null)

const formData = reactive<RealNameVerificationRequestData>({
  realName: "",
  idCardNumber: "",
  idCardFrontImage: "",
  idCardBackImage: ""
})

const rules: FormRules = {
  realName: [
    { required: true, message: "请输入真实姓名", trigger: "blur" },
    { min: 2, max: 20, message: "姓名长度在 2 到 20 个字符", trigger: "blur" }
  ],
  idCardNumber: [
    { required: true, message: "请输入身份证号", trigger: "blur" },
    {
      pattern: /^[1-9]\d{5}(18|19|20)\d{2}(0[1-9]|1[0-2])(0[1-9]|[12]\d|3[01])\d{3}[\dX]$/i,
      message: "请输入正确的身份证号码",
      trigger: "blur"
    }
  ]
}

const frontFileList = ref<UploadUserFile[]>([])
const backFileList = ref<UploadUserFile[]>([])

function createUploadHandler(type: "front" | "back") {
  // const handler: UploadProps["onChange"] = (uploadFile) => {
  // const handleUpload: UploadProps["onChange"] = (uploadFile: raw) => {
  return (uploadFile: UploadUserFile) => {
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
          formData.idCardFrontImage = e.target?.result as string
        } else {
          formData.idCardBackImage = e.target?.result as string
        }
      }
      reader.readAsDataURL(uploadFile.raw)
    }
  }
}
const beforeUpload: UploadProps["beforeUpload"] = (rawFile) => {
  if (!rawFile.type.startsWith("image/")) {
    ElMessage.error("请上传图片文件")
    return false
  }
  if (rawFile.size > 5 * 1024 * 1024) {
    ElMessage.error("图片大小不能超过5MB")
    return false
  }
  return true
}

function handleRemove(type: "front" | "back") {
  if (type === "front") {
    formData.idCardFrontImage = ""
    frontFileList.value = []
  } else {
    formData.idCardBackImage = ""
    backFileList.value = []
  }
}

async function loadVerificationStatus() {
  try {
    // Mock API - 获取实名认证状态
    // const response = await getRealNameVerificationApi()
    // if (response.code === 0 && response.data) {
    //   verificationData.value = response.data
    //   verificationStatus.value = response.data.status || 'none'
    //   if (response.data.realName) {
    //     formData.realName = response.data.realName
    //   }
    //   if (response.data.idCardNumber) {
    //     formData.idCardNumber = response.data.idCardNumber
    //   }
    //   if (response.data.idCardFrontImage) {
    //     formData.idCardFrontImage = response.data.idCardFrontImage
    //     frontFileList.value = [{ name: '身份证正面', url: response.data.idCardFrontImage }]
    //   }
    //   if (response.data.idCardBackImage) {
    //     formData.idCardBackImage = response.data.idCardBackImage
    //     backFileList.value = [{ name: '身份证背面', url: response.data.idCardBackImage }]
    //   }
    // }
  } catch (error) {
    console.error("加载实名认证状态失败:", error)
  }
}

async function handleSubmit() {
  if (!formRef.value) return

  try {
    await formRef.value.validate()
    saving.value = true

    // Mock API - 提交实名认证
    // const response = await submitRealNameVerificationApi(formData)
    // if (response.code === 0) {
    //   ElMessage.success('实名认证提交成功，请等待审核')
    //   verificationStatus.value = 'pending'
    //   emit('verified', response.data)
    //   emit('update:visible', false)
    // } else {
    //   ElMessage.error(response.message || '提交失败')
    // }

    // Mock 成功响应
    await new Promise(resolve => setTimeout(resolve, 1000))
    ElMessage.success("实名认证提交成功，请等待审核")
    verificationStatus.value = "pending"
    emit("update:visible", false)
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

onMounted(() => {
  if (props.visible) {
    loadVerificationStatus()
  }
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
          :title="verificationStatus === 'pending' ? '审核中' : verificationStatus === 'approved' ? '已通过' : '已拒绝'"
          :type="verificationStatus === 'pending' ? 'info' : verificationStatus === 'approved' ? 'success' : 'error'"
          :closable="false"
          show-icon
        >
          <div v-if="verificationStatus === 'pending'">
            您的实名认证信息正在审核中，请耐心等待
          </div>
          <div v-else-if="verificationStatus === 'approved'">
            恭喜！您的实名认证已通过审核
          </div>
          <div v-else-if="verificationStatus === 'rejected' && verificationData?.rejectReason">
            拒绝原因：{{ verificationData.rejectReason }}
          </div>
        </el-alert>
      </div>

      <!-- 认证表单 -->
      <el-form
        v-if="verificationStatus !== 'approved'"
        ref="formRef"
        :model="formData"
        :rules="rules"
        label-width="120px"
        class="verification-form"
      >
        <el-form-item label="真实姓名" prop="realName">
          <el-input
            v-model="formData.realName"
            placeholder="请输入真实姓名（与身份证一致）"
            :disabled="verificationStatus === 'pending'"
          />
        </el-form-item>

        <el-form-item label="身份证号" prop="idCardNumber">
          <el-input
            v-model="formData.idCardNumber"
            placeholder="请输入18位身份证号码"
            maxlength="18"
            :disabled="verificationStatus === 'pending'"
          />
        </el-form-item>

        <el-form-item label="身份证照片">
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
                :show-file-list="false"
                :before-upload="beforeUpload"
                :disabled="verificationStatus === 'pending'"
                @change="(file, files) => createUploadHandler('front')"
              >
                <div v-if="!formData.idCardFrontImage" class="upload-placeholder">
                  <el-icon><Upload /></el-icon>
                  <div>点击上传正面照片</div>
                  <div class="upload-tip">
                    支持jpg、png格式，大小不超过5MB
                  </div>
                </div>
                <div v-else class="upload-preview">
                  <img :src="formData.idCardFrontImage" alt="身份证正面">
                  <div class="preview-actions">
                    <el-button
                      type="danger"
                      size="small"
                      :icon="Close"
                      circle
                      @click.stop="handleRemove('front')"
                      :disabled="verificationStatus === 'pending'"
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
                :show-file-list="false"
                :before-upload="beforeUpload"
                :disabled="verificationStatus === 'pending'"
                @change="(file, files) => createUploadHandler('back')"
              >
                <div v-if="!formData.idCardBackImage" class="upload-placeholder">
                  <el-icon><Upload /></el-icon>
                  <div>点击上传背面照片</div>
                  <div class="upload-tip">
                    支持jpg、png格式，大小不超过5MB
                  </div>
                </div>
                <div v-else class="upload-preview">
                  <img :src="formData.idCardBackImage" alt="身份证背面">
                  <div class="preview-actions">
                    <el-button
                      type="danger"
                      size="small"
                      :icon="Close"
                      circle
                      @click.stop="handleRemove('back')"
                      :disabled="verificationStatus === 'pending'"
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
                <li>请确保填写的真实姓名与身份证信息一致</li>
                <li>身份证照片需清晰完整，无遮挡、无反光</li>
                <li>认证通过后不可修改，请仔细核对信息</li>
                <li>我们承诺保护您的个人信息安全</li>
              </ul>
            </el-alert>
          </div>
        </el-form-item>
      </el-form>
    </div>

    <template #footer>
      <div class="dialog-footer">
        <el-button @click="handleClose" :disabled="saving">
          {{ verificationStatus === 'approved' ? '关闭' : '取消' }}
        </el-button>
        <el-button
          v-if="verificationStatus !== 'approved'"
          type="primary"
          @click="handleSubmit"
          :loading="saving"
          :disabled="verificationStatus === 'pending'"
        >
          <el-icon v-if="saving">
            <Loading />
          </el-icon>
          {{ verificationStatus === 'pending' ? '审核中' : '提交认证' }}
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
