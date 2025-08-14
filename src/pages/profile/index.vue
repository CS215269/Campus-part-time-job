<script setup lang="ts">
import { Loading } from "@element-plus/icons-vue"
import { onMounted } from "vue"
import { useRouter } from "vue-router"
import { useUserStore } from "@/pinia/stores/user"

const router = useRouter()
const userStore = useUserStore()

onMounted(() => {
  // 根据用户角色重定向到对应的个人信息页面
  if (userStore.roles.includes("student")) {
    router.replace("/profile/student")
  } else if (userStore.roles.includes("employer")) {
    router.replace("/profile/employer")
  } else {
    // 如果没有匹配的角色，跳转到首页
    router.replace("/dashboard")
  }
})
</script>

<template>
  <div class="redirect-container">
    <el-card class="loading-card">
      <div class="loading-content">
        <el-icon class="loading-icon">
          <Loading />
        </el-icon>
        <p>正在跳转到个人信息页面...</p>
      </div>
    </el-card>
  </div>
</template>

<style scoped>
.redirect-container {
  display: flex;
  justify-content: center;
  align-items: center;
  min-height: 400px;
  padding: 20px;
}

.loading-card {
  width: 100%;
  max-width: 400px;
  text-align: center;
}

.loading-content {
  padding: 40px 20px;
}

.loading-icon {
  font-size: 48px;
  color: #409eff;
  animation: rotate 2s linear infinite;
  margin-bottom: 16px;
}

.loading-content p {
  color: #606266;
  font-size: 16px;
  margin: 0;
}

@keyframes rotate {
  from {
    transform: rotate(0deg);
  }
  to {
    transform: rotate(360deg);
  }
}
</style>
