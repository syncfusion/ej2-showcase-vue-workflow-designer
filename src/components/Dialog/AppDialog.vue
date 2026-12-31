<script setup lang="ts">
import { onBeforeUnmount, onMounted, ref } from 'vue';
import { Dialog } from '@syncfusion/ej2-popups';

const props = withDefaults(defineProps<{ title: string; width?: string }>(), { width: '560px' });
const emit = defineEmits<{ (e: 'close'): void }>();

const bodyEl = ref<HTMLElement | null>(null);
const footerEl = ref<HTMLElement | null>(null);
let dialog: Dialog | null = null;
let hostEl: HTMLElement | null = null;

// The body and footer are Vue-rendered elements handed to the core Dialog, which moves them into its own content areas.
onMounted(() => {
  hostEl = document.createElement('div');
  document.body.appendChild(hostEl);
  dialog = new Dialog({
    header: props.title, isModal: true, showCloseIcon: true, closeOnEscape: true, width: props.width, target: document.body,
    cssClass: 'showcase-dialog', animationSettings: { effect: 'None' },
    content: bodyEl.value as HTMLElement, footerTemplate: footerEl.value as HTMLElement,
    close: () => emit('close')
  });
  dialog.appendTo(hostEl);
});

onBeforeUnmount(() => {
  if (dialog) { dialog.destroy(); dialog = null; }
  if (hostEl && hostEl.parentNode) { hostEl.parentNode.removeChild(hostEl); }
  hostEl = null;
});
</script>

<template>
  <div class="dialog-host" style="display: none">
    <div ref="bodyEl"><slot /></div>
    <div ref="footerEl"><slot name="footer" /></div>
  </div>
</template>
