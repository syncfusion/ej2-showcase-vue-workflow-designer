<script setup lang="ts">
import { onBeforeUnmount, onMounted, ref } from 'vue';
import { ToastComponent as EjsToast } from '@syncfusion/ej2-vue-notifications';
import { escapeHtml, registerToast, ToastKind } from '../../services/feedback';

const TOAST_CLASS: { [kind: string]: string } = { success: 'e-toast-success', error: 'e-toast-danger', info: 'e-toast-info', warning: 'e-toast-warning' };

const toast = ref<any>(null);
const position = { X: 'Right', Y: 'Bottom' };

/** The single Syncfusion Toast of the app (bottom right). Everything else shows messages through `notify`. */
onMounted(() => {
  registerToast((kind: ToastKind, title: string, content: string) => {
    toast.value?.show({ title: escapeHtml(title), content: escapeHtml(content), cssClass: TOAST_CLASS[kind] });
  });
});
onBeforeUnmount(() => registerToast(null));
</script>

<template>
  <div class="toast-host">
    <ejs-toast ref="toast" :position="position" :timeOut="5000" :extendedTimeout="2000" :showCloseButton="true" :newestOnTop="true" :width="380" target="body" />
  </div>
</template>
