<script setup lang="ts">
import type { FormInstance, FormRules } from "element-plus"
import type { RealNameVerificationResponse, StudentProfileRequestData } from "./apis/type"
import {
  Check,
  Close,
  DataLine,
  Edit,
  Female,
  InfoFilled,
  Male,
  Phone,
  Reading,
  School,
  User
} from "@element-plus/icons-vue"
import { ElMessage } from "element-plus"
import { onMounted, reactive, ref } from "vue"
import { createStudentProfileApi, getRealNameVerificationApi, getStudentProfileApi, getStudentProfileStatusApi, updateStudentProfileApi } from "./apis"
import RealNameVerification from "./components/RealNameVerification.vue"

const formRef = ref<FormInstance>()
const isEditing = ref(false)
const saving = ref(false)
const profileCompleted = ref(false)
const hasProfile = ref(false)

// 实名认证相关状态
const showVerificationDialog = ref(false)
const verificationStatus = ref<string>("none")
const verificationData = ref<RealNameVerificationResponse | null>(null)

const formData = reactive<StudentProfileRequestData>({
  fullName: "",
  gender: "男",
  age: 0,
  major: "",
  className: "",
  phoneNumber: ""
})

const originalData = reactive<StudentProfileRequestData>({
  fullName: "",
  gender: "男",
  age: 0,
  major: "",
  className: "",
  phoneNumber: ""
})

const rules: FormRules = {
  fullName: [
    { required: true, message: "请输入学生姓名", trigger: "blur" },
    { min: 2, max: 20, message: "姓名长度在 2 到 20 个字符", trigger: "blur" }
  ],
  gender: [
    { required: true, message: "请选择性别", trigger: "change" }
  ],
  age: [
    { required: true, message: "请输入年龄", trigger: "blur" },
    { type: "number", message: "年龄必须是数字", trigger: "blur" },
    { validator: (rule, value, callback) => {
      if (value < 8 || value > 60) {
        callback(new Error("年龄必须在8-60岁之间"))
      } else {
        callback()
      }
    }, trigger: "blur" }
  ],
  major: [
    { required: true, message: "请输入专业名称", trigger: "blur" }
  ],
  className: [
    { required: true, message: "请输入班级名称", trigger: "blur" }
  ],
  phoneNumber: [
    { required: true, message: "请输入手机号码", trigger: "blur" },
    { pattern: /^1[3-9]\d{9}$/, message: "请输入正确的手机号码", trigger: "blur" }
  ]
}

async function loadProfile() {
  try {
    // 首先检查个人信息状态
    const statusResponse = await getStudentProfileStatusApi()
    if (statusResponse.code === 0) {
      console.log("个人信息状态响应:", statusResponse.data)
      hasProfile.value = Boolean(statusResponse.data) === true
      profileCompleted.value = statusResponse.data?.profileCompleted || false
    }
    console.log("个人信息状态:", hasProfile.value, profileCompleted.value)
    // 如果已有个人信息，则加载详细信息
    if (hasProfile.value) {
      const profileResponse = await getStudentProfileApi()
      if (profileResponse.code === 0 && profileResponse.data) {
        const profile = profileResponse.data
        Object.assign(formData, {
          fullName: profile.fullName || "",
          gender: profile.gender || "男",
          age: profile.age || 0,
          major: profile.major || "",
          className: profile.className || "",
          phoneNumber: profile.phoneNumber || ""
        })
        Object.assign(originalData, formData)
        profileCompleted.value = profile.profileCompleted || false
      }
    } else {
      // 如果没有个人信息，设置为编辑模式
      isEditing.value = true
    }

    // 加载实名认证状态
    await loadVerificationStatus()
  } catch (error) {
    ElMessage.error("加载个人信息失败")
    console.error(error)
  }
}

function handleEdit() {
  isEditing.value = true
}

function handleCancel() {
  Object.assign(formData, originalData)
  isEditing.value = false
}

async function handleSave() {
  if (!formRef.value) return

  try {
    await formRef.value.validate()
    saving.value = true

    const requestData = {
      ...formData,
      age: formData.age
    }

    let response
    if (hasProfile.value) {
      // 已有个人信息，执行更新
      response = await updateStudentProfileApi(requestData)
    } else {
      // 没有个人信息，执行创建
      response = await createStudentProfileApi(requestData)
    }

    if (response.code === 0) {
      const successMessage = hasProfile.value ? "个人信息更新成功" : "个人信息创建成功"
      ElMessage.success(successMessage)
      Object.assign(originalData, formData)
      isEditing.value = false
      profileCompleted.value = true
      hasProfile.value = true
    } else {
      ElMessage.error(response.message || "保存失败")
    }
  } catch (error) {
    const errorMessage = hasProfile.value ? "更新失败" : "创建失败"
    ElMessage.error(errorMessage)
    console.error(error)
  } finally {
    saving.value = false
  }
}

// 加载实名认证状态
async function loadVerificationStatus() {
  try {
    const response = await getRealNameVerificationApi()
    if (response.code === 0 && response.data) {
      verificationData.value = response.data
      verificationStatus.value = response.data.status || "none"
    }
  } catch (error) {
    console.error("加载实名认证状态失败:", error)
  }
}

// 处理实名认证
function handleRealNameVerification() {
  showVerificationDialog.value = true
}

// 处理实名认证完成
function handleVerificationCompleted(data: RealNameVerificationResponse) {
  verificationData.value = data
  verificationStatus.value = data.status || "pending"
  // 重新加载实名认证状态
  loadVerificationStatus()
}

onMounted(() => {
  loadProfile()
})
</script>

<template>
  <div class="app-container student-profile-container">
    <el-card class="profile-card">
      <template #header>
        <div class="card-header">
          <div class="header-left">
            <el-avatar :size="32" class="user-avatar">
              <el-icon><User /></el-icon>
            </el-avatar>
            <span class="header-title">学生个人信息</span>
          </div>
          <div class="header-right">
            <div class="status-tags">
              <el-tag :type="profileCompleted ? 'success' : 'warning'" effect="light" class="status-tag">
                {{ hasProfile ? (profileCompleted ? '已完善' : '未完善') : '未创建' }}
              </el-tag>
              <el-tag
                :type="verificationStatus === 'approved' ? 'success' : verificationStatus === 'pending' ? 'info' : verificationStatus === 'rejected' ? 'danger' : 'warning'"
                effect="light"
                class="status-tag"
              >
                <el-icon v-if="verificationStatus === 'approved'">
                  <!-- <Verified /> -->
                </el-icon>
                {{
                  verificationStatus === 'approved' ? '已实名'
                  : verificationStatus === 'pending' ? '审核中'
                    : verificationStatus === 'rejected' ? '未通过' : '未认证'
                }}
              </el-tag>
            </div>
          </div>
        </div>
      </template>

      <!-- verificationStatus === 'approved' ? '已实名' :
                  verificationStatus === 'pending' ? '审核中' : -->

      <div class="profile-content">
        <el-row :gutter="20">
          <el-col :span="12">
            <el-form
              ref="formRef"
              :model="formData"
              :rules="rules"
              label-width="100px"
              :disabled="!isEditing"
            >
              <el-form-item label="姓名" prop="fullName">
                <el-input
                  v-model="formData.fullName"
                  placeholder="请输入学生姓名"
                  :prefix-icon="User"
                  data-testid="student-profile-fullname"
                />
              </el-form-item>

              <el-form-item label="性别" prop="gender">
                <el-radio-group v-model="formData.gender" data-testid="student-profile-gender">
                  <el-radio label="男" data-testid="student-profile-gender-male">
                    <el-icon><Male /></el-icon> 男
                  </el-radio>
                  <el-radio label="女" data-testid="student-profile-gender-female">
                    <el-icon><Female /></el-icon> 女
                  </el-radio>
                </el-radio-group>
              </el-form-item>

              <el-form-item label="年龄" prop="age">
                <el-input-number
                  v-model="formData.age"
                  :min="8"
                  :max="60"
                  placeholder="请输入年龄"
                  controls-position="right"
                  :precision="0"
                  data-testid="student-profile-age"
                />
              </el-form-item>

              <el-form-item label="专业" prop="major">
                <el-input
                  v-model="formData.major"
                  placeholder="请输入专业名称"
                  :prefix-icon="Reading"
                  data-testid="student-profile-major"
                />
              </el-form-item>

              <el-form-item label="班级" prop="className">
                <el-input
                  v-model="formData.className"
                  placeholder="请输入班级名称"
                  :prefix-icon="School"
                  data-testid="student-profile-classname"
                />
              </el-form-item>

              <el-form-item label="手机号" prop="phoneNumber">
                <el-input
                  v-model="formData.phoneNumber"
                  placeholder="请输入手机号码"
                  maxlength="11"
                  :prefix-icon="Phone"
                  data-testid="student-profile-phone"
                />
              </el-form-item>
            </el-form>
          </el-col>
          <el-col :span="12" class="info-col">
            <div class="info-section">
              <h4><el-icon><InfoFilled /></el-icon> 个人信息说明</h4>
              <p>• 请确保填写真实有效的个人信息</p>
              <p>• 信息完善后方可申请兼职岗位</p>
              <p>• 手机号码将用于接收面试通知</p>
              <p>• 专业信息将用于推荐合适岗位</p>
            </div>
            <div class="stats-section">
              <h4><el-icon><DataLine /></el-icon> 完善度统计</h4>
              <el-progress
                :percentage="profileCompleted ? 100 : 0"
                :color="profileCompleted ? '#67c23a' : '#e6a23c'"
              />
              <p class="progress-text">
                {{ profileCompleted ? '信息已完善' : '请完善个人信息' }}
              </p>
            </div>

            <div class="verification-section">
              <h4><el-icon><Verified /></el-icon> 实名认证</h4>
              <div class="verification-status">
                <el-alert
                  :title="verificationStatus === 'approved' ? '实名认证已通过' : verificationStatus === 'pending' ? '实名认证审核中' : verificationStatus === 'rejected' ? '实名认证未通过' : '尚未进行实名认证'"
                  :type="verificationStatus === 'approved' ? 'success' : verificationStatus === 'pending' ? 'info' : verificationStatus === 'rejected' ? 'error' : 'warning'"
                  :closable="false"
                  show-icon
                >
                  <div v-if="verificationStatus === 'none'">
                    完成实名认证可提高求职成功率
                  </div>
                  <div v-else-if="verificationStatus === 'pending'">
                    您的实名认证正在审核中，请耐心等待
                  </div>
                  <div v-else-if="verificationStatus === 'approved'">
                    认证通过时间：{{ verificationData?.verifiedAt || '未知' }}
                  </div>
                  <div v-else-if="verificationStatus === 'rejected' && verificationData?.rejectionReason">
                    拒绝原因：{{ verificationData.rejectionReason }}
                  </div>
                </el-alert>
              </div>
              <el-button
                type="primary"
                @click="handleRealNameVerification"
                :disabled="verificationStatus === 'pending'"
                class="verification-btn"
                data-testid="student-profile-verification-btn"
              >
                <el-icon><Verified /></el-icon>
                {{ verificationStatus === 'none' ? '开始认证' : verificationStatus === 'rejected' ? '重新认证' : '查看详情' }}
              </el-button>
            </div>
          </el-col>
        </el-row>
      </div>

      <div class="form-actions">
        <el-button
          v-if="!isEditing"
          type="primary"
          @click="handleEdit"
          size="large"
          :icon="Edit"
          data-testid="student-profile-edit-btn"
        >
          {{ hasProfile ? '编辑信息' : '完善信息' }}
        </el-button>
        <template v-else>
          <el-button @click="handleCancel" size="large" :icon="Close" data-testid="student-profile-cancel-btn">
            取消
          </el-button>
          <el-button
            type="primary"
            @click="handleSave"
            :loading="saving"
            size="large"
            :icon="Check"
            data-testid="student-profile-save-btn"
          >
            {{ hasProfile ? '保存' : '创建' }}
          </el-button>
        </template>
      </div>
    </el-card>

    <!-- 实名认证对话框 -->
    <RealNameVerification
      v-model:visible="showVerificationDialog"
      @verified="handleVerificationCompleted"
    />
  </div>
</template>

<style scoped lang="scss">
.student-profile-container {
  .profile-card {
    border-radius: 12px;
    box-shadow: 0 4px 12px rgba(0, 0, 0, 0.1);

    .card-header {
      display: flex;
      justify-content: space-between;
      align-items: center;

      .header-left {
        display: flex;
        align-items: center;
        gap: 12px;

        .header-title {
          font-size: 18px;
          font-weight: 600;
          color: #303133;
        }
      }

      .status-tags {
        display: flex;
        gap: 8px;
        align-items: center;

        .status-tag {
          display: flex;
          align-items: center;
          gap: 4px;
        }
      }
    }

    .user-avatar {
      background: linear-gradient(135deg, #667eea 0%, #764ba2 100%);
    }

    .profile-content {
      margin-top: 20px;

      .info-col {
        display: flex;
        flex-direction: column;
        gap: 24px;

        .info-section,
        .stats-section,
        .verification-section {
          background: #f8f9fa;
          padding: 20px;
          border-radius: 8px;
          border-left: 4px solid #409eff;

          h4 {
            margin: 0 0 12px 0;
            color: #303133;
            display: flex;
            align-items: center;
            gap: 8px;
            font-size: 16px;
          }

          p {
            margin: 8px 0;
            color: #606266;
            font-size: 14px;
            line-height: 1.5;
          }

          .progress-text {
            margin: 8px 0 0 0;
            color: #606266;
            font-size: 14px;
            text-align: center;
          }

          .verification-status {
            margin-bottom: 16px;
          }

          .verification-btn {
            width: 100%;
            margin-top: 8px;
          }
        }
      }

      .form-actions {
        display: flex;
        justify-content: center;
        gap: 12px;
        margin-top: 24px;
        padding-top: 20px;
        border-top: 1px solid #ebeef5;
      }
    }
  }
}
</style>
