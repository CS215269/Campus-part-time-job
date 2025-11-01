<script setup lang="ts">
import type { ApplicationListItemData } from "../api/type"
import { ElMessage, ElMessageBox } from "element-plus"
import { reactive, ref } from "vue"
import { formatDateTime } from "@/common/utils/datetime"
import { updateApplicationStatusApi } from "../api"
import { ApplicationStatus, STATUS_OPTIONS } from "../api/type"

interface Props {
  application: ApplicationListItemData
}

const props = defineProps<Props>()
const emit = defineEmits(["statusUpdated", "close"])

// 对话框状态
const interviewDialogVisible = ref(false)
const rejectDialogVisible = ref(false)

// 表单引用
const interviewFormRef = ref()
const rejectFormRef = ref()

// 面试表单
const interviewForm = reactive({
  interviewTime: "",
  feedback: ""
})

const interviewRules = {
  interviewTime: [
    { required: true, message: "请选择面试时间", trigger: "change" }
  ],
  feedback: [
    { required: true, message: "请输入反馈信息", trigger: "blur" }
  ]
}

// 拒绝表单
const rejectForm = reactive({
  feedback: ""
})

const rejectRules = {
  feedback: [
    { required: true, message: "请输入拒绝原因", trigger: "blur" }
  ]
}

// 模拟学生信息（实际应该从API获取）
const studentInfo = reactive({
  name: "张三",
  studentId: "2021001001",
  major: "计算机科学与技术",
  grade: "大三",
  phone: "13800138000",
  email: "zhangsan@example.com"
})

// 状态更新
async function updateStatus(status: string, data?: any) {
  try {
    await updateApplicationStatusApi(props.application.id, {
      status: status as any,
      ...data
    })
    ElMessage.success("操作成功")
    emit("statusUpdated")
    emit("close")
  } catch (error) {
    console.error("状态更新失败:", error)
    ElMessage.error("操作失败")
  }
}

// 事件处理
function handleAction(status: string) {
  const statusMap: Record<string, string> = {
    VIEWED: "已查看",
    HIRED: "录用",
    REJECTED: "拒绝"
  }

  ElMessageBox.confirm(
    `确认要将该申请状态更新为"${statusMap[status]}"吗？`,
    "确认操作",
    {
      confirmButtonText: "确认",
      cancelButtonText: "取消",
      type: "warning"
    }
  ).then(() => {
    updateStatus(status)
  })
}

function handleInterview() {
  interviewForm.interviewTime = ""
  interviewForm.feedback = ""
  interviewDialogVisible.value = true
}

/**
 * 拒绝申请
 */
function handleReject() {
  rejectForm.feedback = ""
  rejectDialogVisible.value = true
}

/**
 * 提交面试邀请
 */
async function submitInterview() {
  if (!interviewFormRef.value) return

  try {
    await interviewFormRef.value.validate()
    await updateStatus(ApplicationStatus.INTERVIEW_INVITED, {
      interviewTime: interviewForm.interviewTime,
      feedback: interviewForm.feedback
    })
    interviewDialogVisible.value = false
  } catch (error) {
    console.error("提交面试邀请失败:", error)
  }
}

async function submitReject() {
  if (!rejectFormRef.value) return

  try {
    await rejectFormRef.value.validate()
    await updateStatus(ApplicationStatus.REJECTED, {
      feedback: rejectForm.feedback
    })
    rejectDialogVisible.value = false
  } catch (error) {
    console.error("提交拒绝申请失败:", error)
  }
}

// 工具函数
function getStatusColor(status: string) {
  const option = STATUS_OPTIONS.find(opt => opt.value === status)
  return option?.color_type || "info"
}

function getStatusLabel(status: string) {
  const option = STATUS_OPTIONS.find(opt => opt.value === status)
  return option?.label || status
}
</script>

<template>
  <div class="application-detail">
    <el-descriptions title="基本信息" :column="2" border>
      <el-descriptions-item label="岗位名称">
        {{ application.jobTitle }}
      </el-descriptions-item>
      <el-descriptions-item label="申请状态">
        <el-tag :type="getStatusColor(application.status)" effect="light">
          {{ getStatusLabel(application.status) }}
        </el-tag>
      </el-descriptions-item>
      <el-descriptions-item label="申请时间">
        {{ formatDateTime(application.applicationTime) }}
      </el-descriptions-item>
      <el-descriptions-item label="查看时间">
        {{ application.viewedTime ? formatDateTime(application.viewedTime) : '未查看' }}
      </el-descriptions-item>
      <el-descriptions-item label="面试时间">
        {{ application.interviewTime ? formatDateTime(application.interviewTime) : '未安排' }}
      </el-descriptions-item>
      <el-descriptions-item label="录用时间">
        {{ application.hiredTime ? formatDateTime(application.hiredTime) : '未录用' }}
      </el-descriptions-item>
    </el-descriptions>

    <el-divider />

    <!-- 申请备注 -->
    <div class="section">
      <h3>申请备注</h3>
      <el-input
        :value="application.applicationNote"
        type="textarea"
        :rows="3"
        readonly
        placeholder="暂无申请备注"
      />
    </div>

    <!-- 学生信息（模拟数据） -->
    <div class="section">
      <h3>学生信息</h3>
      <el-descriptions :column="2" border>
        <el-descriptions-item label="姓名">
          {{ studentInfo.name }}
        </el-descriptions-item>
        <el-descriptions-item label="学号">
          {{ studentInfo.studentId }}
        </el-descriptions-item>
        <el-descriptions-item label="专业">
          {{ studentInfo.major }}
        </el-descriptions-item>
        <el-descriptions-item label="年级">
          {{ studentInfo.grade }}
        </el-descriptions-item>
        <el-descriptions-item label="联系电话">
          {{ studentInfo.phone }}
        </el-descriptions-item>
        <el-descriptions-item label="邮箱">
          {{ studentInfo.email }}
        </el-descriptions-item>
      </el-descriptions>
    </div>

    <!-- 用人单位反馈 -->
    <div class="section">
      <h3>用人单位反馈</h3>
      <el-input
        :value="application.employerFeedback"
        type="textarea"
        :rows="3"
        readonly
        placeholder="暂无反馈"
      />
    </div>

    <!-- 操作按钮 -->
    <div class="actions">
      <template v-if="application.status === 'APPLIED'">
        <el-button type="success" @click="handleAction('VIEWED')" data-testid="application-detail-mark-viewed">
          标记已查看
        </el-button>
        <el-button type="danger" @click="handleReject" data-testid="application-detail-reject">
          拒绝申请
        </el-button>
      </template>

      <template v-if="application.status === 'VIEWED'">
        <el-button type="warning" @click="handleInterview" data-testid="application-detail-interview">
          邀请面试
        </el-button>
        <el-button type="success" @click="handleAction('HIRED')" data-testid="application-detail-hire">
          直接录用
        </el-button>
        <el-button type="danger" @click="handleReject" data-testid="application-detail-reject">
          拒绝申请
        </el-button>
      </template>

      <template v-if="application.status === 'INTERVIEW_INVITED'">
        <el-button type="success" @click="handleAction('HIRED')" data-testid="application-detail-hire">
          录用
        </el-button>
        <el-button type="danger" @click="handleReject" data-testid="application-detail-reject">
          拒绝
        </el-button>
      </template>
    </div>

    <!-- 面试邀请对话框 -->
    <el-dialog
      v-model="interviewDialogVisible"
      title="邀请面试"
      width="500px"
    >
      <el-form
        ref="interviewFormRef"
        :model="interviewForm"
        :rules="interviewRules"
        label-width="100px"
      >
        <el-form-item label="面试时间" prop="interviewTime">
          <el-date-picker
            v-model="interviewForm.interviewTime"
            type="datetime"
            placeholder="请选择面试时间"
            format="YYYY-MM-DD HH:mm"
            value-format="YYYY-MM-DDTHH:mm:ss"
            style="width: 100%"
            data-testid="application-detail-interview-time"
          />
        </el-form-item>
        <el-form-item label="反馈信息" prop="feedback">
          <el-input
            v-model="interviewForm.feedback"
            type="textarea"
            :rows="3"
            placeholder="请输入反馈信息"
            data-testid="application-detail-interview-feedback"
          />
        </el-form-item>
      </el-form>
      <template #footer>
        <el-button @click="interviewDialogVisible = false" data-testid="application-detail-interview-cancel">
          取消
        </el-button>
        <el-button type="primary" @click="submitInterview" data-testid="application-detail-interview-submit">
          确认邀请
        </el-button>
      </template>
    </el-dialog>

    <!-- 拒绝申请对话框 -->
    <el-dialog
      v-model="rejectDialogVisible"
      title="拒绝申请"
      width="500px"
    >
      <el-form
        ref="rejectFormRef"
        :model="rejectForm"
        :rules="rejectRules"
        label-width="100px"
      >
        <el-form-item label="拒绝原因" prop="feedback">
          <el-input
            v-model="rejectForm.feedback"
            type="textarea"
            :rows="3"
            placeholder="请输入拒绝原因"
            data-testid="application-detail-reject-feedback"
          />
        </el-form-item>
      </el-form>
      <template #footer>
        <el-button @click="rejectDialogVisible = false" data-testid="application-detail-reject-cancel">
          取消
        </el-button>
        <el-button type="danger" @click="submitReject" data-testid="application-detail-reject-submit">
          确认拒绝
        </el-button>
      </template>
    </el-dialog>
  </div>
</template>

<style scoped>
.application-detail {
  padding: 20px;
}

.section {
  margin-bottom: 20px;
}

.section h3 {
  margin-bottom: 10px;
  color: #303133;
}

.actions {
  margin-top: 30px;
  text-align: center;
}

.actions .el-button {
  margin: 0 10px;
}
</style>
