<script setup lang="ts">
import { computed } from 'vue';
import { WorkflowStep } from '@syncfusion/ej2-workflow-designer';
import { ICONS, META } from './step-data';

const props = defineProps<{ step: WorkflowStep; state: string; selected: boolean; uid?: number }>();

/** The Support ticket template's step card. */
const meta = computed(() => META[String(props.step.id)] || { label: String(props.step.stepType), tint: '#64748b', icon: 'format', description: 'Workflow operation.' });
const isTrigger = computed(() => props.step.stepType === 'WebhookTrigger');
const iconPath = (name: string): string => ICONS[name] || ICONS.format;
</script>

<template>
  <div
    :class="['support-card', 'support-card--' + state, { 'support-card--selected': selected, 'support-card--trigger': isTrigger }]"
    :style="{ '--support-accent': meta.tint }"
    :aria-current="selected ? 'true' : 'false'"
    role="group"
    :aria-label="`${step.label}, ${meta.label}, ${state}`"
  >
    <span v-if="isTrigger" class="support-trigger-label"><span class="support-trigger-play">▷</span><span>Trigger</span></span>
    <span v-if="state !== 'idle'" :class="['support-state', 'support-state--' + state]">
      <template v-if="state === 'running'"><span class="support-state-spinner" /><span class="support-state-text">Running</span></template>
      <template v-else>
        <svg viewBox="0 0 24 24" class="support-state-icon" aria-hidden="true"><path :d="iconPath(state === 'completed' ? 'status-check' : 'status-cross')" fill="none" stroke="currentColor" stroke-width="2.6" stroke-linecap="round" stroke-linejoin="round" /></svg>
        <span class="support-state-text">{{ state === 'completed' ? 'Completed' : 'Failed' }}</span>
      </template>
    </span>
    <div class="support-card-body">
      <span class="support-card-icon">
        <span v-if="isTrigger" class="support-webhook-logo">
          <svg viewBox="0 0 32 32" class="support-webhook-svg" aria-hidden="true">
            <rect x="1" y="1" width="30" height="30" rx="9" fill="#ff4f12" />
            <path d="M9 8.5h14v15H9v-15Zm4 4v7h6v-7h-6Zm0 7 3 3 3-3h-6Z" fill="#ffffff" />
          </svg>
        </span>
        <svg v-else viewBox="0 0 24 24" class="support-card-icon-svg" aria-hidden="true"><path :d="iconPath(meta.icon)" fill="currentColor" /></svg>
      </span>
      <div class="support-card-copy">
        <div class="support-card-name">{{ step.label }}</div>
        <div class="support-card-desc">{{ meta.description }}</div>
      </div>
    </div>
    <span class="support-card-notch" />
  </div>
</template>
