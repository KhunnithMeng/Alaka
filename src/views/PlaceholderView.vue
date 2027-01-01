<script setup lang="ts">
import { useRoute } from 'vue-router'
import EmptyState from '@/components/ui/EmptyState.vue'
import PageHeader from '@/components/ui/PageHeader.vue'

// Stands in for screens that are not built yet. Replace its use in the router one by one.
const route = useRoute()
</script>

<template>
  <PageHeader :title="route.meta.title" :description="route.meta.description" />
  <EmptyState icon="clock" title="Coming soon" description="This screen has not been built yet." />
</template>
