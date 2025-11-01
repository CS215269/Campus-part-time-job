<script lang="ts" setup>
import type { FormRules } from "element-plus"
import ThemeSwitch from "@@/components/ThemeSwitch/index.vue"
import { Key, Loading, Lock, Picture, User } from "@element-plus/icons-vue"
import { useRouter } from "vue-router"
import { useSettingsStore } from "@/pinia/stores/settings"
import { getCaptchaApi, registerApi } from "./apis"
import Owl from "./components/Owl.vue"
import { useFocus } from "./composables/useFocus"

const router = useRouter()

const settingsStore = useSettingsStore()

// @todo 猫头鹰没显示
const { isFocus, handleBlur, handleFocus } = useFocus()

/** 注册表单元素的引用 */
const registerFormRef = useTemplateRef("registerFormRef")

/** 注册按钮 Loading */
const loading = ref(false)

/** 验证码图片 URL */
const codeUrl = ref("")

/** 注册表单数据 */
const registerFormData = reactive({
  username: "",
  password: "",
  confirmPassword: "",
  nickname: "",
  role: "" as "" | "ROLE_STUDENT" | "ROLE_EMPLOYER",
  code: "",
  // 学生信息（可选字段）
  studentName: "",
  studentGender: "",
  studentAge: undefined as number | undefined,
  studentMajor: "",
  studentClassName: "",
  studentPhone: "",
  // 企业信息（可选字段）
  companyName: "",
  companyEmail: ""
})

/** 注册表单校验规则 */
const registerFormRules: FormRules = {
  username: [
    { required: true, message: "请输入账号", trigger: "blur" },
    { min: 6, message: "账号至少6位字符", trigger: "blur" }
  ],
  password: [
    { required: true, message: "请输入密码", trigger: "blur" },
    { min: 6, message: "密码至少6位字符", trigger: "blur" }
  ],
  confirmPassword: [
    { required: true, message: "请确认密码", trigger: "blur" },
    {
      validator: (rule, value, callback) => {
        if (value !== registerFormData.password) {
          callback(new Error("两次输入的密码不一致"))
        } else {
          callback()
        }
      },
      trigger: "blur"
    }
  ],
  nickname: [
    { required: false, message: "请输入昵称", trigger: "blur" },
    { min: 2, max: 20, message: "长度在 2 到 20 个字符", trigger: "blur" }
  ],
  role: [
    { required: false, message: "请选择用户角色", trigger: "change" }
  ],
  code: [
    { required: true, message: "请输入验证码", trigger: "blur" },
    { min: 6, message: "验证码不能为空", trigger: "blur" }
  ],
  // 学生角色字段（可选，不强制验证）
  studentName: [
    { required: false, message: "请输入学生姓名", trigger: "blur" }
  ],
  studentGender: [
    { required: false, message: "请选择学生性别", trigger: "change" }
  ],
  studentMajor: [
    { required: false, message: "请输入学生专业", trigger: "blur" }
  ],
  studentClassName: [
    { required: false, message: "请输入学生班级", trigger: "blur" }
  ],
  studentPhone: [
    { required: false, message: "请输入学生手机号", trigger: "blur" }
  ],
  // 企业角色字段（可选，不强制验证）
  companyName: [
    { required: false, message: "请输入企业名称", trigger: "blur" }
  ],
  companyEmail: [
    { required: false, message: "请输入企业邮箱", trigger: "blur" }
  ]
}

/** 角色选择按钮配置 */
const roleButtons = [
  { label: "学生", value: "ROLE_STUDENT", icon: "👨‍🎓" },
  { label: "企业", value: "ROLE_EMPLOYER", icon: "🏢" }
]

/** 角色选择按钮点击事件 */
function selectRole(role: string) {
  if (role !== "") {
    if (role === "ROLE_STUDENT" || role === "ROLE_EMPLOYER") {
      registerFormData.role = role
    }
  }
}

/** 以后再填按钮点击事件 */
function skipPersonalInfo() {
  // 允许跳过个人信息填写
  ElMessage.info("您可以稍后在个人中心完善信息")
}

/** 注册 */
async function handleRegister() {
  registerFormRef.value?.validate((valid) => {
    if (!valid) {
      ElMessage.error("表单校验不通过")
      return
    }
    loading.value = true

    // 构建注册请求数据，只包含API需要的字段
    const requestData: any = {
      username: registerFormData.username,
      password: registerFormData.password,
      role: registerFormData.role || "ROLE_STUDENT", // 如果没有选择角色，默认为学生
      code: registerFormData.code
    }

    // 添加可选字段
    if (registerFormData.nickname) {
      requestData.nickname = registerFormData.nickname
    }

    // 根据角色添加额外信息
    if (registerFormData.role === "ROLE_STUDENT") {
      if (registerFormData.studentName) requestData.studentName = registerFormData.studentName
      if (registerFormData.studentGender) requestData.studentGender = registerFormData.studentGender
      if (registerFormData.studentAge) requestData.studentAge = registerFormData.studentAge
      if (registerFormData.studentMajor) requestData.studentMajor = registerFormData.studentMajor
      if (registerFormData.studentClassName) requestData.studentClassName = registerFormData.studentClassName
      if (registerFormData.studentPhone) requestData.studentPhone = registerFormData.studentPhone
    } else if (registerFormData.role === "ROLE_EMPLOYER") {
      if (registerFormData.companyName) requestData.companyName = registerFormData.companyName
      if (registerFormData.companyEmail) requestData.companyEmail = registerFormData.companyEmail
    }

    registerApi(requestData).then((res) => {
      if (res.code === 0) {
        ElMessage.success("注册成功，请登录")
        router.push("/login")
      } else {
        // 根据错误类型显示不同的错误信息
        let errorMessage = res.message || "注册失败"
        if (res.code === 409) {
          errorMessage = "账号已存在"
        } else if (res.code === 400) {
          if (res.message?.includes("Role cannot be empty")) {
            errorMessage = "角色不能为空"
          } else if (res.message?.includes("Invalid role")) {
            errorMessage = "无效的用户角色"
          } else if (res.message?.includes("Password must be at least")) {
            errorMessage = "密码至少6位字符"
          } else if (res.message?.includes("验证码错误")) {
            errorMessage = "验证码错误"
          }
        }
        ElMessage.error(errorMessage)
        createCode()
      }
    }).catch((error) => {
      console.error("注册失败:", error)
      ElMessage.error("注册失败，请重试")
      createCode()
    }).finally(() => {
      loading.value = false
    })
  })
}
/** 创建验证码 */
function createCode() {
  // 清空已输入的验证码
  registerFormData.code = "it1knq"
  // 清空验证图片
  codeUrl.value = ""
  // 获取验证码图片
  getCaptchaApi().then((res) => {
    codeUrl.value = res.data
  }).catch(() => {
    codeUrl.value = ""
  })
}

/** 返回登录 */
function goToLogin() {
  router.push("/login")
}

// 初始化验证码
createCode()
</script>

<template>
  <div class="register-container">
    <ThemeSwitch v-if="settingsStore.showThemeSwitch" class="theme-switch" />
    <Owl :close-eyes="isFocus" />
    <div class="register-card">
      <div class="title">
        <img src="@@/assets/images/layouts/logo-text-2.png">
        <h2>用户注册</h2>
      </div>
      <div class="content">
        <el-form
          ref="registerFormRef"
          :model="registerFormData"
          :rules="registerFormRules"
          @keyup.enter="handleRegister"
          class="register-form-grid"
        >
          <!-- 基础信息列 -->
          <div class="form-column form-column-basic">
            <el-form-item prop="username">
              <el-input
                v-model.trim="registerFormData.username"
                placeholder="账号（学号/手机号/企业账号）"
                type="text"
                tabindex="1"
                :prefix-icon="User"
                size="large"
                data-testid="register-username"
              />
            </el-form-item>

            <el-form-item prop="password">
              <el-input
                v-model.trim="registerFormData.password"
                placeholder="密码（至少6位）"
                type="password"
                tabindex="2"
                :prefix-icon="Lock"
                size="large"
                data-testid="register-password"
                show-password
                @blur="handleBlur"
                @focus="handleFocus"
              />
            </el-form-item>

            <el-form-item prop="confirmPassword">
              <el-input
                v-model.trim="registerFormData.confirmPassword"
                placeholder="确认密码"
                type="password"
                tabindex="3"
                :prefix-icon="Lock"
                size="large"
                data-testid="register-confirm-password"
                show-password
                @blur="handleBlur"
                @focus="handleFocus"
              />
            </el-form-item>

            <el-form-item prop="nickname">
              <el-input
                v-model.trim="registerFormData.nickname"
                placeholder="昵称"
                type="text"
                tabindex="4"
                :prefix-icon="User"
                size="large"
                data-testid="register-nickname"
              />
            </el-form-item>

            <!-- 角色选择区域 -->
            <el-form-item prop="role" class="role-selection-item">
              <div class="role-selection-section" data-testid="register-role-section">
                <div class="section-title">
                  请选择用户角色
                </div>
                <div class="role-buttons">
                  <button
                    v-for="button in roleButtons"
                    :key="button.value"
                    :data-testid="`register-role-${button.value}`"
                    class="role-button" :class="[
                      { active: registerFormData.role === button.value },
                    ]"
                    @click="selectRole(button.value)"
                  >
                    <span class="role-icon">{{ button.icon }}</span>
                    <span class="role-label">{{ button.label }}</span>
                  </button>
                </div>
                <div v-if="!registerFormData.role" class="role-hint">
                  请选择一个角色以继续注册
                </div>
              </div>
            </el-form-item>

            <el-form-item prop="code">
              <el-input
                v-model.trim="registerFormData.code"
                placeholder="验证码"
                type="text"
                tabindex="5"
                :prefix-icon="Key"
                maxlength="7"
                size="large"
                data-testid="register-captcha"
                @blur="handleBlur"
                @focus="handleFocus"
              >
                <template #append>
                  <el-image :src="codeUrl" draggable="false" data-testid="register-captcha-image" @click="createCode">
                    <template #placeholder>
                      <el-icon>
                        <Picture />
                      </el-icon>
                    </template>
                    <template #error>
                      <el-icon>
                        <Loading />
                      </el-icon>
                    </template>
                  </el-image>
                </template>
              </el-input>
            </el-form-item>

            <div class="button-group">
              <el-button :loading="loading" type="primary" size="large" data-testid="register-submit" @click.prevent="handleRegister">
                注 册
              </el-button>
              <el-button size="large" data-testid="register-back-to-login" @click.prevent="goToLogin">
                返回登录
              </el-button>
            </div>
          </div>

          <!-- 个人信息列（动态显示） -->
          <div v-if="registerFormData.role" class="form-column form-column-personal">
            <!-- 学生角色个人信息 -->
            <template v-if="registerFormData.role === 'ROLE_STUDENT'">
              <div class="form-section-header">
                <h4>学生个人信息</h4>
                <span class="form-section-subtitle">可以以后再完善</span>
              </div>
              <el-form-item prop="studentName">
                <el-input
                  v-model.trim="registerFormData.studentName"
                  placeholder="学生姓名"
                  type="text"
                  :prefix-icon="User"
                  size="large"
                  data-testid="register-student-name"
                />
              </el-form-item>
              <el-form-item prop="studentGender">
                <el-select
                  v-model="registerFormData.studentGender"
                  placeholder="学生性别"
                  size="large"
                  style="width: 100%"
                  data-testid="register-student-gender"
                >
                  <el-option label="男" value="男" />
                  <el-option label="女" value="女" />
                </el-select>
              </el-form-item>
              <el-form-item prop="studentMajor">
                <el-input
                  v-model.trim="registerFormData.studentMajor"
                  placeholder="学生专业"
                  type="text"
                  :prefix-icon="User"
                  size="large"
                  data-testid="register-student-major"
                />
              </el-form-item>
              <el-form-item prop="studentClassName">
                <el-input
                  v-model.trim="registerFormData.studentClassName"
                  placeholder="学生班级"
                  type="text"
                  :prefix-icon="User"
                  size="large"
                  data-testid="register-student-classname"
                />
              </el-form-item>
              <el-form-item prop="studentPhone">
                <el-input
                  v-model.trim="registerFormData.studentPhone"
                  placeholder="学生手机号"
                  type="text"
                  :prefix-icon="User"
                  size="large"
                  data-testid="register-student-phone"
                />
              </el-form-item>
            </template>

            <!-- 企业角色个人信息 -->
            <template v-else-if="registerFormData.role === 'ROLE_EMPLOYER'">
              <div class="form-section-header">
                <h4>企业信息</h4>
                <span class="form-section-subtitle">可以以后再完善</span>
              </div>
              <el-form-item prop="companyName">
                <el-input
                  v-model.trim="registerFormData.companyName"
                  placeholder="企业名称"
                  type="text"
                  :prefix-icon="User"
                  size="large"
                  data-testid="register-company-name"
                />
              </el-form-item>
              <el-form-item prop="companyEmail">
                <el-input
                  v-model.trim="registerFormData.companyEmail"
                  placeholder="企业邮箱"
                  type="text"
                  :prefix-icon="User"
                  size="large"
                  data-testid="register-company-email"
                />
              </el-form-item>
            </template>

            <el-form-item v-if="registerFormData.role">
              <el-button
                type="info"
                plain
                size="large"
                data-testid="register-skip-personal-info"
                @click="skipPersonalInfo"
                class="skip-button"
              >
                以后再填
              </el-button>
            </el-form-item>
          </div>
        </el-form>
      </div>
    </div>
  </div>
</template>

<style lang="scss" scoped>
.register-container {
  display: flex;
  flex-direction: column;
  justify-content: center;
  align-items: center;
  width: 100%;
  min-height: 100%;
  .theme-switch {
    position: fixed;
    top: 5%;
    right: 5%;
    cursor: pointer;
  }
  .register-card {
    width: 900px;
    max-width: 95%;
    border-radius: 20px;
    box-shadow: 0 0 10px #dcdfe6;
    background-color: var(--el-bg-color);
    overflow: hidden;
    .title {
      display: flex;
      flex-direction: column;
      justify-content: center;
      align-items: center;
      height: 150px;
      img {
        height: 60px;
        margin-bottom: 10px;
      }
      h2 {
        margin: 0;
        font-size: 24px;
        color: var(--el-text-color-primary);
      }
    }
    .content {
      padding: 20px 50px 50px 50px;
      :deep(.el-input-group__append) {
        padding: 0;
        overflow: hidden;
        .el-image {
          width: 100px;
          height: 40px;
          border-left: 0px;
          user-select: none;
          cursor: pointer;
          text-align: center;
        }
      }
      .button-group {
        display: flex;
        gap: 10px;
        .el-button {
          flex: 1;
          margin-top: 10px;
        }
      }
    }
  }
}

// 角色选择区域样式
.role-selection-section {
  padding: 16px 0;
  border: 1px dashed var(--el-border-color-lighter);
  border-radius: 12px;
  background-color: rgba(var(--el-color-primary-rgb), 0.02);

  .section-title {
    font-size: 16px;
    font-weight: 600;
    color: var(--el-text-color-primary);
    margin-bottom: 16px;
    text-align: center;
  }

  .role-buttons {
    display: flex;
    gap: 12px;
    margin-bottom: 8px;
  }

  .role-button {
    flex: 1;
    display: flex;
    flex-direction: column;
    align-items: center;
    justify-content: center;
    padding: 20px 12px;
    border: 2px solid #e4e7ed;
    border-radius: 12px;
    background-color: var(--el-bg-color);
    cursor: pointer;
    transition: all 0.3s ease;
    min-height: 90px;
    position: relative;

    &::before {
      content: "";
      position: absolute;
      top: 0;
      left: 0;
      right: 0;
      bottom: 0;
      background: linear-gradient(
        135deg,
        rgba(var(--el-color-primary-rgb), 0.1),
        rgba(var(--el-color-success-rgb), 0.1)
      );
      border-radius: 10px;
      opacity: 0;
      transition: opacity 0.3s ease;
    }

    &.active {
      &::before {
        opacity: 1;
      }
    }

    &:hover {
      border-color: var(--el-color-primary);
      box-shadow: 0 4px 12px rgba(var(--el-color-primary-rgb), 0.15);
      transform: translateY(-2px);
    }

    &.active {
      border-color: var(--el-color-primary);
      box-shadow: 0 4px 16px rgba(var(--el-color-primary-rgb), 0.25);
    }

    .role-icon {
      font-size: 28px;
      margin-bottom: 8px;
      filter: grayscale(0);
    }

    .role-label {
      font-size: 14px;
      font-weight: 500;
      color: var(--el-text-color-primary);
    }
  }

  .role-hint {
    font-size: 12px;
    color: var(--el-text-color-secondary);
    text-align: center;
    margin-top: 4px;
    font-style: italic;
  }
}

// 跳过按钮样式
.skip-button {
  width: 100%;
  margin-top: 16px;
  border-style: dashed;
  color: var(--el-text-color-secondary);

  &:hover {
    color: var(--el-color-primary);
    border-color: var(--el-color-primary);
  }
}

// 表单网格布局样式
.register-form-grid {
  display: flex;
  flex-direction: column;
  gap: 20px;

  @media (min-width: 768px) {
    flex-direction: row;
  }
}

// 表单列样式
.form-column {
  width: 100%;
  display: flex;
  flex-direction: column;
  gap: 12px;

  @media (min-width: 768px) {
    .form-column-basic {
      flex: 0 0 55%;
      max-width: 55%;
    }

    .form-column-personal {
      flex: 0 0 42%;
      max-width: 42%;
      border-left: 2px dashed var(--el-border-color-lighter);
      padding-left: 20px;
    }
  }

  // 小屏幕下合并
  @media (max-width: 767px) {
    .form-column-personal {
      border-top: 2px dashed var(--el-border-color-lighter);
      margin-top: 20px;
      padding-top: 20px;
    }
  }
}

// 表单区块头部样式
.form-section-header {
  display: flex;
  flex-direction: column;
  align-items: center;
  margin-bottom: 20px;

  h4 {
    font-size: 16px;
    font-weight: 600;
    color: var(--el-text-color-primary);
    margin: 0 0 4px 0;
  }

  .form-section-subtitle {
    font-size: 12px;
    color: var(--el-text-color-secondary);
    font-style: italic;
  }
}

// 角色选择项在大屏幕下的特殊处理
.role-selection-item {
  @media (min-width: 768px) {
    margin-top: 8px;
  }
}

// 响应式调整卡片宽度
@media (max-width: 480px) {
  .register-card {
    width: 95%;
  }

  .register-card .content {
    padding: 20px 30px 30px 30px;
  }
}
</style>
