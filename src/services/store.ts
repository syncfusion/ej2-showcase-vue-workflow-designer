/**
 * Browser storage for the showcase. A real application keeps workflows and runs on its server;
 * the showcase keeps them in this browser only, and works (without history) when storage is blocked.
 */

export interface RunStep {
    id: string;
    name: string;
    stepType: string;
    status: 'completed' | 'failed';
    /** Formatted JSON with secrets redacted, or the error text. */
    output: string;
    error: string;
    ms: number;
}

export interface RunRecord {
    id: string;
    workflowId: string;
    /** The name shown in the Workflow Designer's own name editor when the run started. */
    workflowName: string;
    startedAt: string;
    finishedAt?: string;
    durationMs?: number;
    status: string;
    trigger?: { stepId: string; name: string; stepType: string; input: string };
    steps: RunStep[];
    error?: { code: string; message: string; stepId?: string };
}

const PREFIX: string = 'wf-showcase:';
const MAX_RUNS: number = 50;
const memory: { [key: string]: string } = {};

function read(key: string): string | null {
    try {
        return window.localStorage.getItem(PREFIX + key);
    } catch (e) {
        return Object.prototype.hasOwnProperty.call(memory, key) ? memory[key] : null;
    }
}

function write(key: string, value: string): void {
    try {
        window.localStorage.setItem(PREFIX + key, value);
    } catch (e) {
        memory[key] = value;
    }
}

export function loadRuns(): RunRecord[] {
    try {
        const raw: string | null = read('runs');
        return raw ? JSON.parse(raw) as RunRecord[] : [];
    } catch (e) {
        return [];
    }
}

export function saveRun(run: RunRecord): void {
    write('runs', JSON.stringify([run].concat(loadRuns()).slice(0, MAX_RUNS)));
}

/** The user's saved copy of a workflow, or null. Secrets are removed before it is saved. */
export function loadWorkflow(id: string): string | null {
    return read('workflow:' + id) || null;
}

export function saveWorkflow(id: string, json: string): void {
    write('workflow:' + id, json);
}

export function clearSavedWorkflow(id: string): void {
    try {
        window.localStorage.removeItem(PREFIX + 'workflow:' + id);
    } catch (e) {
        // Storage can be unavailable; clear the in-memory fallback either way.
    } finally {
        delete memory['workflow:' + id];
    }
}

/**
 * Unsaved edits, kept in memory only while the page is open, so leaving a workflow for the gallery and coming
 * back does not lose them. They are never written to storage, so a token typed into a step stays out of it.
 */
export interface Draft { json: string; baseline: string; }
const drafts: { [id: string]: Draft } = {};

export function loadDraft(id: string): Draft | undefined {
    return drafts[id];
}

export function saveDraft(id: string, draft: Draft): void {
    drafts[id] = draft;
}

export function clearDraft(id: string): void {
    delete drafts[id];
}

export function clearAll(): void {
    Object.keys(drafts).forEach((id: string) => { delete drafts[id]; });
    try {
        Object.keys(window.localStorage).filter((k: string) => k.indexOf(PREFIX) === 0).forEach((k: string) => window.localStorage.removeItem(k));
    } catch (e) {
        Object.keys(memory).forEach((k: string) => { delete memory[k]; });
    }
}

/** Workflows AI Assist generated. Each generation gets its own id, so each one has its own card on the home page. */
export const isGeneratedId = (id: string): boolean => id === 'generated' || id.indexOf('generated-') === 0;

export function newGeneratedId(): string {
  return 'generated-' + Date.now().toString(36) + Math.random().toString(36).slice(2, 6);
}

/** What each generated workflow looked like when generated; "Reset Workflow" returns to it. */
const generatedOriginals: { [id: string]: string } = {};

export function getGeneratedOriginal(id: string): string {
  return generatedOriginals[id] || '';
}

export function setGeneratedOriginal(id: string, json: string): void {
  generatedOriginals[id] = json;
}

export function removeGeneratedWorkflow(id: string): void {
  clearSavedWorkflow(id);
  clearDraft(id);
  delete generatedOriginals[id];
}

/** Ids of the generated workflows that have unsaved edits in this session or a saved copy, oldest first. */
export function listGeneratedIds(): string[] {
  const ids: string[] = Object.keys(drafts).filter(isGeneratedId);
  try {
    Object.keys(window.localStorage).forEach((k: string) => {
      const key = k.indexOf(PREFIX + 'workflow:') === 0 ? k.slice((PREFIX + 'workflow:').length) : '';
      if (key && isGeneratedId(key) && ids.indexOf(key) < 0) { ids.push(key); }
    });
  } catch (e) {
    Object.keys(memory).forEach((k: string) => {
      const key = k.indexOf('workflow:') === 0 ? k.slice('workflow:'.length) : '';
      if (key && isGeneratedId(key) && ids.indexOf(key) < 0) { ids.push(key); }
    });
  }
  return ids.sort();
}

/** Projects started from scratch. A project is listed on the home page only once it has been saved. */
export interface Project { id: string; name: string; savedAt: string; }

export const isScratchId = (id: string): boolean => id.indexOf('scratch-') === 0;

export function newScratchId(): string {
  return 'scratch-' + Date.now().toString(36) + Math.random().toString(36).slice(2, 6);
}

export function loadProjects(): Project[] {
  try {
    const raw = read('projects');
    return raw ? JSON.parse(raw) as Project[] : [];
  } catch (e) {
    return [];
  }
}

/** True when another saved project already uses this name (case-insensitive). */
export function projectNameTaken(name: string, exceptId: string): boolean {
  const n = name.trim().toLowerCase();
  return loadProjects().some((p: Project) => p.id !== exceptId && p.name.trim().toLowerCase() === n);
}

export function saveProject(id: string, name: string): void {
  const entry: Project = { id, name, savedAt: new Date().toISOString() };
  const all = loadProjects();
  const known = all.some((p: Project) => p.id === id);
  write('projects', JSON.stringify(known ? all.map((p: Project) => (p.id === id ? entry : p)) : all.concat([entry])));
}

export function removeProject(id: string): void {
  write('projects', JSON.stringify(loadProjects().filter((p: Project) => p.id !== id)));
  clearSavedWorkflow(id);
  clearDraft(id);
}
