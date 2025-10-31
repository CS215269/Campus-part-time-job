<script setup lang="ts">
import type * as Comments from "@/common/apis/comments/type"
import { ElMessage, ElMessageBox } from "element-plus"
import { computed, ref } from "vue"
import {
  addCommentReactionApi,
  deleteCommentApi,
  removeCommentReactionApi,
  updateCommentApi
} from "@/common/apis/comments"
import { useUserStore } from "@/pinia/stores/user"

interface Props {
  comment: Comments.Comment
  jobId: number
}

interface Emits {
  (e: "reply", comment: Comments.Comment): void
  (e: "update", comment: Comments.Comment): void
  (e: "delete", commentId: number): void
}

const props = defineProps<Props>()
const emit = defineEmits<Emits>()
const userStore = useUserStore()

const isEditing = ref(false)
const editContent = ref("")
const showEmojiPicker = ref(false)

const isAuthor = computed(() => props.comment.userId === userStore.userId)
const canEdit = computed(() => isAuthor.value)
const canDelete = computed(() => isAuthor.value)

const userRoleText = computed(() => {
  switch (props.comment.userRole) {
    case "ROLE_STUDENT":
      return "学生"
    case "ROLE_EMPLOYER":
      return "企业"
    case "ROLE_ADMIN":
      return "管理员"
    default:
      return "未知"
  }
})

const formatTime = computed(() => {
  return new Date(props.comment.createdAt).toLocaleString("zh-CN")
})

const emojiList = [
  { key: "HAPPY", label: "😊", name: "开心" },
  { key: "LOVE", label: "❤️", name: "喜欢" },
  { key: "SURPRISED", label: "😲", name: "惊讶" },
  { key: "SAD", label: "😢", name: "悲伤" },
  { key: "ANGRY", label: "😠", name: "生气" },
  { key: "THUMBS_UP", label: "👍", name: "点赞" },
  { key: "THUMBS_DOWN", label: "👎", name: "踩" }
]

function startEdit() {
  editContent.value = props.comment.content
  isEditing.value = true
}

function cancelEdit() {
  isEditing.value = false
  editContent.value = ""
}

async function saveEdit() {
  if (!editContent.value.trim()) {
    ElMessage.warning("评论内容不能为空")
    return
  }

  try {
    const response = await updateCommentApi(props.comment.id, editContent.value)
    if (response.code === 0 && response.data) {
      ElMessage.success("评论更新成功")
      emit("update", response.data)
      isEditing.value = false
    } else {
      ElMessage.error(response?.message || "更新失败")
    }
  } catch (error) {
    console.error("更新评论失败:", error)
    ElMessage.error("更新失败")
  }
}

async function handleDelete() {
  try {
    await ElMessageBox.confirm("确定要删除这条评论吗？", "提示", {
      type: "warning"
    })

    const response = await deleteCommentApi(props.comment.id)
    if (response.code === 0) {
      ElMessage.success("评论删除成功")
      emit("delete", props.comment.id)
    } else {
      ElMessage.error(response?.message || "删除失败")
    }
  } catch (error) {
    if (error !== "cancel") {
      console.error("删除评论失败:", error)
      ElMessage.error("删除失败")
    }
  }
}

function handleReply() {
  emit("reply", props.comment)
}

// function toggleEmojiPicker() {
//   showEmojiPicker.value = !showEmojiPicker.value
// }

async function handleEmojiReaction(emojiKey: Comments.CommentReactionRequest["reactionType"]) {
  try {
    if (props.comment.userReaction === emojiKey) {
      // 取消表态
      const response = await removeCommentReactionApi(props.comment.id)
      if (response.code === 0 && response.data) {
        emit("update", response.data)
        ElMessage.success("取消表态成功")
      }
    } else {
      // 添加表态
      const response = await addCommentReactionApi(props.comment.id, { reactionType: emojiKey })
      if (response.code === 0 && response.data) {
        emit("update", response.data)
        ElMessage.success("表态成功")
      }
    }
    showEmojiPicker.value = false
  } catch (error) {
    console.error("表态操作失败:", error)
    ElMessage.error("操作失败")
  }
}

function getEmojiCount(emojiKey: string) {
  return props.comment.reactionStats[emojiKey as keyof Comments.ReactionStats] || 0
}
</script>

<template>
  <div class="comment-item">
    <div class="comment-header">
      <div class="user-info">
        <span class="nickname">{{ comment.userNickname }}</span>
        <el-tag
          v-if="comment.isJobPublisher"
          type="danger"
          size="small"
          class="role-tag"
        >
          岗位发布者
        </el-tag>
        <el-tag
          v-if="comment.isJobParticipant"
          type="success"
          size="small"
          class="role-tag"
        >
          岗位参与者
        </el-tag>
        <el-tag
          :type="comment.userRole === 'ROLE_EMPLOYER' ? 'warning' : 'info'"
          size="small"
          class="role-tag"
        >
          {{ userRoleText }}
        </el-tag>
      </div>
      <span class="time">{{ formatTime }}</span>
    </div>

    <div class="comment-content">
      <div v-if="isEditing" class="edit-mode">
        <el-input
          v-model="editContent"
          type="textarea"
          :rows="3"
          placeholder="请输入评论内容"
          maxlength="1000"
          show-word-limit
        />
        <div class="edit-actions">
          <el-button size="small" @click="cancelEdit">
            取消
          </el-button>
          <el-button type="primary" size="small" @click="saveEdit">
            保存
          </el-button>
        </div>
      </div>
      <div v-else class="content-text">
        {{ comment.content }}
      </div>
    </div>

    <div class="comment-footer">
      <div class="emoji-reactions">
        <div
          v-for="emoji in emojiList"
          :key="emoji.key"
          class="emoji-item"
          :class="{ active: comment.userReaction === emoji.key }"
          @click="handleEmojiReaction(emoji.key as Comments.CommentReactionRequest['reactionType'])"
          :title="emoji.name"
        >
          <span class="emoji">{{ emoji.label }}</span>
          <span v-if="getEmojiCount(emoji.key) > 0" class="count">
            {{ getEmojiCount(emoji.key) }}
          </span>
        </div>
      </div>

      <div class="action-buttons">
        <el-button
          v-if="userStore.isLoggedIn"
          link
          type="primary"
          size="small"
          @click="handleReply"
        >
          回复
        </el-button>
        <el-button
          v-if="canEdit"
          link
          type="warning"
          size="small"
          @click="startEdit"
        >
          编辑
        </el-button>
        <el-button
          v-if="canDelete"
          link
          type="danger"
          size="small"
          @click="handleDelete"
        >
          删除
        </el-button>
      </div>
    </div>

    <!-- 回复列表 -->
    <div v-if="comment.replies && comment.replies.length > 0" class="replies">
      <div
        v-for="reply in comment.replies"
        :key="reply.id"
        class="reply-item"
      >
        <CommentItem
          :comment="reply"
          :job-id="jobId"
          @update="(comment) => emit('update', comment)"
          @delete="(commentId) => emit('delete', commentId)"
        />
      </div>
    </div>
  </div>
</template>

<style scoped>
.comment-item {
  border: 1px solid #e4e7ed;
  border-radius: 8px;
  padding: 16px;
  margin-bottom: 12px;
  background: #fff;
  transition: box-shadow 0.2s;
}

.comment-item:hover {
  box-shadow: 0 2px 8px rgba(0, 0, 0, 0.1);
}

.comment-header {
  display: flex;
  justify-content: space-between;
  align-items: center;
  margin-bottom: 12px;
}

.user-info {
  display: flex;
  align-items: center;
  gap: 8px;
}

.nickname {
  font-weight: 500;
  color: #303133;
}

.role-tag {
  font-size: 10px;
}

.time {
  font-size: 12px;
  color: #909399;
}

.comment-content {
  margin-bottom: 12px;
}

.edit-mode {
  display: flex;
  flex-direction: column;
  gap: 8px;
}

.edit-actions {
  display: flex;
  justify-content: flex-end;
  gap: 8px;
}

.content-text {
  line-height: 1.6;
  color: #606266;
  white-space: pre-wrap;
}

.comment-footer {
  display: flex;
  justify-content: space-between;
  align-items: center;
  flex-wrap: wrap;
  gap: 8px;
}

.emoji-reactions {
  display: flex;
  gap: 8px;
  flex-wrap: wrap;
}

.emoji-item {
  display: flex;
  align-items: center;
  gap: 2px;
  padding: 4px 8px;
  border: 1px solid #dcdfe6;
  border-radius: 16px;
  cursor: pointer;
  font-size: 12px;
  transition: all 0.2s;
  background: #fff;
}

.emoji-item:hover {
  border-color: #409eff;
  background: #ecf5ff;
}

.emoji-item.active {
  border-color: #409eff;
  background: #409eff;
  color: #fff;
}

.emoji {
  font-size: 14px;
}

.count {
  font-size: 11px;
  font-weight: 500;
}

.action-buttons {
  display: flex;
  gap: 8px;
}

.replies {
  margin-top: 16px;
  margin-left: 20px;
  border-left: 2px solid #e4e7ed;
  padding-left: 16px;
}

.reply-item {
  margin-bottom: 8px;
}
</style>
