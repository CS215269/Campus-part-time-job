<script lang="ts" setup>
import { useUserStore } from "@/pinia/stores/user"
import SuperAdminDashboard from "../super-admin/dashboard/index.vue"
import Admin from "./components/Admin.vue"
import Employer from "./components/Employer.vue"
import Student from "./components/Student.vue"

const userStore = useUserStore()

const isSuperAdmin = userStore.roles.includes("SuperAdmin") || userStore.roles.includes("ROLE_SUPERADMIN") || userStore.roles.includes("SUPERADMIN")
const isAdmin = userStore.roles.includes("Admin") || userStore.roles.includes("ROLE_ADMIN") || userStore.roles.includes("ADMIN")
const isStu = userStore.roles.includes("Student") || userStore.roles.includes("ROLE_STUDENT") || userStore.roles.includes("STUDENT")
const isEmp = userStore.roles.includes("Employer") || userStore.roles.includes("ROLE_EMPLOYER") || userStore.roles.includes("EMPLOYER")

const currentDashboardComponent = computed(() => {
  if (isSuperAdmin) return SuperAdminDashboard
  if (isAdmin) return Admin
  if (isStu) return Student
  if (isEmp) return Employer
  return null
})
</script>

<template>
  <component :is="currentDashboardComponent" />
</template>
