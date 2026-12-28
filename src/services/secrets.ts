import { WorkflowDefinition, WorkflowStep } from '@syncfusion/ej2-workflow-designer';

/**
 * Same rule the Workflow Designer uses to redact its own execution log: a property name that is, or ends with,
 * one of these words (ignoring case and separators) holds a secret.
 */
const SECRET_WORDS: string[] = ['password', 'passwd', 'token', 'apikey', 'secret', 'authorization', 'credential', 'authref',
    'cookie', 'privatekey', 'signature', 'clientsecret', 'accesstoken', 'refreshtoken'];

export function isSecretKey(key: string): boolean {
    const normalized: string = key.toLowerCase().replace(/[^a-z0-9]/g, '');
    return SECRET_WORDS.some((word: string) => normalized === word
        || (normalized.length > word.length && normalized.substring(normalized.length - word.length) === word));
}

/** A copy of `value` with the value of every secret-looking property replaced by [REDACTED]. */
export function redactSecrets(value: unknown): unknown {
    if (Array.isArray(value)) {
        return value.map((item: unknown) => redactSecrets(item));
    }
    if (value && typeof value === 'object') {
        const result: { [key: string]: unknown } = {};
        Object.keys(value as { [key: string]: unknown }).forEach((key: string) => {
            result[key] = isSecretKey(key) ? '[REDACTED]' : redactSecrets((value as { [key: string]: unknown })[key]);
        });
        return result;
    }
    return value;
}

/** Formats a value for display: indented JSON, secrets redacted, long values cut. */
export function prettyJson(value: unknown, limit: number = 6000): string {
    const text: string | undefined = JSON.stringify(redactSecrets(value), null, 2);
    if (text === undefined) {
        return '';
    }
    return text.length > limit ? text.slice(0, limit) + '\n… (shortened)' : text;
}

/**
 * A copy of a workflow with the named custom-step fields emptied, so a token typed into a step's Properties
 * is never written to storage. `sensitive` maps a custom step id to the field keys to clear.
 */
export function stripSensitiveFields(definition: WorkflowDefinition, sensitive: { [customStepId: string]: string[] }): WorkflowDefinition {
    const copy: WorkflowDefinition = JSON.parse(JSON.stringify(definition));
    copy.workflowSteps.forEach((step: WorkflowStep) => {
        const keys: string[] = (step.customStepId && sensitive[step.customStepId]) || [];
        const props: { [key: string]: unknown } | undefined = step.props as { [key: string]: unknown } | undefined;
        if (props) {
            keys.forEach((key: string) => { if (key in props) { props[key] = ''; } });
        }
    });
    return copy;
}
