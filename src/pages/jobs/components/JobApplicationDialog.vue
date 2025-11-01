<script setup lang="ts">
import type { JobApplicationRequest } from "../types"
import { ElMessage } from "element-plus"
import { reactive, ref } from "vue"
import { applyForJobApi } from "../api"

interface Props {
  jobId: number
  jobTitle: string
}

const props = defineProps<Props>()

const emit = defineEmits<{
  success: []
  cancel: []
}>()

const dialogVisible = ref(false)
const loading = ref(false)
const formRef = ref()

const formData = reactive<JobApplicationRequest>({
  jobId: props.jobId,
  applicationNote: ""
})

const rules = {
  applicationNote: [
    { required: false, message: "请输入申请备注", trigger: "blur" },
    { max: 500, message: "申请备注不能超过500字", trigger: "blur" }
  ]
}

function openDialog() {
  dialogVisible.value = true
  formData.applicationNote = ""
}

function closeDialog() {
  dialogVisible.value = false
  emit("cancel")
}

async function handleSubmit() {
  if (!formRef.value) return

  try {
    await formRef.value.validate()
    loading.value = true

    const response = await applyForJobApi(formData)
    if (response.code === 0) {
      ElMessage.success("申请成功！")
      dialogVisible.value = false
      emit("success")
    } else {
      ElMessage.error(response.message || "申请失败")
    }
  } catch (error: any) {
    if (error.message) {
      ElMessage.error(error.message)
    } else {
      console.error("申请失败:", error)
      ElMessage.error("申请失败，请重试")
    }
  } finally {
    loading.value = false
  }
}

function handleCancel() {
  closeDialog()
}

defineExpose({
  openDialog
})
</script>

<template>
  <div>
    <el-button type="primary" size="large" @click="openDialog" data-testid="job-apply-btn">
      申请岗位
    </el-button>

    <el-dialog
      v-model="dialogVisible"
      title="申请岗位"
      width="500px"
      :close-on-click-modal="false"
      :close-on-press-escape="false"
    >
      <el-form
        ref="formRef"
        :model="formData"
        :rules="rules"
        label-width="100px"
        label-position="left"
      >
        <el-form-item label="岗位名称">
          <span class="job-title">{{ jobTitle }}</span>
        </el-form-item>

        <el-form-item label="申请备注" prop="applicationNote">
          <el-input
            v-model="formData.applicationNote"
            type="textarea"
            :rows="4"
            placeholder="请简单介绍您的优势或对该岗位的兴趣（选填）"
            maxlength="500"
            show-word-limit
            data-testid="job-application-note"
          />
        </el-form-item>
      </el-form>

      <template #footer>
        <span class="dialog-footer">
          <el-button @click="handleCancel" data-testid="job-application-cancel">取消</el-button>
          <el-button
            type="primary"
            :loading="loading"
            @click="handleSubmit"
            data-testid="job-application-submit"
          >
            确认申请
          </el-button>
        </span>
      </template>
    </el-dialog>
  </div>
</template>

<style scoped>
.job-title {
  font-weight: 500;
  color: #303133;
  font-size: 16px;
}

.dialog-footer {
  display: flex;
  justify-content: flex-end;
  gap: 10px;
}
</style>
