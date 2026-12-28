<script setup lang="ts">
import Monitor from '../components/Monitor/Monitor.vue';
import { useModeClass } from '../composables/useModeClass';

useModeClass('monitor');
</script>

<template>
  <main id="app-main" class="app-main" tabindex="-1"><Monitor /></main>
</template>
