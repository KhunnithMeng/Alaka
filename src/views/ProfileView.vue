<script setup lang="ts">
import DeleteAccountCard from '@/components/profile/DeleteAccountCard.vue'
import PasswordForm from '@/components/profile/PasswordForm.vue'
import PersonalInfoForm from '@/components/profile/PersonalInfoForm.vue'
import ProfileCard from '@/components/profile/ProfileCard.vue'
import PageHeader from '@/components/ui/PageHeader.vue'
import { useAuthStore } from '@/stores/auth'

const auth = useAuthStore()
</script>

<template>
  <PageHeader title="My Profile" description="Manage your account details and security." />
  <!-- There is no user for a moment while signing out -->
  <template v-if="auth.user">
    <ProfileCard :user="auth.user" />
    <div class="grid items-start gap-6 md:grid-cols-2">
      <PersonalInfoForm :user="auth.user" />
      <PasswordForm />
    </div>
    <DeleteAccountCard />
  </template>
</template>
