<script lang="ts" setup>
import { useUserStore } from "@/pinia/stores/user"
import Employer from "./components/Employer.vue"
import Student from "./components/Student.vue"

const userStore = useUserStore()

const isStu = userStore.roles.includes("Student") || userStore.roles.includes("ROLE_STUDENT") || userStore.roles.includes("STUDENT")
</script>

<template>
  <component :is="isStu ? Student : Employer" />
</template>
