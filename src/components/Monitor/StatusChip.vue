<script setup lang="ts">
import { statusTone } from './monitor-format';

defineProps<{ status: string }>();
</script>

<template>
  <span :class="'status-chip status-' + statusTone(status)"><span class="status-dot" aria-hidden="true" />{{ status }}</span>
</template>
