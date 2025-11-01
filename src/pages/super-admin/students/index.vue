<script lang="ts" setup>
import type { Student, StudentCreateRequest, StudentUpdateRequest } from "@/pages/super-admin/apis/type"
import { ElMessage, ElMessageBox } from "element-plus"
import { onMounted, reactive, ref } from "vue"
import { formatDateTime } from "@/common/utils/datetime"
import {
  createStudentApi,
  createUserApi,
  deleteStudentApi,
  getStudentsApi,
  getUsersApi,
  updateStudentApi
} from "@/pages/super-admin/apis"

// 状态变量
const students = ref<Student[]>([])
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
  fullName: "",
  major: ""
})

// 表单数据
const studentForm = reactive<StudentCreateRequest>({
  fullName: "",
  gender: "男",
  age: 18,
  major: "",
  className: "",
  phoneNumber: "",
  isVerified: false,
  userId: undefined,
  username: "",
  password: ""
})

// 账号创建模式
const createAccountMode = ref<"select" | "create">("select")
const confirmPassword = ref("")

const editingStudent = ref<Student | null>(null)

// 性别标签样式
function genderTagType(gender: string) {
  return gender === "男" ? "primary" : "success"
}

// 认证状态标签样式
function verifiedTagType(isVerified: boolean) {
  return isVerified ? "success" : "warning"
}

// 获取学生列表
async function fetchStudents() {
  loading.value = true
  try {
    const response = await getStudentsApi({
      page: pagination.page,
      size: pagination.size,
      fullName: filterForm.fullName || undefined,
      major: filterForm.major || undefined
    })

    if (response.code === 0) {
      students.value = response.data.content
      pagination.total = response.data.totalElements
    } else {
      ElMessage.error(response.message || "获取学生列表失败")
    }
  } catch (error) {
    ElMessage.error("获取学生列表失败")
    console.error("获取学生列表失败:", error)
  } finally {
    loading.value = false
  }
}

// 获取用户列表（用于创建学生时选择关联用户）
async function fetchUsers() {
  try {
    const response = await getUsersApi({
      page: 0,
      size: 1000,
      role: "ROLE_STUDENT"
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
  Object.assign(studentForm, {
    fullName: "",
    gender: "男",
    age: 18,
    major: "",
    className: "",
    phoneNumber: "",
    isVerified: false,
    userId: undefined,
    username: "",
    password: ""
  })
  dialogVisible.value = true
}

// 显示编辑对话框
function showEditDialog(student: Student) {
  dialogType.value = "edit"
  editingStudent.value = student
  Object.assign(studentForm, {
    fullName: student.fullName,
    gender: student.gender,
    age: student.age,
    major: student.major,
    className: student.className,
    phoneNumber: student.phoneNumber,
    isVerified: student.isVerified,
    userId: student.userId
  })
  dialogVisible.value = true
}

// 提交表单
async function submitForm() {
  // 表单验证
  if (!studentForm.fullName.trim()) {
    ElMessage.warning("请输入学生姓名")
    return
  }

  if (!studentForm.major.trim()) {
    ElMessage.warning("请输入专业")
    return
  }

  if (!studentForm.className.trim()) {
    ElMessage.warning("请输入班级")
    return
  }

  if (!studentForm.phoneNumber.trim()) {
    ElMessage.warning("请输入手机号")
    return
  }

  // 创建模式验证
  if (dialogType.value === "create") {
    if (createAccountMode.value === "select" && !studentForm.userId) {
      ElMessage.warning("请选择关联用户")
      return
    }
    if (createAccountMode.value === "create") {
      if (studentForm.username && studentForm.password) {
        if (!studentForm.username.trim() || !studentForm.password.trim()) {
          ElMessage.warning("请输入账号和密码")
          return
        }
        if (studentForm.password !== confirmPassword.value) {
          ElMessage.warning("两次输入的密码不一致")
          return
        }
      }
    }
  }

  try {
    let response
    if (dialogType.value === "create") {
      if (createAccountMode.value === "create" && studentForm.username && studentForm.password) {
        // 创建新模式：先创建用户，再创建学生
        const userResponse = await createUserApi({
          username: studentForm.username,
          password: studentForm.password,
          role: "ROLE_STUDENT",
          nickname: studentForm.fullName
        })

        if (userResponse.code === 0) {
          // 创建学生记录，关联新创建的用户
          const studentData = {
            ...studentForm,
            userId: userResponse.data.id
          }
          delete studentData.username
          delete studentData.password

          response = await createStudentApi(studentData)

          if (response.code === 0) {
            ElMessage.success("学生创建成功（已创建新账号）")
          } else {
            ElMessage.error(response.message || "学生创建失败")
          }
        } else {
          ElMessage.error(userResponse.message || "创建用户失败")
        }
      } else {
        // 选择模式：直接关联现有用户
        response = await createStudentApi(studentForm)
      }
    } else if (editingStudent.value) {
      const updateData: StudentUpdateRequest = {
        fullName: studentForm.fullName,
        gender: studentForm.gender,
        age: studentForm.age,
        major: studentForm.major,
        className: studentForm.className,
        phoneNumber: studentForm.phoneNumber,
        isVerified: studentForm.isVerified
      }
      response = await updateStudentApi(editingStudent.value.id, updateData)
    }

    if (response?.code === 0) {
      ElMessage.success(dialogType.value === "create" ? "学生创建成功" : "学生更新成功")
      dialogVisible.value = false
      fetchStudents()
    } else {
      ElMessage.error(response?.message || "操作失败")
    }
  } catch (error) {
    ElMessage.error(dialogType.value === "create" ? "学生创建失败" : "学生更新失败")
    console.error("操作失败:", error)
  }
}

// 删除学生
async function deleteStudent(student: Student) {
  try {
    await ElMessageBox.confirm(
      `确定要删除学生 "${student.fullName}" 吗？此操作不可撤销。`,
      "删除确认",
      {
        confirmButtonText: "确定",
        cancelButtonText: "取消",
        type: "warning"
      }
    )

    const response = await deleteStudentApi(student.id)
    if (response.code === 0) {
      ElMessage.success("学生删除成功")
      fetchStudents()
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
    fullName: "",
    major: ""
  })
  pagination.page = 0
  fetchStudents()
}

// 页码变化
function handlePageChange(page: number) {
  pagination.page = page
  fetchStudents()
}

// 每页大小变化
function handleSizeChange(size: number) {
  pagination.size = size
  pagination.page = 0
  fetchStudents()
}

// 页面加载时获取数据
onMounted(() => {
  fetchStudents()
})
</script>

<template>
  <div class="app-container student-management">
    <!-- 筛选和操作栏 -->
    <el-card style="margin-bottom: 20px;">
      <div class="filter-bar">
        <div class="filter-left">
          <el-input
            v-model="filterForm.fullName"
            placeholder="搜索学生姓名"
            style="width: 200px;"
            clearable
            @keyup.enter="resetForm"
            data-testid="super-admin-students-search-name"
          >
            <template #prefix>
              <el-icon><Search /></el-icon>
            </template>
          </el-input>

          <el-input
            v-model="filterForm.major"
            placeholder="搜索专业"
            style="width: 200px; margin-left: 10px;"
            clearable
            @keyup.enter="resetForm"
            data-testid="super-admin-students-search-major"
          >
            <template #prefix>
              <el-icon><Search /></el-icon>
            </template>
          </el-input>

          <el-button type="primary" @click="resetForm" style="margin-left: 10px;" data-testid="super-admin-students-search-btn">
            <el-icon><Search /></el-icon>
            搜索
          </el-button>
        </div>

        <div class="filter-right">
          <el-button type="success" @click="showCreateDialog" data-testid="super-admin-students-create-btn">
            <el-icon><Plus /></el-icon>
            创建学生
          </el-button>
          <el-button @click="fetchStudents" data-testid="super-admin-students-refresh-btn">
            <el-icon><Refresh /></el-icon>
            刷新
          </el-button>
        </div>
      </div>
    </el-card>

    <!-- 学生列表 -->
    <el-card>
      <template #header>
        <div class="card-header">
          <span>学生管理</span>
          <span class="total-count">总计: {{ pagination.total }}</span>
        </div>
      </template>

      <el-table
        :data="students"
        v-loading="loading"
        style="width: 100%"
      >
        <el-table-column prop="id" label="ID" width="80" />
        <el-table-column prop="username" label="账号" min-width="150" />
        <el-table-column prop="fullName" label="姓名" min-width="120" />
        <el-table-column prop="gender" label="性别" width="80">
          <template #default="{ row }">
            <el-tag :type="genderTagType(row.gender)">
              {{ row.gender }}
            </el-tag>
          </template>
        </el-table-column>
        <el-table-column prop="age" label="年龄" width="80" />
        <el-table-column prop="major" label="专业" min-width="150" />
        <el-table-column prop="className" label="班级" min-width="120" />
        <el-table-column prop="phoneNumber" label="手机号" width="140" />
        <el-table-column prop="isVerified" label="实名认证" width="100">
          <template #default="{ row }">
            <el-tag :type="verifiedTagType(row.isVerified)">
              {{ row.isVerified ? '已认证' : '未认证' }}
            </el-tag>
          </template>
        </el-table-column>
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
              :data-testid="`super-admin-students-edit-${row.id}`"
            >
              编辑
            </el-button>
            <el-button
              type="danger"
              size="small"
              @click="deleteStudent(row)"
              :data-testid="`super-admin-students-delete-${row.id}`"
            >
              删除
            </el-button>
          </template>
        </el-table-column>
      </el-table>

      <div v-if="students.length === 0 && !loading" class="empty-state">
        <el-empty description="暂无学生数据" />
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
          data-testid="super-admin-students-pagination"
        />
      </div>
    </el-card>

    <!-- 创建/编辑对话框 -->
    <el-dialog
      :title="dialogType === 'create' ? '创建学生' : '编辑学生'"
      v-model="dialogVisible"
      width="700px"
    >
      <el-form :model="studentForm" label-width="100px">
        <!-- 创建模式选择 -->
        <el-form-item v-if="dialogType === 'create'" label="账号方式">
          <el-radio-group v-model="createAccountMode">
            <el-radio label="select" data-testid="super-admin-students-mode-select">
              关联现有用户
            </el-radio>
            <el-radio label="create" data-testid="super-admin-students-mode-create">
              创建新账号
            </el-radio>
          </el-radio-group>
        </el-form-item>

        <!-- 关联现有用户 -->
        <el-form-item v-if="dialogType === 'create' && createAccountMode === 'select'" label="关联用户" required>
          <el-select v-model="studentForm.userId" placeholder="请选择关联用户" style="width: 100%;" data-testid="super-admin-students-select-user">
            <el-option
              v-for="user in users"
              :key="user.id"
              :label="`${user.username} (${user.nickname || '无昵称'})`"
              :value="user.id"
              :data-testid="`super-admin-students-user-option-${user.id}`"
            />
          </el-select>
        </el-form-item>

        <!-- 创建新账号 -->
        <template v-if="dialogType === 'create' && createAccountMode === 'create'">
          <el-form-item label="账号" required>
            <el-input v-model="studentForm.username" placeholder="请输入登录账号" data-testid="super-admin-students-username" />
          </el-form-item>

          <el-form-item label="密码" required>
            <el-input
              v-model="studentForm.password"
              type="password"
              placeholder="请输入登录密码"
              show-password
              data-testid="super-admin-students-password"
            />
          </el-form-item>

          <el-form-item label="确认密码" required>
            <el-input
              v-model="confirmPassword"
              type="password"
              placeholder="请再次输入密码"
              show-password
              data-testid="super-admin-students-confirm-password"
            />
          </el-form-item>
        </template>

        <!-- 基本信息 -->
        <el-form-item label="姓名" required>
          <el-input v-model="studentForm.fullName" placeholder="请输入学生姓名" data-testid="super-admin-students-fullname" />
        </el-form-item>

        <el-form-item label="性别" required>
          <el-radio-group v-model="studentForm.gender">
            <el-radio label="男" data-testid="super-admin-students-gender-male">
              男
            </el-radio>
            <el-radio label="女" data-testid="super-admin-students-gender-female">
              女
            </el-radio>
          </el-radio-group>
        </el-form-item>

        <el-form-item label="年龄" required>
          <el-input-number v-model="studentForm.age" :min="16" :max="100" style="width: 100%;" data-testid="super-admin-students-age" />
        </el-form-item>

        <el-form-item label="专业" required>
          <el-input v-model="studentForm.major" placeholder="请输入专业" data-testid="super-admin-students-major" />
        </el-form-item>

        <el-form-item label="班级" required>
          <el-input v-model="studentForm.className" placeholder="请输入班级" data-testid="super-admin-students-classname" />
        </el-form-item>

        <el-form-item label="手机号" required>
          <el-input v-model="studentForm.phoneNumber" placeholder="请输入手机号" data-testid="super-admin-students-phone" />
        </el-form-item>

        <el-form-item label="实名认证">
          <el-switch
            v-model="studentForm.isVerified"
            active-text="已认证"
            inactive-text="未认证"
            data-testid="super-admin-students-verified"
          />
        </el-form-item>
      </el-form>

      <template #footer>
        <div class="dialog-footer">
          <el-button @click="dialogVisible = false" data-testid="super-admin-students-dialog-cancel">
            取消
          </el-button>
          <el-button type="primary" @click="submitForm" data-testid="super-admin-students-dialog-submit">
            确认
          </el-button>
        </div>
      </template>
    </el-dialog>
  </div>
</template>

<style lang="scss" scoped>
.student-management {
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
