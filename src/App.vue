<script setup lang="ts">
import Header from './components/Header/Header.vue';
import ToastHost from './components/Feedback/ToastHost.vue';
import ConfirmHost from './components/Feedback/ConfirmHost.vue';
</script>

<template>
  <Header />
  <router-view />
  <ToastHost />
  <ConfirmHost />
</template>
