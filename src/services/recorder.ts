import {
    WorkflowDesigner, WorkflowStep, WorkflowExecutionStepStartedEventArgs, WorkflowExecutionStepCompletedEventArgs,
    WorkflowExecutionStepFailedEventArgs, WorkflowExecutionCompletedEventArgs, WorkflowExecutionResult, WorkflowExecutionError
} from '@syncfusion/ej2-workflow-designer';
import { SAMPLE_CONFIG } from './sample-config';
import { saveRun, RunRecord, RunStep } from './store';
import { prettyJson } from './secrets';

/** Sends one prompt to the AI service (the same endpoint as AI Assist). Resolves null when none is configured. */
export function askAi(systemPrompt: string, prompt: string): Promise<string | null> {
    if (!SAMPLE_CONFIG.aiAssistUrl) {
        return Promise.resolve(null);
    }
    return fetch(SAMPLE_CONFIG.aiAssistUrl, {
        method: 'POST', headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ systemPrompt: systemPrompt, prompt: prompt, outputFormat: 'Text' })
    }).then((response: Response) => response.ok ? response.json() : null)
        .then((body: { text?: string; content?: unknown } | null) => body ? String(body.text || body.content || '') || null : null)
        .catch(() => null);
}

export interface RecorderContext {
    /** The id of the workflow being run (a template id, or `generated`). */
    workflowId(): string;
    /** The name in the Workflow Designer's own name editor. */
    workflowName(): string;
    /** Rewrites a step error into a message that says what to do. */
    describeError(step: WorkflowStep, error: WorkflowExecutionError): string;
    /** Called for every failed step, with the message to show. */
    onStepFailed(step: WorkflowStep, message: string): void;
    onSaved(run: RunRecord): void;
}

/**
 * Records every run of the designer for Monitor, from the public execution events. It uses addEventListener,
 * so it does not replace any handler the application assigns to the same events.
 * Step output is stored as formatted JSON with secret-looking properties redacted.
 */
export class RunRecorder {
    private current: RunRecord | null = null;
    private readonly stepStart: { [id: string]: number } = {};

    constructor(designer: WorkflowDesigner, private readonly context: RecorderContext) {
        designer.addEventListener('executionStarted', (): void => this.start());
        designer.addEventListener('executionStepStarted', (args: WorkflowExecutionStepStartedEventArgs): void => { this.stepStart[String(args.step.id)] = Date.now(); });
        designer.addEventListener('executionStepCompleted', (args: WorkflowExecutionStepCompletedEventArgs): void => this.completed(args));
        designer.addEventListener('executionStepFailed', (args: WorkflowExecutionStepFailedEventArgs): void => this.failed(args));
        designer.addEventListener('executionCompleted', (args: WorkflowExecutionCompletedEventArgs): void => this.finish(args.result));
    }

    private start(): void {
        this.current = {
            id: 'RUN-' + Date.now().toString(36).toUpperCase(), workflowId: this.context.workflowId(), workflowName: this.context.workflowName(),
            startedAt: new Date().toISOString(), status: 'Running', steps: []
        };
    }

    private elapsed(step: { id: string }): number {
        return Math.max(0, Date.now() - (this.stepStart[String(step.id)] || Date.now()));
    }

    private completed(args: WorkflowExecutionStepCompletedEventArgs): void {
        if (!this.current) {
            return;
        }
        const step = { id: String(args.step.id), name: args.step.label, stepType: String(args.step.stepType) };
        const output: string = prettyJson(args.response);
        if (!this.current.trigger && /Trigger$/.test(step.stepType)) {
            this.current.trigger = { stepId: step.id, name: step.name || step.id, stepType: step.stepType, input: output };
        }
        this.current.steps.push({ id: step.id, name: step.name || step.id, stepType: step.stepType, status: 'completed', output: output, error: '', ms: this.elapsed(step) });
    }

    private failed(args: WorkflowExecutionStepFailedEventArgs): void {
        const message: string = this.context.describeError(args.step, args.error);
        this.context.onStepFailed(args.step, message);
        if (this.current) {
            const step = { id: String(args.step.id), name: args.step.label, stepType: String(args.step.stepType) };
            this.current.steps.push({ id: step.id, name: step.name || step.id, stepType: step.stepType, status: 'failed', output: '',
                error: (args.error.code ? args.error.code + ': ' : '') + message, ms: this.elapsed(step) });
        }
    }

    private finish(result: WorkflowExecutionResult): void {
        if (!this.current) {
            return;
        }
        const run: RunRecord = this.current;
        this.current = null;
        run.status = result.status;
        run.finishedAt = new Date().toISOString();
        run.durationMs = Date.parse(run.finishedAt) - Date.parse(run.startedAt);
        if (result.error) {
            run.error = { code: String(result.error.code || ''), message: this.context.describeError(
                { id: String(result.error.stepId || ''), stepType: 'Custom' } as WorkflowStep, result.error), stepId: result.error.stepId };
        }
        saveRun(run);
        this.context.onSaved(run);
    }
}

export type { RunStep };
