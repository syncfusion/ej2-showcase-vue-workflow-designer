<script setup lang="ts">
import { computed, ref } from 'vue';
import { useRouter } from 'vue-router';
import { ButtonComponent as EjsButton } from '@syncfusion/ej2-vue-buttons';
import { TEMPLATES } from '../../templates';
import { loadDraft, loadWorkflow, loadProjects, removeProject, removeGeneratedWorkflow, listGeneratedIds, Project } from '../../services/store';
import { confirmDialog } from '../../services/feedback';
import { filterTemplates } from './filter';
import TemplateIcon from './TemplateIcon.vue';
import TemplateCard from './TemplateCard.vue';
import HeroWorkflow from './HeroWorkflow.vue';

/** The home page: the ready-made templates, and the user's own workflows. */
const router = useRouter();
const query = ref('');
const revision = ref(0);

const remove = async (id: string, name: string, discard: (id: string) => void): Promise<void> => {
  if (await confirmDialog('Delete workflow', 'Delete “' + name + '”? This cannot be undone.', 'Delete')) {
    discard(id);
    revision.value++;
  }
};

const generatedName = (id: string): string => {
  const draft = loadDraft(id);
  const json = draft ? draft.json : loadWorkflow(id);
  try {
    const name = JSON.parse(json || '{}').name;
    return typeof name === 'string' && name.trim() ? name.trim() : 'Generated workflow';
  } catch (e) {
    return 'Generated workflow';
  }
};

const generated = computed(() => {
  void revision.value;
  return listGeneratedIds().filter((id: string) => !!(loadDraft(id) || loadWorkflow(id))).map((id: string) => ({ id, name: generatedName(id) }));
});
const projects = computed<Project[]>(() => {
  void revision.value;
  return loadProjects().filter((p: Project) => !!loadWorkflow(p.id));
});
const shown = computed(() => filterTemplates(TEMPLATES, query.value));
</script>

<template>
  <div class="home-page">
    <HeroWorkflow />
    <div class="home">
      <section class="gallery" aria-labelledby="gallery-title">
        <div class="gallery-head">
          <h2 id="gallery-title">Templates</h2>
          <p class="gallery-sub">Start with a prebuilt workflow and adapt it to your process.</p>
        </div>
        <div class="gallery-search">
          <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" aria-hidden="true"><circle cx="11" cy="11" r="6.5" /><path d="m16 16 4.5 4.5" /></svg>
          <input v-model="query" type="search" placeholder="Search templates..." aria-label="Search templates">
        </div>
        <div class="gallery-grid">
          <TemplateCard v-for="t in shown" :key="t.id" :id="t.id" :title="t.title" :description="t.fix" :badge="t.tags.indexOf('AI') >= 0 ? 'AI-powered' : t.team" action="Open template" />
          <p v-if="shown.length === 0" class="gallery-empty" role="status">No templates match “{{ query }}”.</p>
        </div>
      </section>
      <section class="gallery" aria-labelledby="own-title">
        <div class="gallery-head">
          <h2 id="own-title">Your workflows</h2>
          <p class="gallery-sub">Create a new workflow or continue working on a saved one.</p>
        </div>
        <div class="gallery-grid">
          <article class="gallery-card gallery-card--blank">
            <div class="card-top"><span class="card-icon card-icon--blank" aria-hidden="true"><TemplateIcon id="blank" /></span></div>
            <h3 class="card-title">Create from scratch</h3>
            <p class="card-text">Build a workflow on an empty canvas.</p>
            <div class="card-actions"><EjsButton :isPrimary="true" content="Create" iconCss="e-icons e-plus" aria-label="Create workflow from scratch" @click="router.push('/build/scratch')" /></div>
          </article>
          <TemplateCard v-for="p in projects" :key="p.id" :id="p.id" icon="project" :title="p.name" meta="Edited recently" action="Open" :deletable="true" @delete="remove(p.id, p.name, removeProject)" />
          <TemplateCard v-for="g in generated" :key="g.id" :id="g.id" icon="generated" :title="g.name" meta="Edited recently" action="Open" :deletable="true" @delete="remove(g.id, g.name, removeGeneratedWorkflow)" />
        </div>
      </section>
    </div>
  </div>
</template>
