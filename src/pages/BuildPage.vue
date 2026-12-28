<script setup lang="ts">
import { computed } from 'vue';
import { useRoute } from 'vue-router';
import Studio from '../components/Studio/Studio.vue';
import { useModeClass } from '../composables/useModeClass';

useModeClass('build');
const route = useRoute();
const templateId = computed(() => String(route.params.templateId));
</script>

<template>
  <Studio :key="templateId" :templateId="templateId" />
</template>
