<script setup lang="ts">
import { onBeforeUnmount, onMounted, ref } from 'vue';
import { ButtonComponent as EjsButton } from '@syncfusion/ej2-vue-buttons';
import AppDialog from '../Dialog/AppDialog.vue';
import { ConfirmRequest, registerConfirm } from '../../services/feedback';

/** The confirmation dialog behind `confirmDialog(...)`. */
const request = ref<ConfirmRequest | null>(null);

onMounted(() => registerConfirm((next: ConfirmRequest) => { request.value = next; }));
onBeforeUnmount(() => registerConfirm(null));

const answer = (value: boolean): void => {
  if (!request.value) { return; }
  request.value.resolve(value);
  request.value = null;
};
</script>

<template>
  <AppDialog v-if="request" :title="request.title" width="440px" @close="answer(false)">
    <p class="sc-note">{{ request.message }}</p>
    <template #footer>
      <EjsButton content="Cancel" @click="answer(false)" />
      <EjsButton :content="request.confirmLabel" :isPrimary="true" @click="answer(true)" />
    </template>
  </AppDialog>
</template>
