<script setup lang="ts">
import { RunRecord, RunStep } from '../../services/store';
import StatusChip from './StatusChip.vue';
import ErrorDetails from './ErrorDetails.vue';
import { TYPE_LABELS, formatTime, formatDuration } from './monitor-format';

defineProps<{ run: RunRecord; aiNote: string | null }>();
</script>

<template>
  <div class="run-detail">
    <section class="detail-section">
      <h4>Execution summary</h4>
      <dl class="facts">
        <div style="display: contents"><dt>Run</dt><dd>{{ run.id }}</dd></div>
        <div style="display: contents"><dt>Workflow</dt><dd>{{ run.workflowName }}</dd></div>
        <div style="display: contents"><dt>Status</dt><dd><StatusChip :status="run.status" /></dd></div>
        <div style="display: contents"><dt>Started</dt><dd>{{ formatTime(run.startedAt) }}</dd></div>
        <div style="display: contents"><dt>Completed</dt><dd>{{ formatTime(run.finishedAt) }}</dd></div>
        <div style="display: contents"><dt>Duration</dt><dd>{{ formatDuration(run.durationMs) }}</dd></div>
        <div style="display: contents"><dt>Steps run</dt><dd>{{ (run.steps || []).length }}</dd></div>
      </dl>
    </section>
    <section class="detail-section">
      <h4>Trigger</h4>
      <template v-if="run.trigger">
        <dl class="facts">
          <div style="display: contents"><dt>Step</dt><dd>{{ run.trigger.name }}</dd></div>
          <div style="display: contents"><dt>Type</dt><dd>{{ TYPE_LABELS[run.trigger.stepType] || run.trigger.stepType }}</dd></div>
        </dl>
        <pre class="json">{{ run.trigger.input || 'No output' }}</pre>
      </template>
      <p v-else class="muted">No trigger information was recorded.</p>
    </section>
    <section class="detail-section">
      <h4>Step results</h4>
      <div class="table-wrap">
        <table class="step-table">
          <thead><tr><th scope="col">Step</th><th scope="col">Type</th><th scope="col">Result</th><th scope="col">Time</th><th scope="col">Output</th></tr></thead>
          <tbody>
            <tr v-for="(s, i) in (run.steps || [])" :key="s.id + i">
              <td><strong>{{ s.name }}</strong></td>
              <td>{{ TYPE_LABELS[s.stepType] || s.stepType }}</td>
              <td><StatusChip :status="s.status === 'completed' ? 'Completed' : 'Failed'" /></td>
              <td>{{ formatDuration(s.ms) }}</td>
              <td><pre class="json">{{ (s as RunStep).error || (s as RunStep).output || 'No output' }}</pre></td>
            </tr>
          </tbody>
        </table>
      </div>
    </section>
    <ErrorDetails v-if="run.error" :run="run" :aiNote="aiNote" />
  </div>
</template>
