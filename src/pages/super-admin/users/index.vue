<script lang="ts" setup>
import type { User, UserCreateRequest, UserUpdateRequest } from "@/pages/super-admin/apis/type"
import { ElMessage, ElMessageBox } from "element-plus"
import { onMounted, reactive, ref } from "vue"
import { formatDateTime } from "@/common/utils/datetime"
import {
  createUserApi,
  deleteUserApi,
  getUsersApi,
  updateUserApi
} from "@/pages/super-admin/apis"

// 状态变量
const users = ref<User[]>([])
const loading = ref(false)
const dialogVisible = ref(false)
const dialogType = ref<"create" | "edit">("create")
const pagination = reactive({
  page: 0,
  size: 10,
  total: 0
})

interface FilterForm {
  username?: string
  role?: "ROLE_STUDENT" | "ROLE_EMPLOYER" | "ROLE_ADMIN"
}

// 筛选条件
const filterForm = reactive<FilterForm>({
  username: "",
  role: undefined
})

// 表单数据
const userForm = reactive<UserCreateRequest>({
  username: "",
  password: "",
  role: "ROLE_STUDENT",
  nickname: ""
})

const editingUser = ref<User | null>(null)

// 角色标签样式
function roleTagType(role: string): "success" | "primary" | "danger" | "info" {
  const typeMap: Record<string, "success" | "primary" | "danger" | "info"> = {
    ROLE_STUDENT: "success",
    ROLE_EMPLOYER: "danger",
    ROLE_ADMIN: "primary",
    ROLE_SUPERADMIN: "info"
  }
  return typeMap[role] || "info"
}

function roleLabel(role: string) {
  const labelMap: Record<string, string> = {
    ROLE_STUDENT: "学生",
    ROLE_EMPLOYER: "企业",
    ROLE_ADMIN: "管理员",
    ROLE_SUPERADMIN: "超级管理员"
  }
  return labelMap[role] || role
}

// 获取用户列表
async function fetchUsers() {
  loading.value = true
  try {
    const response = await getUsersApi({
      page: pagination.page,
      size: pagination.size,
      username: filterForm.username || undefined,
      role: filterForm.role || undefined
    })

    if (response.code === 0) {
      users.value = response.data.content
      pagination.total = response.data.totalElements
    } else {
      ElMessage.error(response.message || "获取用户列表失败")
    }
  } catch (error) {
    ElMessage.error("获取用户列表失败")
    console.error("获取用户列表失败:", error)
  } finally {
    loading.value = false
  }
}

// 显示创建对话框
function showCreateDialog() {
  dialogType.value = "create"
  Object.assign(userForm, {
    username: "",
    password: "",
    role: "ROLE_STUDENT",
    nickname: ""
  })
  dialogVisible.value = true
}

// 显示编辑对话框
function showEditDialog(user: User) {
  dialogType.value = "edit"
  editingUser.value = user
  Object.assign(userForm, {
    username: user.username,
    role: user.role,
    nickname: user.nickname || ""
  })
  // 编辑时不显示密码字段
  userForm.password = ""
  dialogVisible.value = true
}

// 提交表单
async function submitForm() {
  // 表单验证
  if (!userForm.username.trim()) {
    ElMessage.warning("请输入账号")
    return
  }

  if (dialogType.value === "create" && !userForm.password) {
    ElMessage.warning("请输入密码")
    return
  }

  try {
    let response
    if (dialogType.value === "create") {
      response = await createUserApi(userForm)
    } else if (editingUser.value) {
      const updateData: UserUpdateRequest = {
        nickname: userForm.nickname,
        password: userForm.password === "" ? undefined : userForm.password
      }
      response = await updateUserApi(editingUser.value!.id, updateData)
    }

    if (response?.code === 0) {
      ElMessage.success(dialogType.value === "create" ? "用户创建成功" : "用户更新成功")
      dialogVisible.value = false
      fetchUsers()
    } else {
      ElMessage.error(response?.message || "操作失败")
    }
  } catch (error) {
    ElMessage.error(dialogType.value === "create" ? "用户创建失败" : "用户更新失败")
    console.error("操作失败:", error)
  }
}

// 删除用户
async function deleteUser(user: User) {
  try {
    await ElMessageBox.confirm(
      `确定要删除用户 "${user.username}" 吗？此操作不可撤销。`,
      "删除确认",
      {
        confirmButtonText: "确定",
        cancelButtonText: "取消",
        type: "warning"
      }
    )

    const response = await deleteUserApi(user.id)
    if (response.code === 0) {
      ElMessage.success("用户删除成功")
      fetchUsers()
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
    username: "",
    role: ""
  })
  pagination.page = 0
  fetchUsers()
}

// 页码变化
function handlePageChange(page: number) {
  pagination.page = page
  fetchUsers()
}

// 每页大小变化
function handleSizeChange(size: number) {
  pagination.size = size
  pagination.page = 0
  fetchUsers()
}

// 页面加载时获取数据
onMounted(() => {
  fetchUsers()
})
</script>

<template>
  <div class="app-container user-management">
    <!-- 筛选和操作栏 -->
    <el-card style="margin-bottom: 20px;">
      <div class="filter-bar">
        <div class="filter-left">
          <el-input
            v-model="filterForm.username"
            placeholder="搜索账号"
            style="width: 200px;"
            clearable
            @keyup.enter="resetForm"
          >
            <template #prefix>
              <el-icon><Search /></el-icon>
            </template>
          </el-input>

          <el-select v-model="filterForm.role" placeholder="筛选角色" style="width: 150px; margin-left: 10px;" clearable>
            <el-option label="学生" value="ROLE_STUDENT" />
            <el-option label="企业" value="ROLE_EMPLOYER" />
            <el-option label="管理员" value="ROLE_ADMIN" />
            <el-option label="超级管理员" value="ROLE_SUPERADMIN" />
          </el-select>

          <el-button type="primary" @click="resetForm" style="margin-left: 10px;">
            <el-icon><Search /></el-icon>
            搜索
          </el-button>
        </div>

        <div class="filter-right">
          <el-button type="success" @click="showCreateDialog">
            <el-icon><Plus /></el-icon>
            创建用户
          </el-button>
          <el-button @click="fetchUsers">
            <el-icon><Refresh /></el-icon>
            刷新
          </el-button>
        </div>
      </div>
    </el-card>

    <!-- 用户列表 -->
    <el-card>
      <template #header>
        <div class="card-header">
          <span>用户管理</span>
          <span class="total-count">总计: {{ pagination.total }}</span>
        </div>
      </template>

      <el-table
        :data="users"
        v-loading="loading"
        style="width: 100%"
      >
        <el-table-column prop="id" label="ID" width="80" />
        <el-table-column prop="username" label="账号" min-width="120" />
        <el-table-column prop="nickname" label="昵称" min-width="120" />
        <el-table-column prop="role" label="角色" width="100" align="center">
          <template #default="{ row }">
            <el-tag :type="roleTagType(row.role)">
              {{ roleLabel(row.role) }}
            </el-tag>
          </template>
        </el-table-column>
        <el-table-column prop="enabled" label="状态" width="80" align="center">
          <template #default="{ row }">
            <el-tag :type="row.enabled ? 'success' : 'danger'">
              {{ row.enabled ? '启用' : '禁用' }}
            </el-tag>
          </template>
        </el-table-column>
        <el-table-column label="创建时间" width="180">
          <template #default="{ row }">
            {{ formatDateTime(row.createdAt) }}
          </template>
        </el-table-column>
        <el-table-column label="更新时间" width="180">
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
              @click="deleteUser(row)"
            >
              删除
            </el-button>
          </template>
        </el-table-column>
      </el-table>

      <div v-if="users.length === 0 && !loading" class="empty-state">
        <el-empty description="暂无用户数据" />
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
      :title="dialogType === 'create' ? '创建用户' : '编辑用户'"
      v-model="dialogVisible"
      width="500px"
    >
      <el-form :model="userForm" label-width="100px">
        <el-form-item label="账号" required>
          <el-input v-model="userForm.username" placeholder="请输入账号" />
        </el-form-item>

        <el-form-item v-if="dialogType === 'create'" label="密码" required>
          <el-input
            v-model="userForm.password"
            type="password"
            placeholder="请输入密码"
            show-password
          />
        </el-form-item>

        <el-form-item label="角色" required>
          <el-radio-group v-model="userForm.role">
            <el-radio label="ROLE_STUDENT">
              学生
            </el-radio>
            <el-radio label="ROLE_EMPLOYER">
              企业
            </el-radio>
            <el-radio label="ROLE_ADMIN">
              管理员
            </el-radio>
          </el-radio-group>
        </el-form-item>

        <el-form-item label="昵称">
          <el-input v-model="userForm.nickname" placeholder="请输入昵称（选填）" />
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
.user-management {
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
