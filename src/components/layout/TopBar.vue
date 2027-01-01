<script setup lang="ts">
import IconButton from '@/components/ui/IconButton.vue'
import ProfileMenu from './ProfileMenu.vue'

const collapsed = defineModel<boolean>('collapsed', { required: true })
</script>

<template>
  <div
    class="relative z-10 flex items-center border-b border-line bg-surface px-4 py-3 sm:sticky sm:top-0 sm:px-8"
  >
    <IconButton
      class="text-muted max-lg:hidden"
      icon="menu"
      label="Collapse sidebar"
      :aria-pressed="collapsed"
      @click="collapsed = !collapsed"
    />
    <ProfileMenu class="ml-auto" />
  </div>
</template>
