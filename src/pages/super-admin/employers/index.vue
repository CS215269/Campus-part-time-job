<script lang="ts" setup>
import type { Employer, EmployerCreateRequest, EmployerUpdateRequest } from "@/pages/super-admin/apis/type"
import { ElMessage, ElMessageBox } from "element-plus"
import { onMounted, reactive, ref } from "vue"
import { formatDateTime } from "@/common/utils/datetime"
import {
  createEmployerApi,
  createUserApi,
  deleteEmployerApi,
  getEmployersApi,
  getUsersApi,
  updateEmployerApi
} from "@/pages/super-admin/apis"

// 状态变量
const employers = ref<Employer[]>([])
const users = ref<any[]>([])
const loading = ref(false)
const dialogVisible = ref(false)
const dialogType = ref<"create" | "edit">("create")
const pagination = reactive({
  page: 0,
  size: 10,
  total: 0
})

// 筛选条件
const filterForm = reactive({
  name: ""
})

// 表单数据
const employerForm = reactive<EmployerCreateRequest>({
  name: "",
  email: "",
  phone: "",
  address: "",
  industry: "",
  introduction: "",
  website: "",
  userId: 0,
  username: "",
  password: ""
})

// 账号创建模式
const createAccountMode = ref<"select" | "create">("select")
const confirmPassword = ref("")

const editingEmployer = ref<Employer | null>(null)

// 获取企业列表
async function fetchEmployers() {
  loading.value = true
  try {
    const response = await getEmployersApi({
      page: pagination.page,
      size: pagination.size,
      name: filterForm.name || undefined
    })

    if (response.code === 0) {
      employers.value = response.data.content
      pagination.total = response.data.totalElements
    } else {
      ElMessage.error(response.message || "获取企业列表失败")
    }
  } catch (error) {
    ElMessage.error("获取企业列表失败")
    console.error("获取企业列表失败:", error)
  } finally {
    loading.value = false
  }
}

// 获取用户列表（用于创建企业时选择关联用户）
async function fetchUsers() {
  try {
    const response = await getUsersApi({
      page: 0,
      size: 1000,
      role: "ROLE_EMPLOYER"
    })

    if (response.code === 0) {
      users.value = response.data.content
    }
  } catch (error) {
    console.error("获取用户列表失败:", error)
  }
}

// 显示创建对话框
async function showCreateDialog() {
  await fetchUsers()
  dialogType.value = "create"
  createAccountMode.value = "select"
  confirmPassword.value = ""
  Object.assign(employerForm, {
    name: "",
    email: "",
    phone: "",
    address: "",
    industry: "",
    introduction: "",
    website: "",
    userId: undefined,
    username: "",
    password: ""
  })
  dialogVisible.value = true
}

// 显示编辑对话框
function showEditDialog(employer: Employer) {
  dialogType.value = "edit"
  editingEmployer.value = employer
  Object.assign(employerForm, {
    name: employer.name,
    email: employer.email,
    phone: employer.phone,
    address: employer.address,
    industry: employer.industry,
    introduction: employer.introduction,
    website: employer.website,
    userId: employer.userId
  })
  // 编辑时不需要账号和密码
  delete employerForm.username
  delete employerForm.password
  dialogVisible.value = true
}

// 提交表单
async function submitForm() {
  // 表单验证
  if (!employerForm.name.trim()) {
    ElMessage.warning("请输入企业名称")
    return
  }

  if (!employerForm.email.trim()) {
    ElMessage.warning("请输入企业邮箱")
    return
  }

  // 简单的邮箱格式验证
  const emailRegex = /^[^\s@]+@[^\s@][^\s.@]*\.[^\s@]+$/
  if (!emailRegex.test(employerForm.email)) {
    ElMessage.warning("请输入有效的邮箱地址")
    return
  }

  if (!employerForm.phone.trim()) {
    ElMessage.warning("请输入企业电话")
    return
  }

  if (!employerForm.address.trim()) {
    ElMessage.warning("请输入企业地址")
    return
  }

  if (!employerForm.industry.trim()) {
    ElMessage.warning("请输入所属行业")
    return
  }

  if (!employerForm.introduction.trim()) {
    ElMessage.warning("请输入企业介绍")
    return
  }

  // 创建模式验证
  if (dialogType.value === "create") {
    if (createAccountMode.value === "select" && !employerForm.userId) {
      ElMessage.warning("请选择关联用户")
      return
    }
    if (createAccountMode.value === "create") {
      if (employerForm.username && employerForm.password) {
        if (!employerForm.username.trim() || !employerForm.password.trim()) {
          ElMessage.warning("请输入账号和密码")
          return
        }
        if (employerForm.password !== confirmPassword.value) {
          ElMessage.warning("两次输入的密码不一致")
          return
        }
      }
    }
  }

  try {
    let response
    if (dialogType.value === "create") {
      if (createAccountMode.value === "create" && employerForm.username && employerForm.password) {
        // 创建新模式：先创建用户，再创建企业
        const userResponse = await createUserApi({
          username: employerForm.username,
          password: employerForm.password,
          role: "ROLE_EMPLOYER",
          nickname: employerForm.name
        })

        if (userResponse.code === 0) {
          // 创建企业记录，关联新创建的用户
          const employerData = {
            ...employerForm,
            userId: userResponse.data.id
          }
          delete employerData.username
          delete employerData.password

          response = await createEmployerApi(employerData)

          if (response.code === 0) {
            ElMessage.success("企业创建成功（已创建新账号）")
          } else {
            ElMessage.error(response.message || "企业创建失败")
          }
        } else {
          ElMessage.error(userResponse.message || "创建用户失败")
        }
      } else {
        // 选择模式：直接关联现有用户
        response = await createEmployerApi(employerForm)
      }
    } else if (editingEmployer.value) {
      const updateData: EmployerUpdateRequest = {
        name: employerForm.name,
        email: employerForm.email,
        phone: employerForm.phone,
        address: employerForm.address,
        industry: employerForm.industry,
        introduction: employerForm.introduction,
        website: employerForm.website
      }
      response = await updateEmployerApi(editingEmployer.value.id, updateData)
    }

    if (response?.code === 0) {
      ElMessage.success(dialogType.value === "create" ? "企业创建成功" : "企业更新成功")
      dialogVisible.value = false
      fetchEmployers()
    } else {
      ElMessage.error(response?.message || "操作失败")
    }
  } catch (error) {
    ElMessage.error(dialogType.value === "create" ? "企业创建失败" : "企业更新失败")
    console.error("操作失败:", error)
  }
}

// 删除企业
async function deleteEmployer(employer: Employer) {
  try {
    await ElMessageBox.confirm(
      `确定要删除企业 "${employer.name}" 吗？此操作不可撤销。`,
      "删除确认",
      {
        confirmButtonText: "确定",
        cancelButtonText: "取消",
        type: "warning"
      }
    )

    const response = await deleteEmployerApi(employer.id)
    if (response.code === 0) {
      ElMessage.success("企业删除成功")
      fetchEmployers()
    } else {
      ElMessage.error(response.message || "删除失败")
    }
  } catch (error) {
    if (error !== "cancel") {
      ElMessage.error("删除失败")
      console.error("删除失败:", error)
    }
  }
}

// 重置表单
function resetForm() {
  Object.assign(filterForm, {
    name: ""
  })
  pagination.page = 0
  fetchEmployers()
}

// 页码变化
function handlePageChange(page: number) {
  pagination.page = page
  fetchEmployers()
}

// 每页大小变化
function handleSizeChange(size: number) {
  pagination.size = size
  pagination.page = 0
  fetchEmployers()
}

// 页面加载时获取数据
onMounted(() => {
  fetchEmployers()
})
</script>

<template>
  <div class="app-container employer-management">
    <!-- 筛选和操作栏 -->
    <el-card style="margin-bottom: 20px;">
      <div class="filter-bar">
        <div class="filter-left">
          <el-input
            v-model="filterForm.name"
            placeholder="搜索企业名称"
            style="width: 250px;"
            clearable
            @keyup.enter="resetForm"
          >
            <template #prefix>
              <el-icon><Search /></el-icon>
            </template>
          </el-input>

          <el-button type="primary" @click="resetForm" style="margin-left: 10px;">
            <el-icon><Search /></el-icon>
            搜索
          </el-button>
        </div>

        <div class="filter-right">
          <el-button type="success" @click="showCreateDialog">
            <el-icon><Plus /></el-icon>
            创建企业
          </el-button>
          <el-button @click="fetchEmployers">
            <el-icon><Refresh /></el-icon>
            刷新
          </el-button>
        </div>
      </div>
    </el-card>

    <!-- 企业列表 -->
    <el-card>
      <template #header>
        <div class="card-header">
          <span>企业管理</span>
          <span class="total-count">总计: {{ pagination.total }}</span>
        </div>
      </template>

      <el-table
        :data="employers"
        v-loading="loading"
        style="width: 100%"
      >
        <el-table-column prop="id" label="ID" width="80" />
        <el-table-column prop="username" label="账号" min-width="150" />
        <el-table-column prop="name" label="企业名称" min-width="200" />
        <el-table-column prop="email" label="邮箱" min-width="200" />
        <el-table-column prop="phone" label="电话" min-width="150" />
        <el-table-column prop="address" label="地址" min-width="200" />
        <el-table-column prop="industry" label="所属行业" min-width="150" />
        <el-table-column prop="website" label="网站" min-width="200" />
        <el-table-column label="创建时间" width="180">
          <template #default="{ row }">
            {{ formatDateTime(row.createdAt) }}
          </template>
        </el-table-column>
        <el-table-column label="修改时间" width="180">
          <template #default="{ row }">
            {{ formatDateTime(row.updatedAt) }}
          </template>
        </el-table-column>
        <el-table-column label="操作" width="180" fixed="right">
          <template #default="{ row }">
            <el-button
              type="primary"
              size="small"
              @click="showEditDialog(row)"
            >
              编辑
            </el-button>
            <el-button
              type="danger"
              size="small"
              @click="deleteEmployer(row)"
            >
              删除
            </el-button>
          </template>
        </el-table-column>
      </el-table>

      <div v-if="employers.length === 0 && !loading" class="empty-state">
        <el-empty description="暂无企业数据" />
      </div>

      <!-- 分页 -->
      <div v-if="pagination.total > 0" class="pagination-container">
        <el-pagination
          v-model:current-page="pagination.page"
          v-model:page-size="pagination.size"
          :page-sizes="[10, 20, 50, 100]"
          :total="pagination.total"
          layout="total, sizes, prev, pager, next, jumper"
          @size-change="handleSizeChange"
          @current-change="handlePageChange"
        />
      </div>
    </el-card>

    <!-- 创建/编辑对话框 -->
    <el-dialog
      :title="dialogType === 'create' ? '创建企业' : '编辑企业'"
      v-model="dialogVisible"
      width="700px"
    >
      <el-form :model="employerForm" label-width="100px">
        <!-- 创建模式选择 -->
        <el-form-item v-if="dialogType === 'create'" label="账号方式">
          <el-radio-group v-model="createAccountMode">
            <el-radio label="select">
              关联现有用户
            </el-radio>
            <el-radio label="create">
              创建新账号
            </el-radio>
          </el-radio-group>
        </el-form-item>

        <!-- 关联现有用户 -->
        <el-form-item v-if="dialogType === 'create' && createAccountMode === 'select'" label="关联用户" required>
          <el-select v-model="employerForm.userId" placeholder="请选择关联用户" style="width: 100%;">
            <el-option
              v-for="user in users"
              :key="user.id"
              :label="`${user.username} (${user.nickname || '无昵称'})`"
              :value="user.id"
            />
          </el-select>
        </el-form-item>

        <!-- 创建新账号 -->
        <template v-if="dialogType === 'create' && createAccountMode === 'create'">
          <el-form-item label="账号" required>
            <el-input v-model="employerForm.username" placeholder="请输入登录账号" />
          </el-form-item>

          <el-form-item label="密码" required>
            <el-input
              v-model="employerForm.password"
              type="password"
              placeholder="请输入登录密码"
              show-password
            />
          </el-form-item>

          <el-form-item label="确认密码" required>
            <el-input
              v-model="confirmPassword"
              type="password"
              placeholder="请再次输入密码"
              show-password
            />
          </el-form-item>
        </template>

        <el-form-item label="企业名称" required>
          <el-input v-model="employerForm.name" placeholder="请输入企业名称" />
        </el-form-item>

        <el-form-item label="企业邮箱" required>
          <el-input v-model="employerForm.email" placeholder="请输入企业邮箱" />
        </el-form-item>

        <el-form-item label="企业电话" required>
          <el-input v-model="employerForm.phone" placeholder="请输入企业电话" />
        </el-form-item>

        <el-form-item label="企业地址" required>
          <el-input v-model="employerForm.address" placeholder="请输入企业地址" />
        </el-form-item>

        <el-form-item label="所属行业" required>
          <el-input v-model="employerForm.industry" placeholder="请输入所属行业" />
        </el-form-item>

        <el-form-item label="企业介绍" required>
          <el-input
            v-model="employerForm.introduction"
            type="textarea"
            :rows="4"
            placeholder="请输入企业介绍"
          />
        </el-form-item>

        <el-form-item label="官方网站">
          <el-input v-model="employerForm.website" placeholder="请输入官方网站URL" />
        </el-form-item>
      </el-form>

      <template #footer>
        <div class="dialog-footer">
          <el-button @click="dialogVisible = false">
            取消
          </el-button>
          <el-button type="primary" @click="submitForm">
            确认
          </el-button>
        </div>
      </template>
    </el-dialog>
  </div>
</template>

<style lang="scss" scoped>
.employer-management {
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

    .total-count {
      font-size: 14px;
      color: var(--el-text-color-secondary);
    }
  }

  .empty-state {
    text-align: center;
    padding: 40px 0;
  }

  .pagination-container {
    margin-top: 20px;
    text-align: right;
  }

  .dialog-footer {
    text-align: right;
  }
}
</style>
