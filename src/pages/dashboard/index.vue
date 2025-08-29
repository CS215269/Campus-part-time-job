<script lang="ts" setup>
import { useUserStore } from "@/pinia/stores/user"
import Admin from "./components/Admin.vue"
import Employer from "./components/Employer.vue"
import Student from "./components/Student.vue"

const userStore = useUserStore()

const isStu = userStore.roles.includes("Student") || userStore.roles.includes("ROLE_STUDENT") || userStore.roles.includes("STUDENT")
const isEmp = userStore.roles.includes("Employer") || userStore.roles.includes("ROLE_EMPLOYER") || userStore.roles.includes("EMPLOYER")
</script>

<template>
  <component :is="isStu ? Student : isEmp ? Employer : Admin" />
</template>
