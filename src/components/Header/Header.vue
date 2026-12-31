<script setup lang="ts">
import { computed } from 'vue';
import { useRoute } from 'vue-router';

const route = useRoute();
const monitor = computed(() => route.path.indexOf('/monitor') === 0);
</script>

<template>
  <header class="app-header">
    <router-link class="brand" to="/" aria-label="Workflow Designer home">
      <span class="brand-mark" aria-hidden="true">
        <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><rect x="3" y="4" width="6" height="5" rx="1" /><rect x="15" y="15" width="6" height="5" rx="1" /><path d="M9 6.5h4a2 2 0 0 1 2 2v6.5" /></svg>
      </span>
      <span class="brand-name">Workflow Designer</span>
    </router-link>
    <span class="spacer" />
    <nav class="app-nav" aria-label="Main">
      <router-link to="/" :aria-current="monitor ? undefined : 'page'">
        <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" aria-hidden="true"><rect x="4" y="4" width="7" height="7" rx="1.5" /><rect x="13" y="4" width="7" height="7" rx="1.5" /><rect x="4" y="13" width="7" height="7" rx="1.5" /><rect x="13" y="13" width="7" height="7" rx="1.5" /></svg>Templates
      </router-link>
      <router-link to="/monitor" :aria-current="monitor ? 'page' : undefined">
        <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M3 12h4l2.5-6 5 12 2.5-6H21" /></svg>Monitor
      </router-link>
    </nav>
  </header>
</template>
