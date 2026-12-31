<script setup lang="ts">
import { computed, onBeforeUnmount, onMounted, ref, shallowRef } from 'vue';
import { useRouter } from 'vue-router';
import { WorkflowDesignerComponent as EjsWorkflowDesigner } from '@syncfusion/ej2-vue-workflow-designer';
import {
  WorkflowDesigner, WorkflowDefinition, WorkflowStep, WorkflowExecutionError, WorkflowSelectionChangedEventArgs,
  WorkflowBeforeStepExecuteEventArgs, WorkflowExecutionCompletedEventArgs, WorkflowBeforeRequestSendEventArgs,
  WorkflowCustomStepRequestedEventArgs, WorkflowNotificationRequestedEventArgs
} from '@syncfusion/ej2-workflow-designer';
import { ButtonComponent as EjsButton } from '@syncfusion/ej2-vue-buttons';
import { SAMPLE_CONFIG, AI_SERVER_URL } from '../../services/sample-config';
import { findTemplate, TEMPLATES } from '../../templates';
import { LiveTemplate, TemplateAction } from '../../templates/types';
import { RunRecorder } from '../../services/recorder';
import {
  loadWorkflow, saveWorkflow, clearSavedWorkflow, loadDraft, saveDraft, clearDraft, getGeneratedOriginal, setGeneratedOriginal, isGeneratedId, newGeneratedId,
  isScratchId, projectNameTaken, saveProject
} from '../../services/store';
import { stripSensitiveFields } from '../../services/secrets';
import { looksUnreachable, unreachableMessage } from '../../services/backend';
import { notify, confirmDialog } from '../../services/feedback';
import { useTemplateWebhook } from '../../composables/useTemplateWebhook';
import { useAiOverlay } from '../../composables/useAiOverlay';
import { withAiServer, originalOf, PROMPT_SUGGESTIONS } from './studio-helpers';

interface Session {
  template: LiveTemplate;
  /** The exported workflow when it was opened or last saved; the workflow is "modified" when it differs. */
  baseline: string;
}

/**
 * One Workflow Designer exists at a time. The parent keys this component by the view, so changing the view destroys the previous
 * designer (with its AI Assist panel, overlay and listeners) and creates the next one.
 * - Home: a designer with a hidden surface, only so its built-in AI Assist button and panel can be used.
 * - A template: its own designer, with AI Assist disabled.
 * - Create from scratch, or a workflow AI Assist generated: a designer with AI Assist enabled.
 */
const props = defineProps<{ templateId: string | null }>();
const router = useRouter();
const template: LiveTemplate | null = props.templateId ? findTemplate(props.templateId) || null : null;
const designerRef = shallowRef<{ ej2Instances: WorkflowDesigner } | null>(null);
let session: Session | null = null;
let selectedStepId = '';
const ready = ref(false);
const openAction = shallowRef<TemplateAction | null>(null);
const ai = template ? !!template.aiAssist : true;

const getDesigner = (): WorkflowDesigner | null => (designerRef.value ? designerRef.value.ej2Instances : null);
const connection = useTemplateWebhook(template, getDesigner);
useAiOverlay(ai, ready, () => { const d = getDesigner(); return d ? d.element : null; });

/* ---------------------------------------------------------------- designer properties */

const handlers = (template && template.handlers) || {};
// Only templates customise the step collection. Home, Create from scratch and generated workflows keep the designer's
// defaults, so AI Assist sees the full step catalogue (including every trigger) exactly as in the stock sample.
const stepPaletteSettings = template && TEMPLATES.indexOf(template) >= 0
  ? { customSteps: template.customSteps, visible: true, outputSteps: ['End'] }
  : (template && template.customSteps.length ? { customSteps: template.customSteps } : undefined);
const executionSettings = { stepDelay: template ? template.stepDelay : 350, aiConnectionMode: 'Server' };
const propertyPanelSettings = { openOnStepSelection: false };
const aiAssistSettings = { enabled: ai, server: { url: SAMPLE_CONFIG.aiAssistUrl }, promptSuggestions: PROMPT_SUGGESTIONS };
const getStepDefaults = template && template.getStepDefaults ? template.getStepDefaults : undefined;
// Only templates with their own step cards set a template; with none set the designer draws its default step card.
const stepTemplate = template && template.stepTemplate ? template.stepTemplate((id: string) => id === selectedStepId) : undefined;

const refreshStep = (id: string): void => {
  const d = getDesigner();
  if (template && template.stepTemplate && d) { d.refreshStepTemplate(id); }
};
const onSelectionChanged = (args: WorkflowSelectionChangedEventArgs): void => {
  const previous = selectedStepId;
  const item = args.selectedItem as { stepType?: string; id?: string } | null | undefined;
  selectedStepId = item && item.stepType ? String(item.id) : '';
  [previous, selectedStepId].filter((id, i, all) => id && all.indexOf(id) === i).forEach(refreshStep);
};
const onBeforeStepExecute = (args: WorkflowBeforeStepExecuteEventArgs): void => {
  if (template && template.guardStep) { template.guardStep(args); }
};
const onExecutionCompleted = (args: WorkflowExecutionCompletedEventArgs): void => {
  const error = args.result.error;
  const d = getDesigner();
  if (d && error && error.type === 'Validation') {
    const messages = d.validateWorkflow().messages.filter((m) => m.severity === 'Error').slice(0, 3).map((m) => m.message);
    notify('warning', 'Fix these before running', messages.join(' ') || error.message);
  }
};
const onBeforeRequestSend = (args: WorkflowBeforeRequestSendEventArgs): void => { if (handlers.beforeRequestSend) { handlers.beforeRequestSend(args); } };
const onCustomStepRequested = (args: WorkflowCustomStepRequestedEventArgs): void => { if (handlers.customStepRequested) { handlers.customStepRequested(args); } };
const onNotificationRequested = (args: WorkflowNotificationRequestedEventArgs): void => { if (handlers.notificationRequested) { handlers.notificationRequested(args); } };

/** AI Assist built a workflow on the home page: open it in its own designer, with the gallery hidden. */
const onAiGenerated = (args: { workflow: WorkflowDefinition }): void => {
  if (template) { return; } // AI Assist changed the workflow that is already open
  const d = getDesigner();
  let exported = d ? d.saveWorkflow() : '';
  if (!exported || !JSON.parse(exported).workflowSteps.length) { exported = JSON.stringify(args.workflow); }
  // Every generation is a new workflow with its own id, so it gets its own card instead of replacing an earlier one.
  const id = newGeneratedId();
  setGeneratedOriginal(id, exported);
  saveDraft(id, { json: exported, baseline: exported });
  router.push('/build/' + id);
};

/* ---------------------------------------------------------------- open the workflow once the designer exists */

const onCreated = async (): Promise<void> => {
  const d = getDesigner();
  if (!d) { return; }
  new RunRecorder(d, {
    workflowId: (): string => (template ? template.id : 'generated'),
    workflowName: (): string => {
      try { return String(JSON.parse(d.saveWorkflow()).name || 'Workflow'); } catch (e) { return 'Workflow'; }
    },
    describeError: (step: WorkflowStep, error: WorkflowExecutionError): string => {
      const message = String(error.message || '');
      return template && template.usesBackend && looksUnreachable(message) ? unreachableMessage() : message;
    },
    onStepFailed: (step: WorkflowStep, message: string): void => notify('error', 'Step failed: ' + (step.label || step.id), message),
    onSaved: (): void => undefined
  });
  if (!template) { ready.value = true; return; }
  const draft = loadDraft(template.id);
  const saved = loadWorkflow(template.id);
  if (isGeneratedId(template.id) && !getGeneratedOriginal(template.id)) {
    setGeneratedOriginal(template.id, (draft && draft.baseline) || saved || '');
  }
  let baseline: string | undefined = draft ? draft.baseline : undefined;
  try {
    await d.loadWorkflow(withAiServer(draft ? draft.json : (saved || originalOf(template)), AI_SERVER_URL));
  } catch (error) {
    clearSavedWorkflow(template.id);
    clearDraft(template.id);
    baseline = undefined;
    notify('warning', 'Opened the original', 'Your saved copy could not be loaded, so the original workflow was opened.');
    await d.loadWorkflow(originalOf(template));
  }
  session = { template, baseline: baseline !== undefined ? baseline : d.saveWorkflow() };
  ready.value = true;
};

const warnBeforeUnload = (e: BeforeUnloadEvent): void => {
  const d = getDesigner();
  if (session && d && d.saveWorkflow() !== session.baseline) { e.preventDefault(); }
};
onMounted(() => window.addEventListener('beforeunload', warnBeforeUnload));

/** Remembers unsaved edits in memory when the view is left. The designer is destroyed right after. */
onBeforeUnmount(() => {
  window.removeEventListener('beforeunload', warnBeforeUnload);
  const left = session;
  const d = getDesigner();
  session = null;
  if (!left || !d) { return; }
  try {
    d.stopWorkflow(); // a run never keeps going in the background
    const json = d.saveWorkflow();
    if (isGeneratedId(left.template.id) || json !== left.baseline) {
      saveDraft(left.template.id, { json, baseline: left.baseline });
    } else {
      clearDraft(left.template.id);
    }
  } catch (e) { /* the designer is already gone */ }
});

/* ---------------------------------------------------------------- action bar */

const waiting = computed(() => connection.value !== 'none' && connection.value !== 'connected');
const isScratch = !!template && (template.id === 'scratch' || template.id.indexOf('scratch-') === 0);

const saveChanges = (): void => {
  const s = session;
  const d = getDesigner();
  if (!s || !d) { return; }
  const json = d.saveWorkflow();
  // The built-in name editor's value is part of the export, so a rename is saved with everything else.
  if (isScratchId(s.template.id)) {
    const name = String(JSON.parse(json).name || '').trim() || 'My workflow';
    if (projectNameTaken(name, s.template.id)) {
      notify('error', 'Project name already exists', 'A project named “' + name + '” already exists. Rename this workflow to a unique name and save again.');
      return;
    }
    saveProject(s.template.id, name);
  }
  const clean = stripSensitiveFields(JSON.parse(json), s.template.sensitiveFields);
  saveWorkflow(s.template.id, JSON.stringify(clean));
  clearDraft(s.template.id);
  s.baseline = json;
  const hasSecrets = Object.keys(s.template.sensitiveFields).length > 0;
  notify('success', 'Changes saved', 'Your changes are saved in this browser.' + (hasSecrets ? ' Tokens and API keys are not saved.' : ' API keys are not saved.'));
};

const resetWorkflow = async (): Promise<void> => {
  const s = session;
  const d = getDesigner();
  if (!s || !d) { return; }
  const modified = d.saveWorkflow() !== s.baseline || !!loadWorkflow(s.template.id);
  if (modified) {
    const confirmed = await confirmDialog('Reset workflow', 'Reset this workflow to its original version? Your unsaved and saved changes will be discarded.', 'Reset workflow');
    if (!confirmed) { return; }
  }
  d.stopWorkflow();
  clearSavedWorkflow(s.template.id);
  clearDraft(s.template.id);
  selectedStepId = '';
  await d.loadWorkflow(originalOf(s.template));
  s.baseline = d.saveWorkflow();
  notify('info', 'Workflow reset', 'The workflow is back to its original version.');
};

const runAction = (a: TemplateAction): void => {
  if (a.Dialog) { openAction.value = a; } else if (a.run) { a.run(); }
};
</script>

<template>
  <section id="studio" class="studio" aria-label="Workflow designer">
    <div v-if="template" id="actionbar" class="actionbar" role="toolbar" aria-label="Workflow actions">
      <EjsButton content="Template gallery" iconCss="e-icons e-chevron-left" cssClass="e-flat" title="Back to the template gallery" @click="router.push('/')" />
      <span class="spacer" />
      <template v-if="ready && template.actions && template.actions.length > 0">
        <div class="action-group" role="group" aria-label="Sample data">
          <EjsButton
            v-for="a in template.actions" :key="a.label" :content="a.label" :isPrimary="!!a.primary"
            :disabled="!!a.needsConnection && waiting"
            :title="a.needsConnection && waiting ? 'Waiting for the server connection' : undefined"
            @click="runAction(a)"
          />
        </div>
        <span class="action-divider" aria-hidden="true" />
      </template>
      <div class="action-group" role="group" aria-label="Workflow">
        <EjsButton content="Save Changes" @click="saveChanges" />
        <EjsButton v-if="!isScratch" content="Reset Workflow" cssClass="e-flat" @click="resetWorkflow" />
      </div>
    </div>
    <div id="designer">
      <div class="designer-surface">
        <EjsWorkflowDesigner
          ref="designerRef" width="100%" height="100%"
          :executionSettings="executionSettings" :propertyPanelSettings="propertyPanelSettings"
          :stepPaletteSettings="stepPaletteSettings" :getStepDefaults="getStepDefaults" :stepTemplate="stepTemplate"
          :aiAssistSettings="aiAssistSettings"
          @created="onCreated" @selectionChanged="onSelectionChanged" @beforeStepExecute="onBeforeStepExecute"
          @executionCompleted="onExecutionCompleted" @aiAssistCompleted="onAiGenerated"
          @beforeRequestSend="onBeforeRequestSend" @customStepRequested="onCustomStepRequested" @notificationRequested="onNotificationRequested"
        />
      </div>
    </div>
    <component :is="openAction.Dialog" v-if="openAction && openAction.Dialog" @close="openAction = null" />
  </section>
</template>
