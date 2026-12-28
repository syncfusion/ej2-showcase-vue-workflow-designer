import { isSecretKey, redactSecrets, stripSensitiveFields } from '../src/services/secrets';
import {
  saveWorkflow, loadWorkflow, saveDraft, loadDraft, clearDraft, isGeneratedId, newGeneratedId, isScratchId, newScratchId,
  saveProject, projectNameTaken, loadRuns, saveRun, RunRecord
} from '../src/services/store';
import { jsonObjectFrom, present, aiFieldsFrom } from '../src/templates/ai-answer';
import { SAMPLE_CONFIG } from '../src/services/sample-config';
import { statusTone, formatDuration } from '../src/components/Monitor/monitor-format';
import { buildGuard } from '../src/router';

describe('secrets', () => {
  it('detects secret keys', () => {
    expect(isSecretKey('token')).toBe(true);
    expect(isSecretKey('apiKey')).toBe(true);
    expect(isSecretKey('title')).toBe(false);
  });
  it('redacts nested secrets', () => {
    const out = redactSecrets({ a: 1, token: 'abc', n: { apiKey: 'k', ok: 'v' } }) as any;
    expect(JSON.stringify(out)).not.toContain('abc');
    expect(JSON.stringify(out)).not.toContain('"k"');
    expect(out.n.ok).toBe('v');
  });
  it('strips sensitive custom step fields', () => {
    const def: any = { workflowSteps: [{ id: 's', stepType: 'Custom', customStepId: 'c', props: { token: 'secret', keep: 1 } }] };
    const out = stripSensitiveFields(def, { c: ['token'] });
    expect(JSON.stringify(out)).not.toContain('secret');
  });
});

describe('store', () => {
  beforeEach(() => localStorage.clear());
  it('saves and loads a workflow without leaking into other ids', () => {
    saveWorkflow('a', '{"x":1}');
    expect(loadWorkflow('a')).toBe('{"x":1}');
    expect(loadWorkflow('b')).toBeNull();
  });
  it('round-trips drafts', () => {
    saveDraft('a', { json: 'j', baseline: 'b' });
    expect(loadDraft('a')).toEqual({ json: 'j', baseline: 'b' });
    clearDraft('a');
    expect(loadDraft('a')).toBeUndefined();
  });
  it('creates generated and scratch ids', () => {
    expect(isGeneratedId(newGeneratedId())).toBe(true);
    expect(isScratchId(newScratchId())).toBe(true);
    expect(isGeneratedId('support')).toBe(false);
  });
  it('detects taken project names', () => {
    saveProject('scratch-1', 'Mine');
    expect(projectNameTaken('Mine', 'scratch-2')).toBe(true);
    expect(projectNameTaken('Mine', 'scratch-1')).toBe(false);
  });
  it('saves runs', () => {
    const run = { id: 'r1', workflowId: 'w', workflowName: 'W', status: 'Completed', startedAt: '', steps: [] } as unknown as RunRecord;
    saveRun(run);
    expect(loadRuns()[0].id).toBe('r1');
  });
  it('ignores malformed stored runs', () => {
    localStorage.setItem('wf-showcase:runs', '{not json');
    expect(Array.isArray(loadRuns())).toBe(true);
  });
});

describe('ai-answer', () => {
  it('parses a JSON object from text', () => {
    expect(jsonObjectFrom('here {"a":1} done')).toEqual({ a: 1 });
    expect(jsonObjectFrom('nothing')).toBeNull();
  });
  it('present', () => {
    expect(present('')).toBe(false);
    expect(present(null)).toBe(false);
    expect(present('x')).toBe(true);
  });
  it('aiFieldsFrom returns null for empty input', () => {
    expect(aiFieldsFrom(undefined, 'k')).toBeNull();
  });
});

describe('config and formatting', () => {
  it('uses a Vue backend URL by default', () => {
    expect(SAMPLE_CONFIG.backendBaseUrl).not.toContain('/react/');
  });
  it('formats', () => {
    expect(formatDuration(500)).toBe('500 ms');
    expect(formatDuration(1500)).toBe('1.5 s');
    expect(statusTone('Failed')).toBe('err');
  });
});

describe('route guard', () => {
  const to = (templateId: string): any => ({ params: { templateId } });
  it('redirects scratch to a new scratch id', () => {
    expect(String(buildGuard(to('scratch')))).toMatch(/^\/build\/scratch-/);
  });
  it('redirects unknown templates home', () => {
    expect(buildGuard(to('nope'))).toBe('/');
  });
  it('redirects a missing generated workflow home', () => {
    expect(buildGuard(to('generated-zzz'))).toBe('/');
  });
});
