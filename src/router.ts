import { createRouter, createWebHashHistory, RouteLocationNormalized, RouteRecordRaw } from 'vue-router';
import { findTemplate } from './templates';
import { isGeneratedId, loadDraft, loadWorkflow, newScratchId } from './services/store';
import HomePage from './pages/HomePage.vue';
import BuildPage from './pages/BuildPage.vue';
import MonitorPage from './pages/MonitorPage.vue';

/** A workflow view. "Create from scratch" opens a fresh project; an unknown template, or a generated workflow that does not exist, goes home. */
export function buildGuard(to: RouteLocationNormalized): true | string {
  const templateId = String(to.params.templateId || '');
  if (templateId === 'scratch') { return '/build/' + newScratchId(); }
  const missingGenerated = !!templateId && isGeneratedId(templateId) && !(loadDraft(templateId) || loadWorkflow(templateId));
  return !findTemplate(templateId) || missingGenerated ? '/' : true;
}

export const routes: RouteRecordRaw[] = [
  { path: '/', component: HomePage },
  { path: '/build/:templateId', component: BuildPage, beforeEnter: buildGuard },
  { path: '/monitor', component: MonitorPage },
  { path: '/monitor/:runId', component: MonitorPage },
  { path: '/:pathMatch(.*)*', redirect: '/' }
];

export default createRouter({ history: createWebHashHistory(), routes });
