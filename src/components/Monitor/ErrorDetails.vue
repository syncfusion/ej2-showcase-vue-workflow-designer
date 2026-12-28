<script setup lang="ts">
import { computed, ref } from 'vue';
import { useRouter } from 'vue-router';
import { WorkflowDefinition } from '@syncfusion/ej2-workflow-designer';
import { ButtonComponent as EjsButton } from '@syncfusion/ej2-vue-buttons';
import { findTemplate } from '../../templates';
import { diagnose } from '../../services/diagnose';
import { loadWorkflow, saveWorkflow, clearDraft, isGeneratedId, RunRecord, RunStep } from '../../services/store';
import { notify } from '../../services/feedback';

const props = defineProps<{ run: RunRecord; aiNote: string | null }>();
const router = useRouter();
const applied = ref(false);

const error = computed(() => props.run.error as { code: string; message: string; stepId?: string });
const failedStep = computed(() => (props.run.steps || []).filter((s: RunStep) => s.id === error.value.stepId)[0]);
const real = computed(() => {
  const template = findTemplate(props.run.workflowId);
  return template && !isGeneratedId(template.id) && template.id.indexOf('scratch-') !== 0 ? template : null;
});
const definition = computed((): WorkflowDefinition | null => {
  if (!real.value) { return null; }
  const saved = loadWorkflow(real.value.id);
  return saved ? JSON.parse(saved) as WorkflowDefinition : real.value.workflow();
});
const fix = computed(() => (real.value && definition.value ? diagnose(props.run, definition.value).fix : null));

const apply = (): void => {
  if (!real.value || !definition.value || !fix.value) { return; }
  saveWorkflow(real.value.id, JSON.stringify(fix.value.apply(definition.value)));
  clearDraft(real.value.id);
  applied.value = true;
  notify('success', 'Fix saved', 'The fix is saved to this workflow. Open it and run again.');
};
</script>

<template>
  <section class="detail-section is-error">
    <h4>Error details</h4>
    <dl class="facts">
      <div style="display: contents"><dt>Code</dt><dd>{{ error.code || '—' }}</dd></div>
      <div style="display: contents"><dt>Step</dt><dd>{{ failedStep ? failedStep.name : (error.stepId || '—') }}</dd></div>
      <div style="display: contents"><dt>Message</dt><dd>{{ error.message }}</dd></div>
    </dl>
    <div v-if="real && definition && fix" class="suggest">
      <strong>Suggested fix</strong>
      <ul><li v-for="line in fix.description" :key="line">{{ line }}</li></ul>
      <div class="row-actions">
        <EjsButton content="Apply fix" :isPrimary="true" :disabled="applied" @click="apply" />
        <EjsButton content="Open the workflow" @click="router.push('/build/' + real.id)" />
      </div>
    </div>
    <p v-if="aiNote" class="ai-note">{{ aiNote }}</p>
  </section>
</template>
