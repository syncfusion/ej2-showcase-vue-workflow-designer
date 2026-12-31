<script setup lang="ts">
import { nextTick, onBeforeUnmount, onMounted, ref, watch } from 'vue';
import { ButtonComponent as EjsButton } from '@syncfusion/ej2-vue-buttons';
import { Tab } from '@syncfusion/ej2-navigations';
import AppDialog from '../../components/Dialog/AppDialog.vue';
import { backendJson } from '../../services/backend';
import { notify } from '../../services/feedback';
import { Engineer, TEAMS, initials } from './dialog-data';

/** View Engineers: read-only, one Syncfusion Tab per product team. */
const emit = defineEmits<{ (e: 'close'): void }>();
const lists = ref<Engineer[][] | null>(null);
const tabHost = ref<HTMLElement | null>(null);
const panels = ref<HTMLElement[]>([]);
let active = true;
let tab: Tab | null = null;

const header = (team: string, list: Engineer[]): { text: string } => ({ text: `${team} (${list.filter((e: Engineer) => e.isAvailable).length}/${list.length})` });

onMounted(() => {
  Promise.all(TEAMS.map((t: string) => backendJson<Engineer[]>('/api/engineers?team=' + encodeURIComponent(t))))
    .then((result: Engineer[][]) => { if (active) { lists.value = result.map((l: Engineer[] | null) => Array.isArray(l) ? l : []); } })
    .catch((e: Error) => { notify('error', 'Backend unavailable', e.message); if (active) { emit('close'); } });
});

// The panels are Vue-rendered elements handed to the core Tab, which moves them into its own content area.
watch(lists, async (value: Engineer[][] | null) => {
  if (!value) { return; }
  await nextTick();
  if (!active || !tabHost.value) { return; }
  tab = new Tab({ selectedItem: 1, items: TEAMS.map((t: string, i: number) => ({ header: header(t, value[i]), content: panels.value[i] })) });
  tab.appendTo(tabHost.value);
});

onBeforeUnmount(() => {
  active = false;
  if (tab) { tab.destroy(); tab = null; }
});
</script>

<template>
  <AppDialog v-if="lists" title="Engineers by team" width="640px" @close="emit('close')">
    <div class="sc-form">
      <p class="sc-note">Availability as the workflow sees it. Assigned engineers are not offered new tickets.</p>
      <div class="team-tabs">
        <div ref="tabHost" />
        <div class="eng-panels" hidden>
          <div v-for="(t, i) in TEAMS" :key="t" ref="panels" class="eng-list">
            <p v-if="!lists[i].length" class="sc-note">No engineers in this team.</p>
            <div v-for="e in lists[i]" :key="e.id" :class="['eng-row', { 'is-busy': !e.isAvailable }]">
              <span class="sc-avatar" aria-hidden="true">{{ initials(e.engineerName) }}</span>
              <span class="eng-text"><b>{{ e.engineerName }}</b><small>{{ [e.skillLevel, e.expertise].filter((v) => !!v).join(' · ') }}</small></span>
              <span :class="['chip', e.isAvailable ? 'chip-ok' : 'chip-err']">{{ e.isAvailable ? 'Available' : 'Assigned' }}</span>
            </div>
          </div>
        </div>
      </div>
    </div>
    <template #footer><EjsButton content="Close" :isPrimary="true" @click="emit('close')" /></template>
  </AppDialog>
</template>
