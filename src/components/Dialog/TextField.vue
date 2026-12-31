<script setup lang="ts">
import { onBeforeUnmount, onMounted, ref } from 'vue';
import { TextBox } from '@syncfusion/ej2-inputs';

/**
 * A Syncfusion TextBox with a floating label.
 *
 * It uses the core TextBox: the wrapper component clears a module-level map in `@syncfusion/ej2-inputs` when it is
 * destroyed, after which the MutationObservers of every other input throw on each DOM change.
 * `value` is the starting value; the box keeps its own value afterwards and reports edits through `change`.
 */
const props = defineProps<{ label: string; value: string; multiline?: boolean; type?: string }>();
const emit = defineEmits<{ (e: 'change', value: string): void }>();

const host = ref<HTMLElement | null>(null);
let box: TextBox | null = null;

onMounted(() => {
  const report = (e: { value?: string }): void => emit('change', String(e.value ?? ''));
  box = new TextBox({
    placeholder: props.label,
    // 'Always': the fields open filled, so an 'Auto' label would animate up as the dialog appears.
    floatLabelType: 'Always',
    value: props.value,
    multiline: !!props.multiline,
    input: report,
    change: report
  });
  box.appendTo(host.value as HTMLElement);
});

onBeforeUnmount(() => {
  if (box) { box.destroy(); }
  box = null;
});
</script>

<template>
  <div class="sc-field">
    <textarea v-if="multiline" ref="host" />
    <input v-else ref="host" :type="type || 'text'">
  </div>
</template>
