<script setup lang="ts">
import type { FormInstance, FormRules } from "element-plus"
import type { ResumeDataResponse, ResumeFormData } from "./apis/type"
import {
  Delete,
  Document,
  Edit,
  Plus,
  Setting,
  User,
  View
} from "@element-plus/icons-vue"
import { ElMessage, ElMessageBox } from "element-plus"
import { computed, onMounted, reactive, ref } from "vue"
import {
  createResumeApi,
  deleteResumeApi,
  getDefaultResumeApi,
  getResumeDetailApi,
  getResumeListApi,
  publishResumeApi,
  setDefaultResumeApi,
  unpublishResumeApi,
  updateResumeApi
} from "./apis"

const loading = ref(false)
const resumeList = ref<ResumeDataResponse[]>([])
const defaultResumeId = ref<number | null>(null)
const showCreateDialog = ref(false)
const showEditDialog = ref(false)
const showViewDialog = ref(false)
const editingResume = ref<ResumeDataResponse | null>(null)
const viewingResume = ref<ResumeDataResponse | null>(null)

const createFormRef = ref<FormInstance>()
const editFormRef = ref<FormInstance>()
const creating = ref(false)
const updating = ref(false)

const createFormData = reactive<ResumeFormData>({
  title: "",
  jobIntention: "",
  selfIntroduction: "",
  educationBackgrounds: [],
  workExperiences: [],
  skills: [],
  projectExperiences: [],
  certificates: [],
  status: "draft"
})

const editFormData = reactive<ResumeFormData>({
  title: "",
  jobIntention: "",
  selfIntroduction: "",
  educationBackgrounds: [],
  workExperiences: [],
  skills: [],
  projectExperiences: [],
  certificates: [],
  status: "draft"
})

const rules: FormRules = {
  title: [
    { required: true, message: "请输入简历标题", trigger: "blur" },
    { min: 1, max: 100, message: "标题长度在 1 到 100 个字符", trigger: "blur" }
  ],
  jobIntention: [
    { required: true, message: "请输入求职意向", trigger: "blur" },
    { max: 200, message: "求职意向不能超过 200 个字符", trigger: "blur" }
  ],
  selfIntroduction: [
    { required: true, message: "请输入自我介绍", trigger: "blur" },
    { max: 2000, message: "自我介绍不能超过 2000 个字符", trigger: "blur" }
  ],
  status: [
    { required: true, message: "请选择状态", trigger: "change" }
  ]
}

const emptyEducation = {
  schoolName: "",
  major: "",
  degree: "",
  startDate: "",
  endDate: "",
  isCurrent: false,
  description: ""
}

const emptyWork = {
  companyName: "",
  position: "",
  jobDescription: "",
  startDate: "",
  endDate: "",
  isCurrent: false
}

const emptySkill = {
  skillName: "",
  proficiency: 3,
  description: ""
}

const emptyProject = {
  projectName: "",
  role: "",
  description: "",
  startDate: "",
  endDate: "",
  isCurrent: false
}

const emptyCertificate = {
  certificateName: "",
  obtainDate: "",
  issuingAuthority: "",
  description: ""
}

const hasResume = computed(() => resumeList.value.length > 0)

async function loadResumeList() {
  try {
    loading.value = true
    const response = await getResumeListApi()
    if (response.code === 0) {
      resumeList.value = response.data || []
      if (resumeList.value.length === 0) {
        ElMessage.info("您还没有创建任何简历，快去创建第一份简历吧！")
        defaultResumeId.value = null
        return
      }
      // 获取默认简历
      const defaultResponse = await getDefaultResumeApi()
      if (defaultResponse.code === 0 && defaultResponse.data) {
        defaultResumeId.value = defaultResponse.data.resumeId
      }
    } else {
      ElMessage.error(response.message || "获取简历列表失败")
    }
  } catch (error) {
    ElMessage.error("获取简历列表失败")
    console.error(error)
  } finally {
    loading.value = false
  }
}

function handleCreate() {
  resetCreateForm()
  showCreateDialog.value = true
}

async function handleEdit(resume: ResumeDataResponse) {
  try {
    loading.value = true
    const response = await getResumeDetailApi(resume.resumeId)
    if (response.code === 0 && response.data) {
      editingResume.value = response.data
      const detail = response.data

      Object.assign(editFormData, {
        title: detail.title,
        jobIntention: detail.jobIntention || "",
        selfIntroduction: detail.selfIntroduction || "",
        educationBackgrounds: detail.educationBackgrounds || [],
        workExperiences: detail.workExperiences || [],
        skills: detail.skills || [],
        projectExperiences: detail.projectExperiences || [],
        certificates: detail.certificates || [],
        status: detail.status === 1 ? "published" : "draft"
      })
      showEditDialog.value = true
    } else {
      ElMessage.error(response.message || "获取简历详情失败")
    }
  } catch (error) {
    ElMessage.error("获取简历详情失败")
    console.error(error)
  } finally {
    loading.value = false
  }
}

async function handleView(resume: ResumeDataResponse) {
  try {
    loading.value = true
    const response = await getResumeDetailApi(resume.resumeId)
    if (response.code === 0 && response.data) {
      viewingResume.value = response.data
      showViewDialog.value = true
    } else {
      ElMessage.error(response.message || "获取简历详情失败")
    }
  } catch (error) {
    ElMessage.error("获取简历详情失败")
    console.error(error)
  } finally {
    loading.value = false
  }
}

async function handleDelete(resume: ResumeDataResponse) {
  try {
    await ElMessageBox.confirm(
      `确定要删除简历"${resume.title}"吗？此操作不可恢复。`,
      "删除确认",
      {
        confirmButtonText: "确定",
        cancelButtonText: "取消",
        type: "warning"
      }
    )

    const response = await deleteResumeApi(resume.resumeId)
    if (response.code === 0) {
      ElMessage.success("删除成功")
      await loadResumeList()
    } else {
      ElMessage.error(response.message || "删除失败")
    }
  } catch (error) {
    if (error !== "cancel") {
      console.error(error)
    }
  }
}

async function handlePublish(resume: ResumeDataResponse) {
  try {
    const response = await publishResumeApi(resume.resumeId)
    if (response.code === 0) {
      ElMessage.success("发布成功")
      await loadResumeList()
    } else {
      ElMessage.error(response.message || "发布失败")
    }
  } catch (error) {
    ElMessage.error("发布失败")
    console.error(error)
  }
}

async function handleUnpublish(resume: ResumeDataResponse) {
  try {
    const response = await unpublishResumeApi(resume.resumeId)
    if (response.code === 0) {
      ElMessage.success("取消发布成功")
      await loadResumeList()
    } else {
      ElMessage.error(response.message || "取消发布失败")
    }
  } catch (error) {
    ElMessage.error("取消发布失败")
    console.error(error)
  }
}

async function handleSetDefault(resume: ResumeDataResponse) {
  try {
    const response = await setDefaultResumeApi(resume.resumeId)
    if (response.code === 0) {
      ElMessage.success("设置默认简历成功")
      await loadResumeList()
    } else {
      ElMessage.error(response.message || "设置失败")
    }
  } catch (error) {
    ElMessage.error("设置失败")
    console.error(error)
  }
}

async function handleCreateSubmit() {
  if (!createFormRef.value) return

  try {
    await createFormRef.value.validate()
    creating.value = true

    const response = await createResumeApi(createFormData)
    if (response.code === 0) {
      ElMessage.success("创建成功")
      showCreateDialog.value = false
      await loadResumeList()
    } else {
      ElMessage.error(response.message || "创建失败")
    }
  } catch (error) {
    ElMessage.error("创建失败")
    console.error(error)
  } finally {
    creating.value = false
  }
}

async function handleEditSubmit() {
  if (!editFormRef.value || !editingResume.value) return

  try {
    await editFormRef.value.validate()
    updating.value = true

    const updateData = {
      ...editFormData,
      status: editFormData.status === "published" ? 1 : 0
    }

    const response = await updateResumeApi(editingResume.value.resumeId, updateData)
    if (response.code === 0) {
      ElMessage.success("更新成功")
      showEditDialog.value = false
      await loadResumeList()
    } else {
      ElMessage.error(response.message || "更新失败")
    }
  } catch (error) {
    ElMessage.error("更新失败")
    console.error(error)
  } finally {
    updating.value = false
  }
}

function resetCreateForm() {
  Object.assign(createFormData, {
    title: "",
    jobIntention: "",
    selfIntroduction: "",
    educationBackgrounds: [],
    workExperiences: [],
    skills: [],
    projectExperiences: [],
    certificates: [],
    status: "draft"
  })
  createFormRef.value?.clearValidate()
}

function addEducation(type: "create" | "edit") {
  const formData = type === "create" ? createFormData : editFormData
  formData.educationBackgrounds = [...(formData.educationBackgrounds || []), { ...emptyEducation }]
}

function removeEducation(type: "create" | "edit", index: number) {
  const formData = type === "create" ? createFormData : editFormData
  formData.educationBackgrounds?.splice(index, 1)
}

function addWork(type: "create" | "edit") {
  const formData = type === "create" ? createFormData : editFormData
  formData.workExperiences = [...(formData.workExperiences || []), { ...emptyWork }]
}

function removeWork(type: "create" | "edit", index: number) {
  const formData = type === "create" ? createFormData : editFormData
  formData.workExperiences?.splice(index, 1)
}

function addSkill(type: "create" | "edit") {
  const formData = type === "create" ? createFormData : editFormData
  formData.skills = [...(formData.skills || []), { ...emptySkill }]
}

function removeSkill(type: "create" | "edit", index: number) {
  const formData = type === "create" ? createFormData : editFormData
  formData.skills?.splice(index, 1)
}

function addProject(type: "create" | "edit") {
  const formData = type === "create" ? createFormData : editFormData
  formData.projectExperiences = [...(formData.projectExperiences || []), { ...emptyProject }]
}

function removeProject(type: "create" | "edit", index: number) {
  const formData = type === "create" ? createFormData : editFormData
  formData.projectExperiences?.splice(index, 1)
}

function addCertificate(type: "create" | "edit") {
  const formData = type === "create" ? createFormData : editFormData
  formData.certificates = [...(formData.certificates || []), { ...emptyCertificate }]
}

function removeCertificate(type: "create" | "edit", index: number) {
  const formData = type === "create" ? createFormData : editFormData
  formData.certificates?.splice(index, 1)
}

onMounted(() => {
  loadResumeList()
})
</script>

<template>
  <div class="app-container resume-container">
    <el-card class="resume-card">
      <template #header>
        <div class="card-header">
          <div class="header-left">
            <el-avatar :size="32" class="user-avatar">
              <el-icon><Document /></el-icon>
            </el-avatar>
            <span class="header-title">我的简历</span>
          </div>
          <div class="header-right">
            <el-button type="primary" @click="handleCreate" :icon="Plus" data-testid="resume-create-btn">
              创建简历
            </el-button>
          </div>
        </div>
      </template>

      <div v-if="!hasResume && !loading" class="empty-state">
        <el-empty description="暂无简历">
          <el-button type="primary" @click="handleCreate" :icon="Plus" data-testid="resume-empty-create-btn">
            创建第一份简历
          </el-button>
        </el-empty>
      </div>

      <div v-else-if="loading" class="loading-state">
        <el-skeleton :rows="3" animated />
      </div>

      <div v-else class="resume-list">
        <el-row :gutter="20">
          <el-col v-for="resume in resumeList" :key="resume.resumeId" :span="8">
            <el-card class="resume-item-card" shadow="hover">
              <template #header>
                <div class="resume-item-header">
                  <div class="resume-title">
                    <el-tag v-if="resume.isDefault" type="success" size="small" class="default-tag">
                      默认
                    </el-tag>
                    <span>{{ resume.title }}</span>
                  </div>
                  <div class="resume-status">
                    <el-tag :type="resume.status === 1 ? 'success' : 'info'" size="small">
                      {{ resume.status === 1 ? '已发布' : '草稿' }}
                    </el-tag>
                  </div>
                </div>
              </template>

              <div class="resume-item-content">
                <div v-if="resume.jobIntention" class="info-item">
                  <el-icon><Setting /></el-icon>
                  <span>{{ resume.jobIntention }}</span>
                </div>
                <div class="info-item">
                  <el-icon><User /></el-icon>
                  <span>更新于 {{ new Date(resume.updatedAt).toLocaleDateString() }}</span>
                </div>
              </div>

              <div class="resume-item-actions">
                <el-button-group>
                  <el-button size="small" @click="handleView(resume)" :icon="View" :data-testid="`resume-view-${resume.resumeId}`">
                    查看
                  </el-button>
                  <el-button size="small" @click="handleEdit(resume)" :icon="Edit" :data-testid="`resume-edit-${resume.resumeId}`">
                    编辑
                  </el-button>
                  <el-button size="small" @click="handleDelete(resume)" :icon="Delete" type="danger" :data-testid="`resume-delete-${resume.resumeId}`">
                    删除
                  </el-button>
                </el-button-group>

                <div class="status-actions">
                  <el-button
                    v-if="resume.status === 0"
                    size="small"
                    type="success"
                    @click="handlePublish(resume)"
                    :data-testid="`resume-publish-${resume.resumeId}`"
                  >
                    发布
                  </el-button>
                  <el-button
                    v-else
                    size="small"
                    type="warning"
                    @click="handleUnpublish(resume)"
                    :data-testid="`resume-unpublish-${resume.resumeId}`"
                  >
                    取消发布
                  </el-button>
                  <el-button
                    v-if="!resume.isDefault"
                    size="small"
                    type="primary"
                    @click="handleSetDefault(resume)"
                    :data-testid="`resume-set-default-${resume.resumeId}`"
                  >
                    设为默认
                  </el-button>
                </div>
              </div>
            </el-card>
          </el-col>
        </el-row>
      </div>
    </el-card>

    <!-- 创建简历对话框 -->
    <el-dialog
      v-model="showCreateDialog"
      title="创建简历"
      width="80%"
      :close-on-click-modal="false"
      @closed="resetCreateForm"
    >
      <el-scrollbar max-height="60vh">
        <el-form
          ref="createFormRef"
          :model="createFormData"
          :rules="rules"
          label-width="100px"
        >
          <el-form-item label="简历标题" prop="title">
            <el-input v-model="createFormData.title" placeholder="请输入简历标题" />
          </el-form-item>

          <el-form-item label="求职意向" prop="jobIntention">
            <el-input v-model="createFormData.jobIntention" placeholder="请输入求职意向" />
          </el-form-item>

          <el-form-item label="自我介绍" prop="selfIntroduction">
            <el-input
              v-model="createFormData.selfIntroduction"
              type="textarea"
              :rows="4"
              placeholder="请输入自我介绍"
            />
          </el-form-item>

          <el-form-item label="状态" prop="status">
            <el-radio-group v-model="createFormData.status">
              <el-radio label="draft">
                草稿
              </el-radio>
              <el-radio label="published">
                发布
              </el-radio>
            </el-radio-group>
          </el-form-item>

          <el-divider content-position="left">
            教育背景
          </el-divider>
          <div v-for="(edu, index) in createFormData.educationBackgrounds" :key="index" class="dynamic-item">
            <el-row :gutter="20">
              <el-col :span="6">
                <el-form-item label="学校" :prop="`educationBackgrounds.${index}.schoolName`" :rules="[{ required: true, message: '请输入学校名称', trigger: 'blur' }]">
                  <el-input v-model="edu.schoolName" placeholder="学校名称" />
                </el-form-item>
              </el-col>
              <el-col :span="6">
                <el-form-item label="专业" :prop="`educationBackgrounds.${index}.major`" :rules="[{ required: true, message: '请输入专业名称', trigger: 'blur' }]">
                  <el-input v-model="edu.major" placeholder="专业名称" />
                </el-form-item>
              </el-col>
              <el-col :span="4">
                <el-form-item label="学历" :prop="`educationBackgrounds.${index}.degree`" :rules="[{ required: true, message: '请输入学历', trigger: 'blur' }]">
                  <el-input v-model="edu.degree" placeholder="学历" />
                </el-form-item>
              </el-col>
              <el-col :span="6">
                <el-form-item label="开始时间" :rules="[{ required: true, message: '请选择开始时间', trigger: 'change' }]">
                  <el-date-picker
                    v-model="edu.startDate"
                    type="date"
                    placeholder="开始时间"
                    format="YYYY-MM-DD"
                    value-format="YYYY-MM-DD"
                  />
                </el-form-item>
              </el-col>
              <el-col :span="2">
                <el-button type="danger" size="small" @click="removeEducation('create', index)">
                  删除
                </el-button>
              </el-col>
            </el-row>
            <el-row :gutter="20">
              <el-col :span="6">
                <el-form-item label="结束时间" :rules="[{ required: !edu.isCurrent, message: '请选择结束时间', trigger: 'change' }]">
                  <el-date-picker
                    v-model="edu.endDate"
                    type="date"
                    placeholder="结束时间"
                    format="YYYY-MM-DD"
                    value-format="YYYY-MM-DD"
                    :disabled="edu.isCurrent"
                  />
                </el-form-item>
              </el-col>
              <el-col :span="6">
                <el-form-item label="在读状态">
                  <el-checkbox v-model="edu.isCurrent" @change="edu.endDate = ''">
                    在读
                  </el-checkbox>
                </el-form-item>
              </el-col>
              <el-col :span="12">
                <el-form-item label="描述" :prop="`educationBackgrounds.${index}.description`" :rules="[{ required: true, message: '啊', trigger: 'blur' }, { max: 500, message: '描述不能超过 500 个字符', trigger: 'blur' }]">
                  <el-input
                    v-model="edu.description"
                    type="textarea"
                    :rows="2"
                    placeholder="学习经历描述"
                  />
                </el-form-item>
              </el-col>
            </el-row>
          </div>
          <el-button type="primary" size="small" @click="addEducation('create')" :icon="Plus">
            添加教育背景
          </el-button>

          <el-divider content-position="left">
            工作经历
          </el-divider>
          <div v-for="(work, index) in createFormData.workExperiences" :key="index" class="dynamic-item">
            <el-row :gutter="20">
              <el-col :span="8">
                <el-form-item label="公司名称" :prop="`workExperiences.${index}.companyName`" :rules="[{ required: true, message: '请输入公司名称', trigger: 'blur' }]">
                  <el-input v-model="work.companyName" placeholder="公司名称" />
                </el-form-item>
              </el-col>
              <el-col :span="8">
                <el-form-item label="职位" :prop="`workExperiences.${index}.position`" :rules="[{ required: true, message: '请输入职位名称', trigger: 'blur' }]">
                  <el-input v-model="work.position" placeholder="职位名称" />
                </el-form-item>
              </el-col>
              <el-col :span="6">
                <el-form-item label="开始时间" :rules="[{ required: true, message: '请选择开始时间', trigger: 'change' }]">
                  <el-date-picker
                    v-model="work.startDate"
                    type="date"
                    placeholder="开始时间"
                    format="YYYY-MM-DD"
                    value-format="YYYY-MM-DD"
                  />
                </el-form-item>
              </el-col>
              <el-col :span="2">
                <el-button type="danger" size="small" @click="removeWork('create', index)">
                  删除
                </el-button>
              </el-col>
            </el-row>
            <el-row :gutter="20">
              <el-col :span="6">
                <el-form-item label="结束时间" :rules="[{ required: !work.isCurrent, message: '请选择结束时间', trigger: 'change' }]">
                  <el-date-picker
                    v-model="work.endDate"
                    type="date"
                    placeholder="结束时间"
                    format="YYYY-MM-DD"
                    value-format="YYYY-MM-DD"
                    :disabled="work.isCurrent"
                  />
                </el-form-item>
              </el-col>
              <el-col :span="6">
                <el-form-item label="在职状态">
                  <el-checkbox v-model="work.isCurrent" @change="work.endDate = ''">
                    在职
                  </el-checkbox>
                </el-form-item>
              </el-col>
              <el-col :span="12">
                <el-form-item label="工作描述" :rules="[{ required: true, message: '请输入工作描述', trigger: 'blur' }]">
                  <el-input
                    v-model="work.jobDescription"
                    type="textarea"
                    :rows="2"
                    placeholder="工作内容描述"
                  />
                </el-form-item>
              </el-col>
            </el-row>
          </div>
          <el-button type="primary" size="small" @click="addWork('create')" :icon="Plus">
            添加工作经历
          </el-button>

          <el-divider content-position="left">
            专业技能
          </el-divider>
          <div v-for="(skill, index) in createFormData.skills" :key="index" class="dynamic-item">
            <el-row :gutter="20">
              <el-col :span="8">
                <el-form-item label="技能名称" :prop="`skills.${index}.skillName`" :rules="[{ required: true, message: '请输入技能名称', trigger: 'blur' }]">
                  <el-input v-model="skill.skillName" placeholder="技能名称" />
                </el-form-item>
              </el-col>
              <el-col :span="8">
                <el-form-item label="熟练度" :prop="`skills.${index}.proficiency`" :rules="[{ required: true, message: '请选择熟练度', trigger: 'change' }]">
                  <el-rate
                    v-model="skill.proficiency"
                    :max="5"
                    :texts="['初学', '了解', '熟练', '精通', '专家']"
                    show-text
                  />
                </el-form-item>
              </el-col>
              <el-col :span="6">
                <el-form-item label="操作">
                  <el-button type="danger" size="small" @click="removeSkill('create', index)">
                    删除
                  </el-button>
                </el-form-item>
              </el-col>
            </el-row>
            <el-row :gutter="20">
              <el-col :span="24">
                <el-form-item label="技能描述" :rules="[{ required: true, message: '请输入技能描述', trigger: 'blur' }]">
                  <el-input
                    v-model="skill.description"
                    type="textarea"
                    :rows="2"
                    placeholder="技能相关描述"
                  />
                </el-form-item>
              </el-col>
            </el-row>
          </div>
          <el-button type="primary" size="small" @click="addSkill('create')" :icon="Plus">
            添加技能
          </el-button>

          <el-divider content-position="left">
            项目经历
          </el-divider>
          <div v-for="(project, index) in createFormData.projectExperiences" :key="index" class="dynamic-item">
            <el-row :gutter="20">
              <el-col :span="8">
                <el-form-item label="项目名称" :prop="`projectExperiences.${index}.projectName`" :rules="[{ required: true, message: '请输入项目名称', trigger: 'blur' }]">
                  <el-input v-model="project.projectName" placeholder="项目名称" />
                </el-form-item>
              </el-col>
              <el-col :span="6">
                <el-form-item label="担任角色" :prop="`projectExperiences.${index}.role`" :rules="[{ required: true, message: '请输入项目角色', trigger: 'blur' }]">
                  <el-input v-model="project.role" placeholder="项目角色" />
                </el-form-item>
              </el-col>
              <el-col :span="6">
                <el-form-item label="开始时间" :rules="[{ required: true, message: '请选择开始时间', trigger: 'change' }]">
                  <el-date-picker
                    v-model="project.startDate"
                    type="date"
                    placeholder="开始时间"
                    format="YYYY-MM-DD"
                    value-format="YYYY-MM-DD"
                  />
                </el-form-item>
              </el-col>
              <el-col :span="2">
                <el-button type="danger" size="small" @click="removeProject('create', index)">
                  删除
                </el-button>
              </el-col>
            </el-row>
            <el-row :gutter="20">
              <el-col :span="6">
                <el-form-item label="结束时间" :rules="[{ required: !project.isCurrent, message: '请选择结束时间', trigger: 'change' }]">
                  <el-date-picker
                    v-model="project.endDate"
                    type="date"
                    placeholder="结束时间"
                    format="YYYY-MM-DD"
                    value-format="YYYY-MM-DD"
                    :disabled="project.isCurrent"
                  />
                </el-form-item>
              </el-col>
              <el-col :span="6">
                <el-form-item label="进行中">
                  <el-checkbox v-model="project.isCurrent" @change="project.endDate = ''">
                    进行中
                  </el-checkbox>
                </el-form-item>
              </el-col>
              <el-col :span="12">
                <el-form-item label="项目描述" :rules="[{ required: true, message: '请输入项目描述', trigger: 'blur' }]">
                  <el-input
                    v-model="project.description"
                    type="textarea"
                    :rows="2"
                    placeholder="项目描述和贡献"
                  />
                </el-form-item>
              </el-col>
            </el-row>
          </div>
          <el-button type="primary" size="small" @click="addProject('create')" :icon="Plus">
            添加项目经历
          </el-button>

          <el-divider content-position="left">
            证书资质
          </el-divider>
          <div v-for="(cert, index) in createFormData.certificates" :key="index" class="dynamic-item">
            <el-row :gutter="20">
              <el-col :span="8">
                <el-form-item label="证书名称" :prop="`certificates.${index}.certificateName`" :rules="[{ required: true, message: '请输入证书名称', trigger: 'blur' }]">
                  <el-input v-model="cert.certificateName" placeholder="证书名称" />
                </el-form-item>
              </el-col>
              <el-col :span="6">
                <el-form-item label="获得时间" :prop="`certificates.${index}.obtainDate`" :rules="[{ required: true, message: '请选择获得时间', trigger: 'change' }]">
                  <el-date-picker
                    v-model="cert.obtainDate"
                    type="date"
                    placeholder="获得时间"
                    format="YYYY-MM-DD"
                    value-format="YYYY-MM-DD"
                  />
                </el-form-item>
              </el-col>
              <el-col :span="6">
                <el-form-item label="颁发机构" :prop="`certificates.${index}.issuingAuthority`" :rules="[{ required: true, message: '请输入颁发机构', trigger: 'blur' }]">
                  <el-input v-model="cert.issuingAuthority" placeholder="颁发机构" />
                </el-form-item>
              </el-col>
              <el-col :span="2">
                <el-button type="danger" size="small" @click="removeCertificate('create', index)">
                  删除
                </el-button>
              </el-col>
            </el-row>
            <el-row :gutter="20">
              <el-col :span="24">
                <el-form-item label="证书描述" :rules="[{ required: true, message: '请输入证书描述', trigger: 'blur' }]">
                  <el-input
                    v-model="cert.description"
                    type="textarea"
                    :rows="2"
                    placeholder="证书相关描述"
                  />
                </el-form-item>
              </el-col>
            </el-row>
          </div>
          <el-button type="primary" size="small" @click="addCertificate('create')" :icon="Plus">
            添加证书
          </el-button>
        </el-form>
      </el-scrollbar>
      <template #footer>
        <el-button @click="showCreateDialog = false" data-testid="resume-create-dialog-cancel">
          取消
        </el-button>
        <el-button type="primary" @click="handleCreateSubmit" :loading="creating" data-testid="resume-create-dialog-submit">
          创建
        </el-button>
      </template>
    </el-dialog>

    <!-- 编辑简历对话框 -->
    <el-dialog
      v-model="showEditDialog"
      title="编辑简历"
      width="80%"
      :close-on-click-modal="false"
    >
      <el-scrollbar max-height="60vh">
        <el-form
          ref="editFormRef"
          :model="editFormData"
          :rules="rules"
          label-width="100px"
        >
          <el-form-item label="简历标题" prop="title">
            <el-input v-model="editFormData.title" placeholder="请输入简历标题" />
          </el-form-item>

          <el-form-item label="求职意向" prop="jobIntention">
            <el-input v-model="editFormData.jobIntention" placeholder="请输入求职意向" />
          </el-form-item>

          <el-form-item label="自我介绍" prop="selfIntroduction">
            <el-input
              v-model="editFormData.selfIntroduction"
              type="textarea"
              :rows="4"
              placeholder="请输入自我介绍"
            />
          </el-form-item>

          <el-form-item label="状态" prop="status">
            <el-radio-group v-model="editFormData.status">
              <el-radio label="draft">
                草稿
              </el-radio>
              <el-radio label="published">
                发布
              </el-radio>
            </el-radio-group>
          </el-form-item>

          <el-divider content-position="left">
            教育背景
          </el-divider>
          <div v-for="(edu, index) in editFormData.educationBackgrounds" :key="index" class="dynamic-item">
            <el-row :gutter="20">
              <el-col :span="6">
                <el-form-item label="学校" :prop="`educationBackgrounds.${index}.schoolName`" :rules="[{ required: true, message: '请输入学校名称', trigger: 'blur' }]">
                  <el-input v-model="edu.schoolName" placeholder="学校名称" />
                </el-form-item>
              </el-col>
              <el-col :span="6">
                <el-form-item label="专业" :prop="`educationBackgrounds.${index}.major`" :rules="[{ required: true, message: '请输入专业名称', trigger: 'blur' }]">
                  <el-input v-model="edu.major" placeholder="专业名称" />
                </el-form-item>
              </el-col>
              <el-col :span="4">
                <el-form-item label="学历" :prop="`educationBackgrounds.${index}.degree`" :rules="[{ required: true, message: '请输入学历', trigger: 'blur' }]">
                  <el-input v-model="edu.degree" placeholder="学历" />
                </el-form-item>
              </el-col>
              <el-col :span="6">
                <el-form-item label="开始时间" :rules="[{ required: true, message: '请选择开始时间', trigger: 'change' }]">
                  <el-date-picker
                    v-model="edu.startDate"
                    type="date"
                    placeholder="开始时间"
                    format="YYYY-MM-DD"
                    value-format="YYYY-MM-DD"
                  />
                </el-form-item>
              </el-col>
              <el-col :span="2">
                <el-button type="danger" size="small" @click="removeEducation('edit', index)">
                  删除
                </el-button>
              </el-col>
            </el-row>
            <el-row :gutter="20">
              <el-col :span="6">
                <el-form-item label="结束时间" :rules="[{ required: !edu.isCurrent, message: '请选择结束时间', trigger: 'change' }]">
                  <el-date-picker
                    v-model="edu.endDate"
                    type="date"
                    placeholder="结束时间"
                    format="YYYY-MM-DD"
                    value-format="YYYY-MM-DD"
                    :disabled="edu.isCurrent"
                  />
                </el-form-item>
              </el-col>
              <el-col :span="6">
                <el-form-item label="在读状态">
                  <el-checkbox v-model="edu.isCurrent" @change="edu.endDate = ''">
                    在读
                  </el-checkbox>
                </el-form-item>
              </el-col>
              <el-col :span="12">
                <el-form-item label="描述" :prop="`educationBackgrounds.${index}.description`" :rules="[{ required: true, message: '请输入描述', trigger: 'blur' }, { max: 500, message: '描述不能超过 500 个字符', trigger: 'blur' }]">
                  <el-input
                    v-model="edu.description"
                    type="textarea"
                    :rows="2"
                    placeholder="学习经历描述"
                  />
                </el-form-item>
              </el-col>
            </el-row>
          </div>
          <el-button type="primary" size="small" @click="addEducation('edit')" :icon="Plus">
            添加教育背景
          </el-button>

          <el-divider content-position="left">
            工作经历
          </el-divider>
          <div v-for="(work, index) in editFormData.workExperiences" :key="index" class="dynamic-item">
            <el-row :gutter="20">
              <el-col :span="8">
                <el-form-item label="公司名称" :prop="`workExperiences.${index}.companyName`" :rules="[{ required: true, message: '请输入公司名称', trigger: 'blur' }]">
                  <el-input v-model="work.companyName" placeholder="公司名称" />
                </el-form-item>
              </el-col>
              <el-col :span="8">
                <el-form-item label="职位" :prop="`workExperiences.${index}.position`" :rules="[{ required: true, message: '请输入职位名称', trigger: 'blur' }]">
                  <el-input v-model="work.position" placeholder="职位名称" />
                </el-form-item>
              </el-col>
              <el-col :span="6">
                <el-form-item label="开始时间" :rules="[{ required: true, message: '请选择开始时间', trigger: 'change' }]">
                  <el-date-picker
                    v-model="work.startDate"
                    type="date"
                    placeholder="开始时间"
                    format="YYYY-MM-DD"
                    value-format="YYYY-MM-DD"
                  />
                </el-form-item>
              </el-col>
              <el-col :span="2">
                <el-button type="danger" size="small" @click="removeWork('edit', index)">
                  删除
                </el-button>
              </el-col>
            </el-row>
            <el-row :gutter="20">
              <el-col :span="6">
                <el-form-item label="结束时间" :rules="[{ required: !work.isCurrent, message: '请选择结束时间', trigger: 'change' }]">
                  <el-date-picker
                    v-model="work.endDate"
                    type="date"
                    placeholder="结束时间"
                    format="YYYY-MM-DD"
                    value-format="YYYY-MM-DD"
                    :disabled="work.isCurrent"
                  />
                </el-form-item>
              </el-col>
              <el-col :span="6">
                <el-form-item label="在职状态">
                  <el-checkbox v-model="work.isCurrent" @change="work.endDate = ''">
                    在职
                  </el-checkbox>
                </el-form-item>
              </el-col>
              <el-col :span="12">
                <el-form-item label="工作描述" :rules="[{ required: true, message: '请输入工作描述', trigger: 'blur' }]">
                  <el-input
                    v-model="work.jobDescription"
                    type="textarea"
                    :rows="2"
                    placeholder="工作内容描述"
                  />
                </el-form-item>
              </el-col>
            </el-row>
          </div>
          <el-button type="primary" size="small" @click="addWork('edit')" :icon="Plus">
            添加工作经历
          </el-button>

          <el-divider content-position="left">
            专业技能
          </el-divider>
          <div v-for="(skill, index) in editFormData.skills" :key="index" class="dynamic-item">
            <el-row :gutter="20">
              <el-col :span="8">
                <el-form-item label="技能名称" :prop="`skills.${index}.skillName`" :rules="[{ required: true, message: '请输入技能名称', trigger: 'blur' }]">
                  <el-input v-model="skill.skillName" placeholder="技能名称" />
                </el-form-item>
              </el-col>
              <el-col :span="8">
                <el-form-item label="熟练度" :prop="`skills.${index}.proficiency`" :rules="[{ required: true, message: '请选择熟练度', trigger: 'change' }]">
                  <el-rate
                    v-model="skill.proficiency"
                    :max="5"
                    :texts="['初学', '了解', '熟练', '精通', '专家']"
                    show-text
                  />
                </el-form-item>
              </el-col>
              <el-col :span="6">
                <el-form-item label="操作">
                  <el-button type="danger" size="small" @click="removeSkill('edit', index)">
                    删除
                  </el-button>
                </el-form-item>
              </el-col>
            </el-row>
            <el-row :gutter="20">
              <el-col :span="24">
                <el-form-item label="技能描述" :rules="[{ required: true, message: '请输入技能描述', trigger: 'blur' }]">
                  <el-input
                    v-model="skill.description"
                    type="textarea"
                    :rows="2"
                    placeholder="技能相关描述"
                  />
                </el-form-item>
              </el-col>
            </el-row>
          </div>
          <el-button type="primary" size="small" @click="addSkill('edit')" :icon="Plus">
            添加技能
          </el-button>

          <el-divider content-position="left">
            项目经历
          </el-divider>
          <div v-for="(project, index) in editFormData.projectExperiences" :key="index" class="dynamic-item">
            <el-row :gutter="20">
              <el-col :span="8">
                <el-form-item label="项目名称" :prop="`projectExperiences.${index}.projectName`" :rules="[{ required: true, message: '请输入项目名称', trigger: 'blur' }]">
                  <el-input v-model="project.projectName" placeholder="项目名称" />
                </el-form-item>
              </el-col>
              <el-col :span="6">
                <el-form-item label="担任角色" :prop="`projectExperiences.${index}.role`" :rules="[{ required: true, message: '请输入项目角色', trigger: 'blur' }]">
                  <el-input v-model="project.role" placeholder="项目角色" />
                </el-form-item>
              </el-col>
              <el-col :span="6">
                <el-form-item label="开始时间" :rules="[{ required: true, message: '请选择开始时间', trigger: 'change' }]">
                  <el-date-picker
                    v-model="project.startDate"
                    type="date"
                    placeholder="开始时间"
                    format="YYYY-MM-DD"
                    value-format="YYYY-MM-DD"
                  />
                </el-form-item>
              </el-col>
              <el-col :span="2">
                <el-button type="danger" size="small" @click="removeProject('edit', index)">
                  删除
                </el-button>
              </el-col>
            </el-row>
            <el-row :gutter="20">
              <el-col :span="6">
                <el-form-item label="结束时间" :rules="[{ required: !project.isCurrent, message: '请选择结束时间', trigger: 'change' }]">
                  <el-date-picker
                    v-model="project.endDate"
                    type="date"
                    placeholder="结束时间"
                    format="YYYY-MM-DD"
                    value-format="YYYY-MM-DD"
                    :disabled="project.isCurrent"
                  />
                </el-form-item>
              </el-col>
              <el-col :span="6">
                <el-form-item label="进行中">
                  <el-checkbox v-model="project.isCurrent" @change="project.endDate = ''">
                    进行中
                  </el-checkbox>
                </el-form-item>
              </el-col>
              <el-col :span="12">
                <el-form-item label="项目描述" :rules="[{ required: true, message: '请输入项目描述', trigger: 'blur' }]">
                  <el-input
                    v-model="project.description"
                    type="textarea"
                    :rows="2"
                    placeholder="项目描述和贡献"
                  />
                </el-form-item>
              </el-col>
            </el-row>
          </div>
          <el-button type="primary" size="small" @click="addProject('edit')" :icon="Plus">
            添加项目经历
          </el-button>

          <el-divider content-position="left">
            证书资质
          </el-divider>
          <div v-for="(cert, index) in editFormData.certificates" :key="index" class="dynamic-item">
            <el-row :gutter="20">
              <el-col :span="8">
                <el-form-item label="证书名称" :prop="`certificates.${index}.certificateName`" :rules="[{ required: true, message: '请输入证书名称', trigger: 'blur' }]">
                  <el-input v-model="cert.certificateName" placeholder="证书名称" />
                </el-form-item>
              </el-col>
              <el-col :span="6">
                <el-form-item label="获得时间" :prop="`certificates.${index}.obtainDate`" :rules="[{ required: true, message: '请选择获得时间', trigger: 'change' }]">
                  <el-date-picker
                    v-model="cert.obtainDate"
                    type="date"
                    placeholder="获得时间"
                    format="YYYY-MM-DD"
                    value-format="YYYY-MM-DD"
                  />
                </el-form-item>
              </el-col>
              <el-col :span="6">
                <el-form-item label="颁发机构" :prop="`certificates.${index}.issuingAuthority`" :rules="[{ required: true, message: '请输入颁发机构', trigger: 'blur' }]">
                  <el-input v-model="cert.issuingAuthority" placeholder="颁发机构" />
                </el-form-item>
              </el-col>
              <el-col :span="2">
                <el-button type="danger" size="small" @click="removeCertificate('edit', index)">
                  删除
                </el-button>
              </el-col>
            </el-row>
            <el-row :gutter="20">
              <el-col :span="24">
                <el-form-item label="证书描述" :rules="[{ required: true, message: '请输入证书描述', trigger: 'blur' }]">
                  <el-input
                    v-model="cert.description"
                    type="textarea"
                    :rows="2"
                    placeholder="证书相关描述"
                  />
                </el-form-item>
              </el-col>
            </el-row>
          </div>
          <el-button type="primary" size="small" @click="addCertificate('edit')" :icon="Plus">
            添加证书
          </el-button>
        </el-form>
      </el-scrollbar>
      <template #footer>
        <el-button @click="showEditDialog = false" data-testid="resume-edit-dialog-cancel">
          取消
        </el-button>
        <el-button type="primary" @click="handleEditSubmit" :loading="updating" data-testid="resume-edit-dialog-submit">
          更新
        </el-button>
      </template>
    </el-dialog>

    <!-- 查看简历对话框 -->
    <el-dialog
      v-model="showViewDialog"
      title="简历详情"
      width="60%"
      :close-on-click-modal="false"
    >
      <el-scrollbar max-height="60vh">
        <div v-if="viewingResume" class="resume-detail">
          <div class="detail-header">
            <h2>{{ viewingResume.title }}</h2>
            <div class="detail-meta">
              <el-tag :type="viewingResume.status === 1 ? 'success' : 'info'">
                {{ viewingResume.status === 1 ? '已发布' : '草稿' }}
              </el-tag>
              <el-tag v-if="viewingResume.isDefault" type="success">
                默认简历
              </el-tag>
            </div>
          </div>

          <div v-if="viewingResume.jobIntention" class="detail-section">
            <h3>求职意向</h3>
            <p>{{ viewingResume.jobIntention }}</p>
          </div>

          <div v-if="viewingResume.selfIntroduction" class="detail-section">
            <h3>自我介绍</h3>
            <p>{{ viewingResume.selfIntroduction }}</p>
          </div>

          <div v-if="viewingResume.educationBackgrounds && viewingResume.educationBackgrounds.length > 0" class="detail-section">
            <h3>教育背景</h3>
            <div v-for="edu in viewingResume.educationBackgrounds" :key="edu.id" class="detail-item">
              <div class="item-header">
                <span class="item-title">{{ edu.schoolName }} - {{ edu.major }}</span>
                <span class="item-degree">{{ edu.degree }}</span>
              </div>
              <div class="item-period">
                {{ edu.startDate }} 至 {{ edu.endDate || (edu.isCurrent ? '至今' : '未知') }}
              </div>
              <div v-if="edu.description" class="item-description">
                {{ edu.description }}
              </div>
            </div>
          </div>

          <div v-if="viewingResume.workExperiences && viewingResume.workExperiences.length > 0" class="detail-section">
            <h3>工作经历</h3>
            <div v-for="work in viewingResume.workExperiences" :key="work.id" class="detail-item">
              <div class="item-header">
                <span class="item-title">{{ work.companyName }}</span>
                <span class="item-position">{{ work.position }}</span>
              </div>
              <div class="item-period">
                {{ work.startDate }} 至 {{ work.endDate || (work.isCurrent ? '至今' : '未知') }}
              </div>
              <div v-if="work.jobDescription" class="item-description">
                {{ work.jobDescription }}
              </div>
            </div>
          </div>

          <div v-if="viewingResume.skills && viewingResume.skills.length > 0" class="detail-section">
            <h3>专业技能</h3>
            <div v-for="skill in viewingResume.skills" :key="skill.id" class="detail-item">
              <div class="item-header">
                <span class="item-title">{{ skill.skillName }}</span>
                <el-rate :model-value="skill.proficiency" :max="5" disabled show-score />
              </div>
              <div v-if="skill.description" class="item-description">
                {{ skill.description }}
              </div>
            </div>
          </div>

          <div v-if="viewingResume.projectExperiences && viewingResume.projectExperiences.length > 0" class="detail-section">
            <h3>项目经历</h3>
            <div v-for="project in viewingResume.projectExperiences" :key="project.id" class="detail-item">
              <div class="item-header">
                <span class="item-title">{{ project.projectName }}</span>
                <span v-if="project.role" class="item-role">{{ project.role }}</span>
              </div>
              <div class="item-period">
                {{ project.startDate }} 至 {{ project.endDate || (project.isCurrent ? '进行中' : '未知') }}
              </div>
              <div v-if="project.description" class="item-description">
                {{ project.description }}
              </div>
            </div>
          </div>

          <div v-if="viewingResume.certificates && viewingResume.certificates.length > 0" class="detail-section">
            <h3>证书资质</h3>
            <div v-for="cert in viewingResume.certificates" :key="cert.id" class="detail-item">
              <div class="item-header">
                <span class="item-title">{{ cert.certificateName }}</span>
                <span class="item-date">{{ cert.obtainDate }}</span>
              </div>
              <div v-if="cert.issuingAuthority" class="item-authority">
                颁发机构：{{ cert.issuingAuthority }}
              </div>
              <div v-if="cert.description" class="item-description">
                {{ cert.description }}
              </div>
            </div>
          </div>

          <div class="detail-meta-info">
            <p>创建时间：{{ new Date(viewingResume.createdAt).toLocaleString() }}</p>
            <p>更新时间：{{ new Date(viewingResume.updatedAt).toLocaleString() }}</p>
          </div>
        </div>
      </el-scrollbar>
      <template #footer>
        <el-button @click="showViewDialog = false" data-testid="resume-view-dialog-close">
          关闭
        </el-button>
      </template>
    </el-dialog>
  </div>
</template>

<style scoped lang="scss">
.resume-container {
  .resume-card {
    border-radius: 12px;
    box-shadow: 0 4px 12px rgba(0, 0, 0, 0.1);

    .card-header {
      display: flex;
      justify-content: space-between;
      align-items: center;

      .header-left {
        display: flex;
        align-items: center;
        gap: 12px;

        .header-title {
          font-size: 18px;
          font-weight: 600;
          color: #303133;
        }
      }
    }

    .user-avatar {
      background: linear-gradient(135deg, #667eea 0%, #764ba2 100%);
    }

    .empty-state {
      text-align: center;
      padding: 60px 0;
    }

    .loading-state {
      padding: 20px 0;
    }

    .resume-list {
      .resume-item-card {
        margin-bottom: 20px;
        border-radius: 8px;

        .resume-item-header {
          display: flex;
          justify-content: space-between;
          align-items: center;

          .resume-title {
            display: flex;
            align-items: center;
            gap: 8px;
            font-weight: 600;
            color: #303133;

            .default-tag {
              flex-shrink: 0;
            }
          }
        }

        .resume-item-content {
          .info-item {
            display: flex;
            align-items: center;
            gap: 8px;
            margin-bottom: 8px;
            color: #606266;
            font-size: 14px;

            .el-icon {
              color: #909399;
            }
          }
        }

        .resume-item-actions {
          display: flex;
          justify-content: space-between;
          align-items: center;
          margin-top: 16px;
          padding-top: 16px;
          border-top: 1px solid #ebeef5;

          .status-actions {
            display: flex;
            gap: 8px;
          }
        }
      }
    }
  }

  .dynamic-item {
    background: #f8f9fa;
    padding: 16px;
    border-radius: 8px;
    margin-bottom: 12px;
    border-left: 4px solid #409eff;
  }

  .resume-detail {
    .detail-header {
      display: flex;
      justify-content: space-between;
      align-items: center;
      margin-bottom: 24px;
      padding-bottom: 16px;
      border-bottom: 1px solid #ebeef5;

      h2 {
        margin: 0;
        color: #303133;
      }

      .detail-meta {
        display: flex;
        gap: 8px;
      }
    }

    .detail-section {
      margin-bottom: 24px;

      h3 {
        margin: 0 0 12px 0;
        color: #303133;
        font-size: 16px;
        font-weight: 600;
      }

      p {
        margin: 0;
        color: #606266;
        line-height: 1.6;
      }
    }

    .detail-meta-info {
      padding-top: 16px;
      border-top: 1px solid #ebeef5;
      color: #909399;
      font-size: 14px;

      p {
        margin: 4px 0;
      }
    }

    .detail-item {
      margin-bottom: 20px;
      padding: 16px;
      background: #f8f9fa;
      border-radius: 8px;
      border-left: 4px solid #409eff;

      &:last-child {
        margin-bottom: 0;
      }

      .item-header {
        display: flex;
        justify-content: space-between;
        align-items: center;
        margin-bottom: 8px;

        .item-title {
          font-weight: 600;
          color: #303133;
        }

        .item-degree,
        .item-position,
        .item-role,
        .item-date {
          color: #606266;
          font-size: 14px;
        }
      }

      .item-period {
        color: #909399;
        font-size: 14px;
        margin-bottom: 8px;
      }

      .item-authority {
        color: #606266;
        font-size: 14px;
        margin-bottom: 8px;
      }

      .item-description {
        color: #606266;
        line-height: 1.6;
        white-space: pre-wrap;
      }
    }
  }
}
</style>
