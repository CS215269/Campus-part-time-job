<script setup lang="ts">
import type * as Comments from "@/common/apis/comments/type"
import { ElMessage } from "element-plus"
import { nextTick, onMounted, ref } from "vue"
import {
  createCommentApi,
  getJobCommentsApi
} from "@/common/apis/comments"
import { useUserStore } from "@/pinia/stores/user"
import CommentItem from "./CommentItem.vue"

interface Props {
  jobId: number
}

const props = defineProps<Props>()
const userStore = useUserStore()

const comments = ref<Comments.Comment[]>([])
const loading = ref(false)
const newComment = ref("")
const isSubmitting = ref(false)
const replyTo = ref<Comments.Comment | null>(null)
const showReplyInput = ref(false)

async function fetchComments() {
  if (!props.jobId) return

  loading.value = true
  try {
    const response = await getJobCommentsApi(props.jobId)
    if (response.code === 0 && response.data) {
      comments.value = response.data.comments || []
    } else {
      ElMessage.error(response?.message || "获取评论失败")
    }
  } catch (error) {
    console.error("获取评论失败:", error)
    ElMessage.error("获取评论失败")
  } finally {
    loading.value = false
  }
}

function handleReply(comment: Comments.Comment) {
  if (!userStore.isLoggedIn) {
    ElMessage.warning("请先登录后再评论")
    return
  }

  replyTo.value = comment
  showReplyInput.value = true
  nextTick(() => {
    // 滚动到回复输入框
    const replyInput = document.querySelector(".reply-input-section")
    if (replyInput) {
      replyInput.scrollIntoView({ behavior: "smooth", block: "center" })
    }
  })
}

function cancelReply() {
  replyTo.value = null
  showReplyInput.value = false
}

async function submitComment(content: string, targetComment: Comments.Comment | null = null) {
  if (!content.trim()) {
    ElMessage.warning("评论内容不能为空")
    return
  }

  if (!userStore.isLoggedIn) {
    ElMessage.warning("请先登录后再评论")
    return
  }

  isSubmitting.value = true
  try {
    const commentData: Comments.CommentCreateRequest = {
      jobId: props.jobId,
      content: content.trim(),
      replyToId: targetComment?.id
    }

    const response = await createCommentApi(commentData)
    if (response.code === 0 && response.data) {
      ElMessage.success("评论发表成功")

      // 如果是回复，将新评论添加到对应评论的回复列表中
      if (targetComment) {
        const parentComment = comments.value.find(c => c.id === targetComment.id)
        if (parentComment) {
          if (!parentComment.replies) {
            parentComment.replies = []
          }
          parentComment.replies.push(response.data)
        }
      } else {
        // 新评论添加到列表顶部
        comments.value.unshift(response.data)
      }

      // 清空输入框
      newComment.value = ""
      cancelReply()
    } else {
      ElMessage.error(response?.message || "评论发表失败")
    }
  } catch (error) {
    console.error("评论发表失败:", error)
    ElMessage.error("评论发表失败")
  } finally {
    isSubmitting.value = false
  }
}

function handleUpdate(comment: Comments.Comment) {
  // 更新评论内容
  const updateCommentInList = (commentList: Comments.Comment[]) => {
    for (let i = 0; i < commentList.length; i++) {
      if (commentList[i].id === comment.id) {
        Object.assign(commentList[i], comment)
        return true
      }
      if (commentList[i].replies && commentList[i].replies.length > 0) {
        if (updateCommentInList(commentList[i].replies)) {
          return true
        }
      }
    }
    return false
  }

  updateCommentInList(comments.value)
}

function handleDelete(commentId: number) {
  // 删除评论
  const deleteCommentFromList = (commentList: Comments.Comment[]) => {
    for (let i = 0; i < commentList.length; i++) {
      if (commentList[i].id === commentId) {
        commentList.splice(i, 1)
        return true
      }
      if (commentList[i].replies && commentList[i].replies.length > 0) {
        if (deleteCommentFromList(commentList[i].replies)) {
          return true
        }
      }
    }
    return false
  }

  deleteCommentFromList(comments.value)
  ElMessage.success("评论已删除")
}

onMounted(() => {
  fetchComments()
})
</script>

<template>
  <div class="comment-section">
    <!-- 评论列表 -->
    <div class="comment-list">
      <div v-if="loading" class="loading">
        <el-skeleton :rows="3" animated />
      </div>

      <div v-else-if="comments.length === 0" class="empty-comments">
        <el-empty description="暂无评论，快来发表第一条评论吧！" />
      </div>

      <div v-else class="comments">
        <CommentItem
          v-for="comment in comments"
          :key="comment.id"
          :comment="comment"
          :job-id="jobId"
          @reply="handleReply"
          @update="handleUpdate"
          @delete="handleDelete"
        />
      </div>
    </div>

    <!-- 新建评论输入框 -->
    <div class="new-comment-section">
      <div class="section-title">
        <h3>发表评论</h3>
        <span class="comment-count">共 {{ comments.length }} 条评论</span>
      </div>

      <div v-if="!userStore.isLoggedIn" class="login-prompt">
        <el-alert
          title="请先登录后再发表评论"
          type="warning"
          :closable="false"
        />
      </div>

      <div v-else>
        <el-input
          v-model="newComment"
          type="textarea"
          :rows="3"
          placeholder="写下你的评论..."
          maxlength="1000"
          show-word-limit
          resize="none"
        />
        <div class="submit-actions">
          <el-button
            type="primary"
            :loading="isSubmitting"
            @click="submitComment(newComment)"
          >
            发表评论
          </el-button>
        </div>
      </div>
    </div>

    <!-- 回复输入框 -->
    <div v-if="showReplyInput && replyTo" class="reply-input-section">
      <div class="reply-info">
        <span>回复: {{ replyTo.userNickname }}</span>
        <el-button link type="info" size="small" @click="cancelReply">
          取消回复
        </el-button>
      </div>
      <el-input
        v-model="newComment"
        type="textarea"
        :rows="2"
        placeholder="写下你的回复..."
        maxlength="1000"
        show-word-limit
        resize="none"
        class="reply-input"
      />
      <div class="reply-actions">
        <el-button
          type="primary"
          size="small"
          :loading="isSubmitting"
          @click="submitComment(newComment, replyTo)"
        >
          回复
        </el-button>
      </div>
    </div>
  </div>
</template>

<style scoped>
.comment-section {
  margin-top: 30px;
}

.section-title {
  display: flex;
  justify-content: space-between;
  align-items: center;
  margin-bottom: 20px;
}

.section-title h3 {
  font-size: 18px;
  font-weight: 600;
  color: #303133;
  margin: 0;
}

.comment-count {
  font-size: 14px;
  color: #909399;
}

.loading {
  padding: 20px;
}

.empty-comments {
  padding: 40px 0;
  text-align: center;
}

.comments {
  display: flex;
  flex-direction: column;
  gap: 16px;
}

.new-comment-section {
  margin-top: 30px;
  padding: 20px;
  background: #f8f9fa;
  border-radius: 8px;
  border: 1px solid #e4e7ed;
}

.login-prompt {
  margin-bottom: 16px;
}

.submit-actions {
  margin-top: 12px;
  text-align: right;
}

.reply-input-section {
  margin-top: 20px;
  padding: 16px;
  background: #fff3e0;
  border-radius: 8px;
  border: 1px solid #ffd4a3;
}

.reply-info {
  display: flex;
  justify-content: space-between;
  align-items: center;
  margin-bottom: 12px;
  font-size: 14px;
  color: #606266;
}

.reply-input {
  margin-bottom: 12px;
}

.reply-actions {
  text-align: right;
}
</style>
