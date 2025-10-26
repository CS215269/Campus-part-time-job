<script lang="ts" setup>
import type { Admin, AdminCreateRequest, AdminUpdateRequest } from "@/pages/super-admin/apis/type"
import { ElMessage, ElMessageBox } from "element-plus"
import { onMounted, reactive, ref } from "vue"
import { formatDateTime } from "@/common/utils/datetime"
import {
  createAdminApi,
  deleteAdminApi,
  getAdminsApi,
  updateAdminApi
} from "@/pages/super-admin/apis"

// 状态变量
const admins = ref<Admin[]>([])
const loading = ref(false)
const dialogVisible = ref(false)
const dialogType = ref<"create" | "edit">("create")
const pagination = reactive({
  page: 0,
  size: 10,
  total: 0
})
interface FilterForm {
  name?: string
  status?: "ENABLED" | "DISABLED"
}

// 筛选条件
const filterForm: FilterForm = {
  name: "",
  status: undefined
}

// 表单数据
const adminForm = reactive<AdminCreateRequest>({
  username: "",
  password: "",
  name: "",
  email: "",
  phone: "",
  remarks: ""
})

const editingAdmin = ref<Admin | null>(null)

// 状态标签样式
function statusTagType(status?: string) {
  if (status) {
    if (status === "ENABLED") {
      return "success"
    } else if (status === "DISABLED") {
      return "danger"
    } else {
      return "primary"
    }
  } else {
    return "primary"
  }
}

// 状态标签文本
function statusLabel(status?: string) {
  if (status) {
    if (status === "ENABLED") {
      return "启用"
    } else if (status === "DISABLED") {
      return "禁用"
    } else {
      return "未知"
    }
  } else {
    return "未知"
  }
}

// 获取管理员列表
async function fetchAdmins() {
  loading.value = true
  try {
    const response = await getAdminsApi({
      page: pagination.page,
      size: pagination.size,
      name: filterForm.name || undefined,
      status: filterForm.status || undefined
    })

    if (response.code === 0) {
      admins.value = response.data.content
      pagination.total = response.data.totalElements
    } else {
      ElMessage.error(response.message || "获取管理员列表失败")
    }
  } catch (error) {
    ElMessage.error("获取管理员列表失败")
    console.error("获取管理员列表失败:", error)
  } finally {
    loading.value = false
  }
}

// 显示创建对话框
function showCreateDialog() {
  dialogType.value = "create"
  Object.assign(adminForm, {
    username: "",
    password: "",
    name: "",
    email: "",
    phone: "",
    remarks: ""
  })
  dialogVisible.value = true
}

// 显示编辑对话框
function showEditDialog(admin: Admin) {
  dialogType.value = "edit"
  editingAdmin.value = admin
  Object.assign(adminForm, {
    name: admin.name,
    email: admin.email,
    phone: admin.phone,
    remarks: admin.remarks
  })
  // 编辑时不显示用户名和密码
  adminForm.username = ""
  adminForm.password = ""
  dialogVisible.value = true
}

// 提交表单
async function submitForm() {
  // 表单验证
  if (dialogType.value === "create" && !adminForm.username.trim()) {
    ElMessage.warning("请输入用户名")
    return
  }

  if (dialogType.value === "create" && !adminForm.password) {
    ElMessage.warning("请输入密码")
    return
  }

  if (!adminForm.name.trim()) {
    ElMessage.warning("请输入管理员姓名")
    return
  }

  if (!adminForm.phone.trim()) {
    ElMessage.warning("请输入手机号")
    return
  }

  // 简单的邮箱格式验证
  const emailRegex = /^[^\s@]+@[^\s@][^\s.@]*\.[^\s@]+$/
  if (adminForm.email && !emailRegex.test(adminForm.email)) {
    ElMessage.warning("请输入有效的邮箱地址")
    return
  }

  // 手机号格式验证
  if (adminForm.phone && !/^1[3-9]\d{9}$/.test(adminForm.phone)) {
    ElMessage.warning("请输入有效的手机号码")
    return
  }

  try {
    let response
    if (dialogType.value === "create") {
      response = await createAdminApi(adminForm)
    } else if (editingAdmin.value) {
      const updateData: AdminUpdateRequest = {
        name: adminForm.name,
        email: adminForm.email,
        phone: adminForm.phone,
        remarks: adminForm.remarks
      }
      response = await updateAdminApi(editingAdmin.value.id, updateData)
    }

    if (response?.code === 0) {
      ElMessage.success(dialogType.value === "create" ? "管理员创建成功" : "管理员更新成功")
      dialogVisible.value = false
      fetchAdmins()
    } else {
      ElMessage.error(response?.message || "操作失败")
    }
  } catch (error) {
    ElMessage.error(dialogType.value === "create" ? "管理员创建失败" : "管理员更新失败")
    console.error("操作失败:", error)
  }
}

// 删除管理员
async function deleteAdmin(admin: Admin) {
  try {
    await ElMessageBox.confirm(
      `确定要删除管理员 "${admin.name}" 吗？此操作不可撤销。`,
      "删除确认",
      {
        confirmButtonText: "确定",
        cancelButtonText: "取消",
        type: "warning"
      }
    )

    const response = await deleteAdminApi(admin.id)
    if (response.code === 0) {
      ElMessage.success("管理员删除成功")
      fetchAdmins()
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
    name: "",
    status: ""
  })
  pagination.page = 0
  fetchAdmins()
}

// 页码变化
function handlePageChange(page: number) {
  pagination.page = page
  fetchAdmins()
}

// 每页大小变化
function handleSizeChange(size: number) {
  pagination.size = size
  pagination.page = 0
  fetchAdmins()
}

// 页面加载时获取数据
onMounted(() => {
  fetchAdmins()
})
</script>

<template>
  <div class="app-container admin-management">
    <!-- 筛选和操作栏 -->
    <el-card style="margin-bottom: 20px;">
      <div class="filter-bar">
        <div class="filter-left">
          <el-input
            v-model="filterForm.name"
            placeholder="搜索管理员姓名"
            style="width: 200px;"
            clearable
            @keyup.enter="resetForm"
          >
            <template #prefix>
              <el-icon><Search /></el-icon>
            </template>
          </el-input>

          <el-select v-model="filterForm.status" placeholder="筛选状态" style="width: 150px; margin-left: 10px;" clearable>
            <el-option label="启用" value="ENABLED" />
            <el-option label="禁用" value="DISABLED" />
          </el-select>

          <el-button type="primary" @click="resetForm" style="margin-left: 10px;">
            <el-icon><Search /></el-icon>
            搜索
          </el-button>
        </div>

        <div class="filter-right">
          <el-button type="success" @click="showCreateDialog">
            <el-icon><Plus /></el-icon>
            创建管理员
          </el-button>
          <el-button @click="fetchAdmins">
            <el-icon><Refresh /></el-icon>
            刷新
          </el-button>
        </div>
      </div>
    </el-card>

    <!-- 管理员列表 -->
    <el-card>
      <template #header>
        <div class="card-header">
          <span>管理员管理</span>
          <span class="total-count">总计: {{ pagination.total }}</span>
        </div>
      </template>

      <el-table
        :data="admins"
        v-loading="loading"
        style="width: 100%"
      >
        <el-table-column prop="id" label="ID" width="80" />
        <el-table-column prop="username" label="用户名" min-width="150" />
        <el-table-column prop="name" label="姓名" min-width="120" />
        <el-table-column prop="email" label="邮箱" min-width="200" />
        <el-table-column prop="phone" label="手机号" width="140" />
        <el-table-column prop="status" label="状态" width="80">
          <template #default="{ row }">
            <el-tag :type="statusTagType(row.status)">
              {{ statusLabel(row.status) }}
            </el-tag>
          </template>
        </el-table-column>
        <el-table-column prop="remarks" label="备注" min-width="200" show-overflow-tooltip />
        <el-table-column label="创建时间" width="180">
          <template #default="{ row }">
            {{ formatDateTime(row.createdAt) }}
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
              @click="deleteAdmin(row)"
            >
              删除
            </el-button>
          </template>
        </el-table-column>
      </el-table>

      <div v-if="admins.length === 0 && !loading" class="empty-state">
        <el-empty description="暂无管理员数据" />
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
      :title="dialogType === 'create' ? '创建管理员' : '编辑管理员'"
      v-model="dialogVisible"
      width="600px"
    >
      <el-form :model="adminForm" label-width="100px">
        <el-form-item v-if="dialogType === 'create'" label="用户名" required>
          <el-input v-model="adminForm.username" placeholder="请输入登录用户名" />
        </el-form-item>

        <el-form-item v-if="dialogType === 'create'" label="密码" required>
          <el-input
            v-model="adminForm.password"
            type="password"
            placeholder="请输入密码"
            show-password
          />
        </el-form-item>

        <el-form-item label="姓名" required>
          <el-input v-model="adminForm.name" placeholder="请输入管理员姓名" />
        </el-form-item>

        <el-form-item label="手机号" required>
          <el-input v-model="adminForm.phone" placeholder="请输入手机号" />
        </el-form-item>

        <el-form-item label="邮箱">
          <el-input v-model="adminForm.email" placeholder="请输入邮箱" />
        </el-form-item>

        <el-form-item label="备注">
          <el-input
            v-model="adminForm.remarks"
            type="textarea"
            :rows="3"
            placeholder="请输入备注信息（选填）"
          />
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
.admin-management {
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
