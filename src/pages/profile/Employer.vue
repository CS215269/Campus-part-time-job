<script setup lang="ts">
import type { FormInstance, FormRules } from "element-plus"
import type { EmployerProfileRequestData } from "./apis/type"
import {
  Briefcase,
  Check,
  Close,
  DataLine,
  Edit,
  InfoFilled,
  Location,
  Message,
  OfficeBuilding,
  Phone
} from "@element-plus/icons-vue"
import { ElMessage } from "element-plus"
import { onMounted, reactive, ref } from "vue"
import { createEmployerProfileApi, getEmployerProfileApi, getEmployerProfileStatusApi, updateEmployerProfileApi } from "./apis"

const formRef = ref<FormInstance>()
const isEditing = ref(false)
const saving = ref(false)
const profileCompleted = ref(false)
const hasProfile = ref(false)

const formData = reactive<EmployerProfileRequestData>({
  name: "",
  email: "",
  phone: "",
  address: "",
  industry: "",
  introduction: "",
  website: ""
})

const originalData = reactive<EmployerProfileRequestData>({
  name: "",
  email: "",
  phone: "",
  address: "",
  industry: "",
  introduction: "",
  website: ""
})

const rules: FormRules = {
  name: [
    { required: true, message: "请输入企业名称", trigger: "blur" },
    { min: 2, max: 50, message: "企业名称长度在 2 到 50 个字符", trigger: "blur" }
  ],
  email: [
    { required: true, message: "请输入企业邮箱", trigger: "blur" },
    { type: "email", message: "请输入正确的邮箱地址", trigger: "blur" }
  ],
  phone: [
    { required: true, message: "请输入联系电话", trigger: "blur" },
    { pattern: /^1[3-9]\d{9}$/, message: "请输入正确的手机号码", trigger: "blur" }
  ],
  address: [
    { required: true, message: "请输入企业地址", trigger: "blur" }
  ],
  industry: [
    { required: true, message: "请选择所属行业", trigger: "change" }
  ]
}

async function loadProfile() {
  try {
    // 首先检查企业信息状态
    const statusResponse = await getEmployerProfileStatusApi()
    if (statusResponse.code === 0) {
      hasProfile.value = Boolean(statusResponse.data || false)
      profileCompleted.value = Boolean(statusResponse.data || false)
    }

    // 如果已有企业信息，则加载详细信息
    if (hasProfile.value) {
      const profileResponse = await getEmployerProfileApi()
      if (profileResponse.code === 0 && profileResponse.data) {
        const profile = profileResponse.data
        Object.assign(formData, {
          name: profile.name || "",
          email: profile.email || "",
          phone: profile.phone || "",
          address: profile.address || "",
          industry: profile.industry || "",
          introduction: profile.introduction || "",
          website: profile.website || ""
        })
        Object.assign(originalData, formData)
        profileCompleted.value = profile.profileCompleted || false
      }
    } else {
      // 如果没有企业信息，设置为编辑模式
      isEditing.value = true
    }
  } catch {
    ElMessage.error("加载企业信息失败")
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

    let response
    if (hasProfile.value) {
      // 已有企业信息，执行更新
      response = await updateEmployerProfileApi(formData)
    } else {
      // 没有企业信息，执行创建
      response = await createEmployerProfileApi(formData)
    }

    if (response.code === 0) {
      const successMessage = hasProfile.value ? "企业信息更新成功" : "企业信息创建成功"
      ElMessage.success(successMessage)
      Object.assign(originalData, formData)
      isEditing.value = false
      profileCompleted.value = true
      hasProfile.value = true
    } else {
      ElMessage.error(response.message || "保存失败")
    }
  } catch {
    const errorMessage = hasProfile.value ? "更新失败" : "创建失败"
    ElMessage.error(errorMessage)
  } finally {
    saving.value = false
  }
}

onMounted(() => {
  loadProfile()
})
</script>

<template>
  <div class="employer-profile-container">
    <el-card class="profile-card">
      <template #header>
        <div class="card-header">
          <div class="header-left">
            <el-avatar :size="32" class="user-avatar">
              <el-icon><OfficeBuilding /></el-icon>
            </el-avatar>
            <span class="header-title">用人单位信息</span>
          </div>
          <div class="header-right">
            <el-tag :type="profileCompleted ? 'success' : 'warning'" effect="light">
              {{ hasProfile ? (profileCompleted ? '已完善' : '未完善') : '未创建' }}
            </el-tag>
          </div>
        </div>
      </template>

      <div class="profile-content">
        <el-row :gutter="20">
          <el-col :span="14">
            <el-form
              ref="formRef"
              :model="formData"
              :rules="rules"
              label-width="120px"
              :disabled="!isEditing"
            >
              <el-form-item label="企业名称" prop="name">
                <el-input
                  v-model="formData.name"
                  placeholder="请输入企业名称"
                  :prefix-icon="OfficeBuilding"
                  data-testid="employer-profile-name"
                />
              </el-form-item>

              <el-form-item label="企业邮箱" prop="email">
                <el-input
                  v-model="formData.email"
                  placeholder="请输入企业邮箱"
                  :prefix-icon="Message"
                  data-testid="employer-profile-email"
                />
              </el-form-item>

              <el-form-item label="联系电话" prop="phone">
                <el-input
                  v-model="formData.phone"
                  placeholder="请输入联系电话"
                  maxlength="11"
                  :prefix-icon="Phone"
                  data-testid="employer-profile-phone"
                />
              </el-form-item>

              <el-form-item label="企业地址" prop="address">
                <el-input
                  v-model="formData.address"
                  placeholder="请输入企业地址"
                  :prefix-icon="Location"
                  data-testid="employer-profile-address"
                />
              </el-form-item>

              <el-form-item label="所属行业" prop="industry">
                <el-select
                  v-model="formData.industry"
                  placeholder="请选择所属行业"
                  style="width: 160px;"
                  data-testid="employer-profile-industry"
                >
                  <el-option label="互联网/IT" value="internet" data-testid="employer-profile-industry-internet" />
                  <el-option label="教育/培训" value="education" data-testid="employer-profile-industry-education" />
                  <el-option label="金融/银行" value="finance" data-testid="employer-profile-industry-finance" />
                  <el-option label="医疗/健康" value="medical" data-testid="employer-profile-industry-medical" />
                  <el-option label="零售/电商" value="retail" data-testid="employer-profile-industry-retail" />
                  <el-option label="制造/工业" value="manufacturing" data-testid="employer-profile-industry-manufacturing" />
                  <el-option label="服务/餐饮" value="service" data-testid="employer-profile-industry-service" />
                  <el-option label="其他" value="other" data-testid="employer-profile-industry-other" />
                </el-select>
              </el-form-item>

              <el-form-item label="企业介绍" prop="introduction">
                <el-input
                  v-model="formData.introduction"
                  type="textarea"
                  :rows="3"
                  placeholder="请输入企业介绍"
                  maxlength="500"
                  show-word-limit
                  data-testid="employer-profile-introduction"
                />
              </el-form-item>

              <el-form-item label="官方网站" prop="website">
                <el-input
                  v-model="formData.website"
                  placeholder="请输入官方网站（可选）"
                  :prefix-icon="Briefcase"
                  data-testid="employer-profile-website"
                />
              </el-form-item>
            </el-form>
          </el-col>
          <el-col :span="10" class="info-col">
            <div class="info-section">
              <h4><el-icon><InfoFilled /></el-icon> 企业信息说明</h4>
              <p>• 请确保填写真实有效的企业信息</p>
              <p>• 信息完善后方可发布兼职岗位</p>
              <p>• 企业邮箱将用于接收应聘通知</p>
              <p>• 完整的企业信息有助于吸引优秀人才</p>
              <p>• 请遵守相关法律法规，发布真实岗位</p>
            </div>
            <div class="stats-section">
              <h4><el-icon><DataLine /></el-icon> 完善度统计</h4>
              <el-progress
                :percentage="profileCompleted ? 100 : 0"
                :color="profileCompleted ? '#67c23a' : '#e6a23c'"
              />
              <p class="progress-text">
                {{ profileCompleted ? '信息已完善' : '请完善企业信息' }}
              </p>
            </div>
            <div class="benefits-section">
              <h4><el-icon><Briefcase /></el-icon> 平台优势</h4>
              <div class="benefit-item">
                <el-icon><Check /></el-icon>
                <span>海量校园人才资源</span>
              </div>
              <div class="benefit-item">
                <el-icon><Check /></el-icon>
                <span>精准匹配推荐</span>
              </div>
              <div class="benefit-item">
                <el-icon><Check /></el-icon>
                <span>便捷招聘管理</span>
              </div>
              <div class="benefit-item">
                <el-icon><Check /></el-icon>
                <span>安全保障机制</span>
              </div>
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
          data-testid="employer-profile-edit-btn"
        >
          {{ hasProfile ? '编辑信息' : '完善信息' }}
        </el-button>
        <template v-else>
          <el-button @click="handleCancel" size="large" :icon="Close" data-testid="employer-profile-cancel-btn">
            取消
          </el-button>
          <el-button
            type="primary"
            @click="handleSave"
            :loading="saving"
            size="large"
            :icon="Check"
            data-testid="employer-profile-save-btn"
          >
            {{ hasProfile ? '保存' : '创建' }}
          </el-button>
        </template>
      </div>
    </el-card>
  </div>
</template>

<style scoped lang="scss">
.employer-profile-container {
  padding: 20px;
  max-width: 1400px;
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
  background: linear-gradient(135deg, #f093fb 0%, #f5576c 100%);
}

.profile-content {
  margin-top: 20px;
}

.info-col {
  display: flex;
  flex-direction: column;
  gap: 20px;
}

.info-section,
.stats-section,
.benefits-section {
  background: #f8f9fa;
  padding: 20px;
  border-radius: 8px;
  border-left: 4px solid #67c23a;

  h4 {
    margin: 0 0 12px 0;
    color: #303133;
    display: flex;
    align-items: center;
    gap: 8px;
    font-size: 16px;
  }
}

.info-section {
  p {
    margin: 8px 0;
    color: #606266;
    font-size: 14px;
    line-height: 1.5;
  }
}

.progress-text {
  margin: 8px 0 0 0;
  color: #606266;
  font-size: 14px;
  text-align: center;
}

.benefit-item {
  display: flex;
  align-items: center;
  gap: 8px;
  margin: 8px 0;
  color: #606266;
  font-size: 14px;

  .el-icon {
    color: #67c23a;
    font-size: 16px;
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
</style>
