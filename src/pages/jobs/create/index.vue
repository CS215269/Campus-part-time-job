<script setup lang="ts">
import type { FormInstance, FormRules } from "element-plus"
import type { JobCreateRequest } from "../types"
import { ElMessage } from "element-plus"
import { onMounted, reactive, ref } from "vue"
import { useRoute, useRouter } from "vue-router"
import { createJobApi, getJobDetailApi, updateJobApi } from "../api"
import { jobCategories } from "../utils"

const router = useRouter()
const route = useRoute()

const formRef = ref<FormInstance>()
const loading = ref(false)
const isEdit = ref(false)

const form = reactive<JobCreateRequest>({
  jobTitle: "",
  isSchoolInternal: true,
  isFullTime: false,
  category: "",
  location: "",
  workTime: "",
  requiredNumber: 1,
  salaryStandard: "",
  salaryAmount: 0,
  jobDescription: "",
  applicationDeadline: "",
  startDate: "",
  endDate: "",
  publishImmediately: true
})

const rules: FormRules = {
  jobTitle: [
    { required: true, message: "请输入岗位标题", trigger: "blur" },
    { min: 2, max: 100, message: "岗位标题长度在2-100个字符之间", trigger: "blur" }
  ],
  category: [
    { required: true, message: "请选择岗位分类", trigger: "change" }
  ],
  location: [
    { required: true, message: "请输入工作地点", trigger: "blur" }
  ],
  workTime: [
    { required: true, message: "请描述工作时间安排", trigger: "blur" }
  ],
  requiredNumber: [
    { required: true, message: "请输入需求人数", trigger: "blur" }
  ],
  salaryStandard: [
    { required: true, message: "请输入薪资标准", trigger: "blur" }
  ],
  jobDescription: [
    { required: true, message: "请输入岗位描述", trigger: "blur" },
    { min: 10, max: 1000, message: "岗位描述长度在10-1000个字符之间", trigger: "blur" }
  ],
  applicationDeadline: [
    { required: true, message: "请选择申请截止时间", trigger: "change" }
  ],
  startDate: [
    { required: true, message: "请选择工作开始日期", trigger: "change" }
  ]
}

async function fetchJobDetail(id: string) {
  loading.value = true
  try {
    const response = await getJobDetailApi(Number(id))
    if (response.code === 0) {
      const jobData = response.data
      Object.assign(form, {
        jobTitle: jobData.jobTitle,
        isSchoolInternal: jobData.isSchoolInternal,
        isFullTime: jobData.isFullTime,
        category: jobData.category,
        location: jobData.location,
        workTime: jobData.workTime,
        requiredNumber: jobData.requiredNumber,
        salaryStandard: jobData.salaryStandard,
        salaryAmount: jobData.salaryAmount,
        jobDescription: jobData.jobDescription,
        applicationDeadline: jobData.applicationDeadline,
        startDate: jobData.startDate,
        endDate: jobData.endDate,
        publishImmediately: jobData.status === "PUBLISHED"
      })
    } else {
      ElMessage.error(response.message || "获取岗位详情失败")
      router.push("/jobs/list")
    }
  } catch (error) {
    console.error("获取岗位详情失败:", error)
    ElMessage.error("获取岗位详情失败")
    router.push("/jobs/list")
  } finally {
    loading.value = false
  }
}

async function handleSubmit() {
  if (!formRef.value) return

  await formRef.value.validate(async (valid, fields) => {
    if (valid) {
      loading.value = true
      try {
        let response
        if (isEdit.value) {
          response = await updateJobApi(Number(route.params.id), form)
          if (response.code === 0) {
            ElMessage.success("岗位更新成功")
            router.push("/jobs/list")
          } else {
            ElMessage.error(response.message || "更新失败")
          }
        } else {
          response = await createJobApi(form)
          if (response.code === 0) {
            ElMessage.success("岗位创建成功")
            router.push("/jobs/list")
          } else {
            ElMessage.error(response.message || "创建失败")
          }
        }
      } catch (error) {
        console.error("操作失败:", error)
        ElMessage.error("操作失败")
      } finally {
        loading.value = false
      }
    } else {
      console.log("表单验证失败:", fields)
    }
  })
}

// 处理岗位性质变化的函数
function handleNatureChange(value: boolean) {
  // 如果选择校内兼职，强制设置为兼职
  if (value) {
    form.isFullTime = false
  }
}

function handleCancel() {
  router.push("/jobs/list")
}

onMounted(() => {
  const id = route.params.id as string
  if (id && id !== "create") {
    isEdit.value = true
    fetchJobDetail(id)
  }
})
</script>

<template>
  <div class="app-container">
    <el-card>
      <template #header>
        <div class="card-header">
          <span>{{ isEdit ? '编辑岗位' : '发布新岗位' }}</span>
        </div>
      </template>

      <el-form
        ref="formRef"
        :model="form"
        :rules="rules"
        label-width="120px"
        style="max-width: 800px; margin: 0 auto;"
      >
        <el-form-item label="岗位标题" prop="jobTitle">
          <el-input
            v-model="form.jobTitle"
            placeholder="请输入岗位标题"
            maxlength="100"
            show-word-limit
            data-testid="job-title"
          />
        </el-form-item>

        <el-form-item label="岗位分类" prop="category">
          <el-select v-model="form.category" placeholder="请选择岗位分类" style="width: 160px;" data-testid="job-category">
            <el-option
              v-for="category in jobCategories"
              :key="category"
              :label="category"
              :value="category"
            />
          </el-select>
        </el-form-item>

        <el-form-item label="工作地点" prop="location">
          <el-input
            v-model="form.location"
            placeholder="请输入工作地点"
            maxlength="100"
            show-word-limit
            data-testid="job-location"
          />
        </el-form-item>

        <el-form-item label="工作时间" prop="workTime">
          <el-input
            v-model="form.workTime"
            type="textarea"
            :rows="2"
            placeholder="请描述工作时间安排"
            maxlength="200"
            show-word-limit
            data-testid="job-worktime"
          />
        </el-form-item>

        <el-form-item label="需求人数" prop="requiredNumber">
          <el-input-number
            v-model="form.requiredNumber"
            :min="1"
            :max="100"
            placeholder="请输入需求人数"
            style="width: 200px;"
            data-testid="job-required-number"
          />
        </el-form-item>

        <el-form-item label="薪资标准" prop="salaryStandard">
          <el-input
            v-model="form.salaryStandard"
            placeholder="如：100-200元/天 或 3000-5000元/月"
            maxlength="50"
            show-word-limit
            data-testid="job-salary-standard"
          />
        </el-form-item>

        <el-form-item label="薪资金额" prop="salaryAmount">
          <el-input-number
            v-model="form.salaryAmount"
            :min="0"
            :precision="2"
            placeholder="请输入薪资金额（元）"
            style="width: 200px;"
            data-testid="job-salary-amount"
          />
        </el-form-item>

        <el-form-item label="岗位性质">
          <el-radio-group v-model="form.isSchoolInternal" @change="handleNatureChange(form.isSchoolInternal)" data-testid="job-school-internal">
            <el-radio :label="true" data-testid="job-school-internal-true">
              校内兼职
            </el-radio>
            <el-radio :label="false" data-testid="job-school-internal-false">
              校外兼职
            </el-radio>
          </el-radio-group>
        </el-form-item>

        <el-form-item
          label="工作类型"
          v-if="!form.isSchoolInternal"
        >
          <el-radio-group v-model="form.isFullTime" data-testid="job-fulltime">
            <el-radio :label="true" data-testid="job-fulltime-true">
              全职
            </el-radio>
            <el-radio :label="false" data-testid="job-fulltime-false">
              兼职
            </el-radio>
          </el-radio-group>
        </el-form-item>

        <el-form-item label="申请截止时间" prop="applicationDeadline">
          <el-date-picker
            v-model="form.applicationDeadline"
            type="datetime"
            placeholder="请选择申请截止时间"
            format="YYYY-MM-DD HH:mm:ss"
            value-format="YYYY-MM-DDTHH:mm:ss"
            style="width: 100%;"
            data-testid="job-application-deadline"
          />
        </el-form-item>

        <el-form-item label="工作开始日期" prop="startDate">
          <el-date-picker
            v-model="form.startDate"
            type="date"
            placeholder="请选择工作开始日期"
            format="YYYY-MM-DD"
            value-format="YYYY-MM-DD"
            style="width: 100%;"
            data-testid="job-start-date"
          />
        </el-form-item>

        <el-form-item label="工作结束日期" prop="endDate">
          <el-date-picker
            v-model="form.endDate"
            type="date"
            placeholder="请选择工作结束日期"
            format="YYYY-MM-DD"
            value-format="YYYY-MM-DD"
            style="width: 100%;"
            data-testid="job-end-date"
          />
        </el-form-item>

        <el-form-item label="岗位描述" prop="jobDescription">
          <el-input
            v-model="form.jobDescription"
            type="textarea"
            :rows="6"
            placeholder="请详细描述岗位要求、工作内容、任职资格等"
            maxlength="1000"
            show-word-limit
            data-testid="job-description"
          />
        </el-form-item>

        <el-form-item label="发布方式">
          <el-radio-group v-model="form.publishImmediately" data-testid="job-publish-immediately">
            <el-radio :label="true" data-testid="job-publish-immediately-true">
              立即发布
            </el-radio>
            <el-radio :label="false" data-testid="job-publish-immediately-false">
              保存为草稿
            </el-radio>
          </el-radio-group>
        </el-form-item>

        <el-form-item>
          <el-button type="primary" @click="handleSubmit" :loading="loading" data-testid="job-submit-btn">
            {{ form.publishImmediately ? '立即发布' : '保存草稿' }}
          </el-button>
          <el-button @click="handleCancel" data-testid="job-cancel-btn">
            取消
          </el-button>
        </el-form-item>
      </el-form>
    </el-card>
  </div>
</template>

<style scoped>
.app-container {
  padding: 20px;
}

.card-header {
  font-size: 18px;
  font-weight: bold;
}
</style>
