<script setup lang="ts">
import { computed, nextTick, onBeforeUnmount, onMounted, ref } from 'vue';
import { useRoute, useRouter } from 'vue-router';
import { Accordion } from '@syncfusion/ej2-navigations';
import { ButtonComponent as EjsButton } from '@syncfusion/ej2-vue-buttons';
import { askAi } from '../../services/recorder';
import { loadRuns, RunRecord } from '../../services/store';
import RunDetails from './RunDetails.vue';
import StatusChip from './StatusChip.vue';
import { formatTime, formatDuration } from './monitor-format';

/** Monitor: every recorded run, one open at a time. */
const route = useRoute();
const router = useRouter();
const runs = ref<RunRecord[]>(loadRuns());
const aiNote = ref<string | null>(null);
let active = true;
const accordionHost = ref<HTMLElement | null>(null);
const headers = ref<HTMLElement[]>([]);
const details = ref<HTMLElement[]>([]);
let accordion: Accordion | null = null;

const firstFailed = computed(() => runs.value.filter((r: RunRecord) => r.error)[0]);
const runId = computed(() => String(route.params.runId || ''));
const completed = computed(() => runs.value.filter((r: RunRecord) => r.status === 'Completed').length);

onMounted(async () => {
  await nextTick();
  if (active && accordionHost.value) {
    accordion = new Accordion({
      expandMode: 'Single',
      items: runs.value.map((run: RunRecord, i: number) => ({ header: headers.value[i], content: details.value[i], expanded: run.id === runId.value }))
    });
    accordion.appendTo(accordionHost.value);
  }
  const failed = firstFailed.value;
  if (!failed) { return; }
  askAi('You explain automation failures to non-technical people in 2 short sentences.', 'Explain this failure: ' + JSON.stringify(failed.error))
    .then((text: string | null) => { if (active) { aiNote.value = text; } });
});
onBeforeUnmount(() => {
  active = false;
  if (accordion) { accordion.destroy(); accordion = null; }
});
</script>

<template>
  <div v-if="!runs.length" class="section">
    <h1 class="page-title">Monitor</h1>
    <div class="empty-state">
      <h2>No runs yet</h2>
      <p>Open a workflow from the gallery and run it to see its executions here.</p>
      <EjsButton content="Template gallery" :isPrimary="true" @click="router.push('/')" />
    </div>
  </div>
  <div v-else class="section">
    <h1 class="page-title">Monitor</h1>
    <div class="stats">
      <div class="stat"><span>Runs</span><b>{{ runs.length }}</b></div>
      <div class="stat"><span>Completed</span><b class="tone-ok">{{ completed }}</b></div>
      <div class="stat"><span>Failed or stopped</span><b class="tone-err">{{ runs.length - completed }}</b></div>
    </div>
    <div class="runs">
      <div class="run-head" aria-hidden="true"><span>Run</span><span>Workflow</span><span>Started</span><span>Duration</span><span>Status</span></div>
      <div class="runs-accordion">
        <!-- One execution is open at a time; its result is the child content of its own row. -->
        <div ref="accordionHost" />
      </div>
    </div>
    <!-- Row headers and details are Vue-rendered elements handed to the core Accordion, which moves them into its panels. -->
    <div v-for="run in runs" :key="run.id">
      <div ref="headers" class="run-row">
        <span class="run-id">{{ run.id }}</span>
        <span class="run-wf" :title="run.workflowName">{{ run.workflowName }}</span>
        <span class="run-when">{{ formatTime(run.startedAt) }}</span>
        <span class="run-duration">{{ formatDuration(run.durationMs) }}</span>
        <span class="run-status"><StatusChip :status="run.status" /></span>
      </div>
      <div ref="details">
        <RunDetails :run="run" :aiNote="firstFailed && firstFailed.id === run.id ? aiNote : null" />
      </div>
    </div>
  </div>
</template>
