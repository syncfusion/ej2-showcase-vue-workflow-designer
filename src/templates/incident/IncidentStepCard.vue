<script setup lang="ts">
import { computed } from 'vue';
import { WorkflowStep } from '@syncfusion/ej2-workflow-designer';

const props = defineProps<{ step: WorkflowStep; state: string; selected: boolean; uid: number }>();

const STATE: { [key: string]: string } = { idle: 'Ready', running: 'In progress', completed: 'Completed', failed: 'Needs attention' };
const BRAND: { [key: string]: { label: string; color: string; icon: string } } = {
  intake: { label: 'Incident intake', color: '#2563eb', icon: 'alert' },
  githubApi: { label: 'GitHub API', color: '#111827', icon: 'github' },
  ai: { label: 'AI', color: '#6d5dfc', icon: 'ai' },
  github: { label: 'GitHub action', color: '#111827', icon: 'github' },
  teams: { label: 'Microsoft Teams', color: '#6264a7', icon: 'teams' }
};
const STATUS_PATHS: { [key: string]: string } = { completed: 'M5 12.5l4.5 4.5L19 7.5', failed: 'M6 6l12 12M18 6L6 18', running: 'M12 3a9 9 0 1 0 9 9' };

const id = computed(() => String(props.step.id));
const brand = computed(() => (id.value === 'intake' ? BRAND.intake : id.value === 'source' ? BRAND.githubApi : id.value === 'analyse' ? BRAND.ai : id.value === 'publish' ? BRAND.github : BRAND.teams));
const stepProps = computed(() => (props.step.props || {}) as { [key: string]: unknown });
const missing = computed(() => (id.value === 'publish' && !String(stepProps.value.token || '').trim() ? 'Add your GitHub token in Properties to run this step.' : ''));
const description = computed(() => missing.value || String(((props.step.customProps || {}) as { description?: string }).description || ''));
// A unique gradient id per card: the sample reused one id, which collides once several cards are on the page.
const gradient = computed(() => `wf-ai-${props.uid}`);
const chips = computed((): string[] => {
  const p = stepProps.value;
  if (id.value === 'intake') { return ['Repository issue', 'Customer impact', 'Reproduction']; }
  if (id.value === 'source') { return [String(p.method || 'GET'), 'api.github.com', 'Live data']; }
  if (id.value === 'analyse') { return [String(p.model || 'AI model'), 'JSON output', 'Severity + owner']; }
  if (id.value === 'publish') { return ['Issue', 'Labels', 'Checklist']; }
  return ['Adaptive Card', 'Engineering', 'Outbound'];
});
</script>

<template>
  <div :class="['fbk-card', 'fbk-card--' + state, { 'fbk-card--selected': selected }]" :style="{ '--fbk-tint': brand.color }" :aria-current="selected ? 'true' : 'false'">
    <div class="fbk-header">
      <span class="fbk-tile">
        <svg viewBox="0 0 24 24" class="fbk-tile-svg" aria-hidden="true">
          <path v-if="brand.icon === 'github'" fill="currentColor" d="M12 .8a11.2 11.2 0 0 0-3.54 21.83c.56.1.76-.24.76-.54v-2.17c-3.13.68-3.79-1.33-3.79-1.33-.51-1.3-1.25-1.65-1.25-1.65-1.02-.7.08-.68.08-.68 1.13.08 1.73 1.16 1.73 1.16 1 1.72 2.63 1.22 3.27.94.1-.73.39-1.22.71-1.5-2.5-.28-5.13-1.25-5.13-5.56 0-1.23.44-2.23 1.16-3.02-.12-.28-.5-1.43.11-2.98 0 0 .95-.3 3.08 1.15A10.7 10.7 0 0 1 12 6.08c.95 0 1.9.13 2.8.38 2.14-1.45 3.08-1.15 3.08-1.15.62 1.55.23 2.7.12 2.98.72.79 1.15 1.79 1.15 3.02 0 4.32-2.64 5.27-5.15 5.55.4.35.76 1.04.76 2.1v3.13c0 .3.2.65.77.54A11.2 11.2 0 0 0 12 .8Z" />
          <template v-else-if="brand.icon === 'teams'">
            <path fill="#6264a7" d="M9.6 7.1h8.9c.83 0 1.5.67 1.5 1.5v6.8c0 2.54-2.06 4.6-4.6 4.6h-.2a4.6 4.6 0 0 1-4.6-4.6V8.1c0-.55-.45-1-1-1Z" />
            <path fill="#7b83eb" d="M16.8 5a2.4 2.4 0 1 0 0-4.8 2.4 2.4 0 0 0 0 4.8Zm4.1 1.1a1.9 1.9 0 1 0 0-3.8 1.9 1.9 0 0 0 0 3.8Z" />
            <path fill="#4f52b2" d="M3.1 5.6h8.2c.6 0 1.1.5 1.1 1.1v8.2c0 .6-.5 1.1-1.1 1.1H3.1c-.6 0-1.1-.5-1.1-1.1V6.7c0-.6.5-1.1 1.1-1.1Z" />
            <path fill="#fff" d="M5 8h5v1.3H8.2v4.5H6.8V9.3H5V8Z" />
          </template>
          <template v-else-if="brand.icon === 'ai'">
            <defs>
              <linearGradient :id="gradient" x1="2" y1="3" x2="21" y2="21">
                <stop offset="0%" stop-color="#4e8cff" /><stop offset="52%" stop-color="#745dff" /><stop offset="100%" stop-color="#e06ab5" />
              </linearGradient>
            </defs>
            <path :fill="`url(#${gradient})`" d="M12 1.5c.55 5.67 4.83 9.95 10.5 10.5C16.83 12.55 12.55 16.83 12 22.5 11.45 16.83 7.17 12.55 1.5 12 7.17 11.45 11.45 7.17 12 1.5Z" />
          </template>
          <path v-else fill="currentColor" d="M12 2 1.8 20h20.4L12 2Zm0 5.1 5.9 10.3H6.1L12 7.1Zm-1 3.1v4.1h2v-4.1h-2Zm0 5.2v2h2v-2h-2Z" />
        </svg>
      </span>
      <span class="fbk-kind">{{ brand.label }}</span>
    </div>
    <div class="fbk-name">{{ step.label || id }}</div>
    <div class="fbk-desc">{{ description }}</div>
    <div class="fbk-chips"><span v-for="c in chips" :key="c" class="fbk-chip">{{ c }}</span></div>
    <div class="fbk-footer">
      <span :class="['fbk-dot', 'fbk-dot--' + state]" />
      <span class="fbk-state">{{ STATE[state] || state }}</span>
      <span v-if="STATUS_PATHS[state]" :class="['fbk-status', 'fbk-status--' + state]" role="img" :aria-label="state">
        <svg viewBox="0 0 24 24" class="fbk-status-svg" aria-hidden="true" focusable="false"><path :d="STATUS_PATHS[state]" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" /></svg>
      </span>
    </div>
  </div>
</template>
