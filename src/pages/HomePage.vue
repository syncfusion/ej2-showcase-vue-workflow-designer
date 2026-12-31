<script setup lang="ts">
import { useRoute } from 'vue-router';
import Gallery from '../components/Home/Gallery.vue';
import Studio from '../components/Studio/Studio.vue';
import { useModeClass } from '../composables/useModeClass';

useModeClass('home');
const route = useRoute();
</script>

<template>
  <!-- Home keeps a designer with a hidden surface, only for AI Assist. It is recreated on every visit. -->
  <main id="app-main" class="app-main" tabindex="-1"><Gallery /></main>
  <Studio :key="'home:' + route.fullPath + ':' + route.href" :templateId="null" />
</template>
