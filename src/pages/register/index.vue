<script lang="ts" setup>
import type { FormRules } from "element-plus"
import ThemeSwitch from "@@/components/ThemeSwitch/index.vue"
import { Key, Loading, Lock, Picture, User } from "@element-plus/icons-vue"
import { useRouter } from "vue-router"
import { useSettingsStore } from "@/pinia/stores/settings"
import { registerApi } from "./apis"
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
  role: "ROLE_STUDENT" as const,
  code: ""
})

/** 注册表单校验规则 */
const registerFormRules: FormRules = {
  username: [
    { required: true, message: "请输入用户名", trigger: "blur" },
    { min: 3, max: 20, message: "长度在 3 到 20 个字符", trigger: "blur" }
  ],
  password: [
    { required: true, message: "请输入密码", trigger: "blur" },
    { min: 6, max: 20, message: "长度在 6 到 20 个字符", trigger: "blur" }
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
    { required: true, message: "请输入昵称", trigger: "blur" },
    { min: 2, max: 20, message: "长度在 2 到 20 个字符", trigger: "blur" }
  ],
  role: [
    { required: true, message: "请选择用户角色", trigger: "change" }
  ],
  code: [
    { required: true, message: "请输入验证码", trigger: "blur" }
  ]
}

/** 用户角色选项 */
const roleOptions = [
  { label: "学生", value: "ROLE_STUDENT" },
  { label: "企业", value: "ROLE_EMPLOYER" }
]

/** 注册 */
async function handleRegister() {
  registerFormRef.value?.validate((valid) => {
    if (!valid) {
      ElMessage.error("表单校验不通过")
      return
    }
    loading.value = true

    registerApi({
      username: registerFormData.username,
      password: registerFormData.password,
      nickname: registerFormData.nickname,
      role: registerFormData.role
    }).then((res) => {
      if (res.code === 0) {
        ElMessage.success("注册成功，请登录")
        router.push("/login")
      } else {
        ElMessage.error(res.message || "注册失败")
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
  registerFormData.code = ""
  // 清空验证图片
  codeUrl.value = ""
  // 获取验证码图片
  import("@/api-client").then(({ DefaultApi }) => {
    const api = new DefaultApi()
    api.getUserInfo().then(() => {
      // 这里可以添加获取验证码的逻辑
      codeUrl.value = "data:image/svg+xml;base64,PHN2ZyB3aWR0aD0iMTAwIiBoZWlnaHQ9IjQwIiB4bWxucz0iaHR0cDovL3d3dy53My5vcmcvMjAwMC9zdmciPjxyZWN0IHdpZHRoPSIxMDAiIGhlaWdodD0iNDAiIGZpbGw9IiNmMGYwZjAiLz48dGV4dCB4PSI1MCIgeT0iMjUiIGZvbnQtZmFtaWx5PSJBcmlhbCIgZm9udC1zaXplPSIxOCIgZmlsbD0iIzMzMzMzMyIgdGV4dC1hbmNob3I9Im1pZGRsZSIgZHk9Ii4zZW0iPi4uLjwvdGV4dD48L3N2Zz4="
    }).catch(() => {
      codeUrl.value = "data:image/svg+xml;base64,PHN2ZyB3aWR0aD0iMTAwIiBoZWlnaHQ9IjQwIiB4bWxucz0iaHR0cDovL3d3dy53My5vcmcvMjAwMC9zdmciPjxyZWN0IHdpZHRoPSIxMDAiIGhlaWdodD0iNDAiIGZpbGw9IiNmMGYwZjAiLz48dGV4dCB4PSI1MCIgeT0iMjUiIGZvbnQtZmFtaWx5PSJBcmlhbCIgZm9udC1zaXplPSIxOCIgZmlsbD0iIzMzMzMzMyIgdGV4dC1hbmNob3I9Im1pZGRsZSIgZHk9Ii4zZW0iPi4uLjwvdGV4dD48L3N2Zz4="
    })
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
        >
          <el-form-item prop="username">
            <el-input
              v-model.trim="registerFormData.username"
              placeholder="用户名（学号/手机号/企业账号）"
              type="text"
              tabindex="1"
              :prefix-icon="User"
              size="large"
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
            />
          </el-form-item>

          <el-form-item prop="role">
            <el-select
              v-model="registerFormData.role"
              placeholder="选择用户角色"
              size="large"
              style="width: 100%"
            >
              <el-option
                v-for="option in roleOptions"
                :key="option.value"
                :label="option.label"
                :value="option.value"
              />
            </el-select>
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
              @blur="handleBlur"
              @focus="handleFocus"
            >
              <template #append>
                <el-image :src="codeUrl" draggable="false" @click="createCode">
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
            <el-button :loading="loading" type="primary" size="large" @click.prevent="handleRegister">
              注 册
            </el-button>
            <el-button size="large" @click.prevent="goToLogin">
              返回登录
            </el-button>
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
    width: 480px;
    max-width: 90%;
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
</style>
