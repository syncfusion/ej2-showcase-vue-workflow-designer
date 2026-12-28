<script setup lang="ts">
import { computed } from 'vue';
import { WorkflowStep } from '@syncfusion/ej2-workflow-designer';
import { NODE_ICON_PATHS, NODE_VISUALS, NodeVisual } from './step-data';

const props = defineProps<{ step: WorkflowStep; state: string; selected: boolean; uid?: number }>();

/** The Inventory template's step card. */
const visual = computed<NodeVisual>(() => NODE_VISUALS[String(props.step.id)] ||
  { eyebrow: String(props.step.stepType), accent: '#64748b', soft: '#f1f5f9', shape: 'round', icon: 'database', shortName: props.step.label || String(props.step.id) });
const iconPath = (name: string): string => NODE_ICON_PATHS[name] || NODE_ICON_PATHS.database;
const resultName = computed(() => (props.state === 'completed' ? 'check' : 'cross'));
</script>

<template>
  <div
    :class="['inv-node', 'inv-node--' + visual.shape, 'inv-node--' + state, { 'inv-node--selected': selected }]"
    :style="{ '--node-accent': visual.accent, '--node-soft': visual.soft }"
    :aria-current="selected ? 'true' : 'false'"
    :aria-label="`${visual.shortName}, ${visual.eyebrow}, ${state}`"
  >
    <div class="inv-node-shape">
      <span class="inv-node-icon"><svg class="inv-node-svg" viewBox="0 0 24 24" aria-hidden="true" focusable="false"><path :d="iconPath(visual.icon)" fill="currentColor" /></svg></span>
      <span v-if="state === 'running'" class="inv-run-orbit" aria-label="Running"><i /></span>
      <span v-else-if="state === 'completed' || state === 'failed'" :class="['inv-result', 'inv-result--' + (state === 'completed' ? 'success' : 'failed')]" :aria-label="state === 'completed' ? 'Completed' : 'Failed'">
        <svg class="inv-node-svg" viewBox="0 0 24 24" aria-hidden="true" focusable="false"><path :d="iconPath(resultName)" fill="currentColor" /></svg>
      </span>
    </div>
    <div class="inv-node-copy">
      <div class="inv-node-type">{{ visual.eyebrow }}</div>
      <div class="inv-node-name">{{ visual.shortName }}</div>
    </div>
  </div>
</template>
