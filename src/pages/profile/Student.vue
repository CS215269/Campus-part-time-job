<script setup lang="ts">
import type { FormInstance, FormRules } from "element-plus"
import type { StudentProfileRequestData } from "./apis/type"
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
import { getStudentProfileApi, updateStudentProfileApi } from "./apis"

const formRef = ref<FormInstance>()
const isEditing = ref(false)
const saving = ref(false)
const profileCompleted = ref(false)

const formData = reactive<StudentProfileRequestData>({
  fullName: "",
  gender: "男",
  age: "",
  major: "",
  className: "",
  phoneNumber: ""
})

const originalData = reactive<StudentProfileRequestData>({
  fullName: "",
  gender: "男",
  age: "",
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
    { required: true, message: "请输入年龄", trigger: "blur" }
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
    const response = await getStudentProfileApi()
    if (response.code === 0 && response.data) {
      const profile = response.data
      Object.assign(formData, {
        fullName: profile.fullName || "",
        gender: profile.gender || "男",
        age: profile.age || "",
        major: profile.major || "",
        className: profile.className || "",
        phoneNumber: profile.phoneNumber || ""
      })
      Object.assign(originalData, formData)
      profileCompleted.value = profile.profileCompleted || false
    }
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

    const response = await updateStudentProfileApi({
      ...formData,
      age: formData.age.toString()
    })

    if (response.code === 0) {
      ElMessage.success("个人信息更新成功")
      Object.assign(originalData, formData)
      isEditing.value = false
      profileCompleted.value = true
    } else {
      ElMessage.error(response.message || "更新失败")
    }
  } catch (error) {
    ElMessage.error("更新失败")
    console.error(error)
  } finally {
    saving.value = false
  }
}

onMounted(() => {
  loadProfile()
})
</script>

<template>
  <div class="student-profile-container">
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
            <el-tag :type="profileCompleted ? 'success' : 'warning'" effect="light">
              {{ profileCompleted ? '已完善' : '未完善' }}
            </el-tag>
          </div>
        </div>
      </template>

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
                />
              </el-form-item>

              <el-form-item label="性别" prop="gender">
                <el-radio-group v-model="formData.gender">
                  <el-radio label="男">
                    <el-icon><Male /></el-icon> 男
                  </el-radio>
                  <el-radio label="女">
                    <el-icon><Female /></el-icon> 女
                  </el-radio>
                </el-radio-group>
              </el-form-item>

              <el-form-item label="年龄" prop="age">
                <el-input-number
                  v-model="formData.age"
                  :min="16"
                  :max="30"
                  placeholder="请输入年龄"
                  controls-position="right"
                />
              </el-form-item>

              <el-form-item label="专业" prop="major">
                <el-input
                  v-model="formData.major"
                  placeholder="请输入专业名称"
                  :prefix-icon="Reading"
                />
              </el-form-item>

              <el-form-item label="班级" prop="className">
                <el-input
                  v-model="formData.className"
                  placeholder="请输入班级名称"
                  :prefix-icon="School"
                />
              </el-form-item>

              <el-form-item label="手机号" prop="phoneNumber">
                <el-input
                  v-model="formData.phoneNumber"
                  placeholder="请输入手机号码"
                  maxlength="11"
                  :prefix-icon="Phone"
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
        >
          编辑信息
        </el-button>
        <template v-else>
          <el-button @click="handleCancel" size="large" :icon="Close">
            取消
          </el-button>
          <el-button
            type="primary"
            @click="handleSave"
            :loading="saving"
            size="large"
            :icon="Check"
          >
            保存
          </el-button>
        </template>
      </div>
    </el-card>
  </div>
</template>

<style scoped>
.student-profile-container {
  padding: 20px;
  max-width: 1200px;
  margin: 0 auto;
}

.profile-card {
  border-radius: 12px;
  box-shadow: 0 4px 12px rgba(0, 0, 0, 0.1);
}

.card-header {
  display: flex;
  justify-content: space-between;
  align-items: center;
}

.header-left {
  display: flex;
  align-items: center;
  gap: 12px;
}

.header-title {
  font-size: 18px;
  font-weight: 600;
  color: #303133;
}

.user-avatar {
  background: linear-gradient(135deg, #667eea 0%, #764ba2 100%);
}

.profile-content {
  margin-top: 20px;
}

.info-col {
  display: flex;
  flex-direction: column;
  gap: 24px;
}

.info-section,
.stats-section {
  background: #f8f9fa;
  padding: 20px;
  border-radius: 8px;
  border-left: 4px solid #409eff;
}

.info-section h4,
.stats-section h4 {
  margin: 0 0 12px 0;
  color: #303133;
  display: flex;
  align-items: center;
  gap: 8px;
  font-size: 16px;
}

.info-section p {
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

.form-actions {
  display: flex;
  justify-content: center;
  gap: 12px;
  margin-top: 24px;
  padding-top: 20px;
  border-top: 1px solid #ebeef5;
}

.el-form-item {
  margin-bottom: 20px;
}

.el-radio {
  margin-right: 16px;
}

.el-radio:hover {
  color: #409eff;
}

:deep(.el-input__wrapper) {
  border-radius: 6px;
}

:deep(.el-input-number) {
  width: 100%;
}

@media (max-width: 768px) {
  .student-profile-container {
    padding: 12px;
  }

  .profile-content {
    margin-top: 16px;
  }

  .info-col {
    margin-top: 20px;
  }

  .info-section,
  .stats-section {
    padding: 16px;
  }
}
</style>
