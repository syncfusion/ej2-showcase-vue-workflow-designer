import {
    WorkflowDefinition, WorkflowCustomStepDefinitionModel, WorkflowCustomStepRequestedEventArgs
} from '@syncfusion/ej2-workflow-designer';
import { handleNotify } from '../../services/notify';
import { notify } from '../../services/feedback';
import { LiveTemplate } from '../types';
import { stepTemplateFrom } from '../step-card';
import { aiFieldsFrom, present } from '../ai-answer';
import IncidentStepCard from './IncidentStepCard.vue';

/**
 * AI incident commander, from the "ai-incident-commander" sample.
 *
 * A form takes a GitHub issue and the customer impact; the workflow reads the live issue from GitHub, asks
 * an AI model for a structured incident analysis (severity, owner, actions), creates an incident issue through a
 * custom GitHub step, and posts an Adaptive Card to Microsoft Teams.
 *
 * Adapted for the showcase:
 * - No showcase-level credentials panel. The AI step calls the AI server set in its Properties (serverUrl), and the GitHub token is a field on the custom step, shown in its Properties panel.
 * - The custom step's configured values are fields shown in Properties, and the handler reads their resolved values
 *   from `args.step.props`.
 * - Notify (Teams) is handled by the shared simulated handler: nothing is posted and no webhook URL is needed.
 * - Each AI card gets its own SVG gradient id (the sample reused one id for every card).
 */

const DEFAULT_GITHUB_TARGET: string = 'SatishRaj4377/incident-commander-demo';

const CUSTOM_STEPS: WorkflowCustomStepDefinitionModel[] = [{
    id: 'github-incident',
    label: 'GitHub Incident',
    description: 'Create a structured incident issue in GitHub',
    size: { width: 270, height: 205 },
    fields: [
        { key: 'target', label: 'Target owner/repository', type: 'TextBox', defaultValue: DEFAULT_GITHUB_TARGET, required: true,
            validation: { regex: '^[\\w.-]+/[\\w.-]+$' }, description: 'The repository where incident issues are created.' },
        { key: 'token', label: 'GitHub token (sensitive)', type: 'TextBox', defaultValue: '', required: true, placeholder: 'Paste a fine-grained token',
            description: 'Sensitive. Used only by this step to create the issue. Needs Issues: read and write on the target repository. ' +
                'It is redacted in logs and never saved by the showcase.' },
        { key: 'sourceUrl', label: 'Source issue URL', type: 'TextBox', required: true, defaultValue: '{{$.nodes[\'source\'].response.body.html_url}}' },
        { key: 'aiStepId', label: 'AI step', type: 'TextBox', required: true, defaultValue: 'analyse',
            description: 'The issue title, severity, summary, owner, actions and labels are read from this AI step’s answer, so no fields are needed for them here.' }
    ]
}];

const ORTHOGONAL = { sourcePort: 'output', targetPort: 'input', type: 'Orthogonal', targetDecorator: 'Arrow' };

const FLOW: WorkflowDefinition = {
    schemaVersion: '1.0', id: 'ai-incident-commander', name: 'AI incident commander',
    workflowSteps: [
        { id: 'intake', stepType: 'FormInputTrigger', label: 'Report production incident',
            position: { x: 51.01336606655755, y: 73.45726495726495 }, size: { width: 270, height: 205 },
            customProps: { description: 'Capture the affected repository, issue number, symptoms and customer impact.' },
            props: { formTitle: 'Open-source incident intake', fields: [
                { name: 'owner', type: 'TextBox', label: 'GitHub owner', required: true, defaultValue: 'syncfusion' },
                { name: 'repo', type: 'TextBox', label: 'Repository', required: true, defaultValue: 'ej2-javascript-ui-controls' },
                { name: 'issueNumber', type: 'TextBox', label: 'Source issue number', required: true, defaultValue: '217' },
                { name: 'customerImpact', type: 'TextArea', label: 'Customer impact', required: true,
                    defaultValue: 'Multiple users report that a production workflow becomes unresponsive after editing a node. Triage urgency, likely component ownership and next actions.' }
            ] } },
        { id: 'source', stepType: 'ApiRequest', label: 'Collect live GitHub evidence',
            position: { x: 384.912029459902, y: 73.77886888525184 }, size: { width: 270, height: 205 },
            customProps: { description: 'Read the current issue title, body, labels, comments and update time from GitHub.' },
            props: { method: 'GET',
                url: 'https://api.github.com/repos/{{$.nodes[\'intake\'].response.owner}}/{{$.nodes[\'intake\'].response.repo}}/issues/{{$.nodes[\'intake\'].response.issueNumber}}',
                headers: [{ key: 'Accept', value: 'application/vnd.github+json' }, { key: 'X-GitHub-Api-Version', value: '2022-11-28' }],
                responseType: 'JSON', timeoutSeconds: 20, authRef: '', queryParams: [] } },
        { id: 'analyse', stepType: 'AI', label: 'Analyse incident with AI',
            position: { x: 239.57446808510656, y: 338.34697217675944 }, size: { width: 270, height: 205 },
            customProps: { description: 'Turn unstructured issue evidence into severity, ownership and actions.' },
            props: { provider: '', model: '', credentialRef: '', serverUrl: 'https://ai-sbservice.syncfusion.com/api/workflow-designer', temperature: 0.15, maxTokens: 1100,
                outputFormat: 'Json', memoryEnabled: false, timeoutSeconds: 60,
                systemPrompt: 'You are a principal production incident commander for a JavaScript UI component engineering team. Be evidence-driven, concise and operational. Never invent logs, deployments, CVEs, customer counts or affected versions. Distinguish confirmed evidence from hypotheses. Use severity SEV-1 only for widespread outage, data loss, security compromise, or a critical business function being unavailable. Use SEV-2 for major degradation without those conditions, SEV-3 for limited-impact defects, and SEV-4 for low-risk requests. Return valid JSON only, using exactly the requested fields.',
                prompt: 'Analyse this live GitHub issue as a production incident. Issue title: {{$.nodes[\'source\'].response.body.title}} Issue body: {{$.nodes[\'source\'].response.body.body}} Labels: {{$.nodes[\'source\'].response.body.labels}} State: {{$.nodes[\'source\'].response.body.state}} Comments: {{$.nodes[\'source\'].response.body.comments}} Last updated: {{$.nodes[\'source\'].response.body.updated_at}} Reported customer impact: {{$.nodes[\'intake\'].response.customerImpact}} Return exactly these JSON fields:\n' +
                    '- severity: one of SEV-1, SEV-2, SEV-3, or SEV-4\n- executiveSummary: concise incident summary\n- affectedComponent: most likely affected component\n' +
                    '- evidence: confirmed evidence as a semicolon-separated string\n- hypotheses: root-cause hypotheses as a semicolon-separated string\n' +
                    '- immediateActions: immediate actions as a semicolon-separated string\n- ownerTeam: recommended engineering owner\n' +
                    '- githubLabels: two or three lowercase GitHub labels separated by commas\n- customerUpdate: brief customer-safe update\n\n' +
                    'Do not return arrays.\nDo not return Markdown.\nReturn valid JSON only.\nLimit each semicolon-separated field to four items.' } },
        { id: 'publish', stepType: 'Custom', customStepId: 'github-incident', label: 'Publish incident record',
            position: { x: 581.9949536279323, y: 338.1042007637751 }, size: { width: 270, height: 205 },
            customProps: { description: 'Create a structured incident issue with evidence, severity, owner and response checklist.' },
            props: {
                target: DEFAULT_GITHUB_TARGET, token: '',
                sourceUrl: '{{$.nodes[\'source\'].response.body.html_url}}',
                aiStepId: 'analyse' } },
        { id: 'notify', stepType: 'Notify', label: 'Notify engineering in Teams',
            position: { x: 951.7823240589192, y: 337.6833060556464 }, size: { width: 270, height: 205 },
            customProps: { description: 'Send the incident severity, summary, owner and GitHub link as an Adaptive Card.' },
            props: { channel: 'Teams', channelId: 'engineering-incidents', mentionUsers: '',
                subject: '{{$.nodes[\'publish\'].response.severity}} incident · {{$.nodes[\'publish\'].response.issueTitle}}',
                message: 'Severity: {{$.nodes[\'publish\'].response.severity}}\nSummary: {{$.nodes[\'publish\'].response.summary}}\nOwner: {{$.nodes[\'publish\'].response.owner}}\nIncident: {{$.nodes[\'publish\'].response.html_url}}' } }
    ],
    workflowConnections: [
        Object.assign({ id: 'c1', sourceStepId: 'intake', targetStepId: 'source' }, ORTHOGONAL),
        Object.assign({ id: 'c2', sourceStepId: 'source', targetStepId: 'analyse' }, ORTHOGONAL),
        Object.assign({ id: 'c3', sourceStepId: 'analyse', targetStepId: 'publish' }, ORTHOGONAL),
        Object.assign({ id: 'c4', sourceStepId: 'publish', targetStepId: 'notify' }, ORTHOGONAL)
    ],
    stickyNotes: []
} as WorkflowDefinition;

/* ---------------------------------------------------------------- integrations */

const customStepRequested = (args: WorkflowCustomStepRequestedEventArgs): void => {
        if (args.step.customStepId !== 'github-incident') {
            args.fail(new Error('This step has no action in the showcase.'));
            return;
        }
        const p = (args.step.props || {}) as { [key: string]: unknown };
        const token: string = String(p.token || '').trim();
        const target: string = String(p.target || DEFAULT_GITHUB_TARGET).trim();
        if (!token) {
            args.fail(new Error('Enter your GitHub token in this step’s Properties, then run again.'));
            return;
        }
        if (!/^[\w.-]+\/[\w.-]+$/.test(target)) {
            args.fail(new Error('The target repository must look like owner/repository.'));
            return;
        }
        // The analysis is read from the AI step's answer here, whatever shape the AI server returned it in.
        const results = args.stepResults || [];
        const answer = results.filter((r) => r.id === String(p.aiStepId || 'analyse'))[0];
        const analysis = aiFieldsFrom(answer && answer.response, 'severity');
        if (!analysis) {
            args.fail(new Error('The AI step did not return an incident analysis. Run the workflow again.'));
            return;
        }
        const text = (key: string): string => (present(analysis[key]) ? String(analysis[key]).trim() : '');
        const source = results.filter((r) => r.id === 'source')[0];
        const issue = ((source && source.response) as { body?: { title?: string; html_url?: string } } | undefined) || {};
        const sourceUrl: string = /^https?:\/\//.test(String(p.sourceUrl || '')) ? String(p.sourceUrl) : String((issue.body && issue.body.html_url) || '');
        const sourceTitle: string = String((issue.body && issue.body.title) || '');
        const issueTitle: string = '[' + text('severity') + '] ' + sourceTitle;
        const labels: string[] = text('githubLabels').split(',').map((l: string) => l.trim().toLowerCase()).filter((l: string) => !!l).slice(0, 3);
        const body: string = [
            '## Incident summary', text('executiveSummary'), '',
            '## Triage', '- **Severity:** ' + text('severity'), '- **Component:** ' + text('affectedComponent'), '- **Owner:** ' + text('ownerTeam'), '',
            '## Immediate actions',
            text('immediateActions').split(';').map((x: string) => x.trim()).filter((x: string) => !!x).slice(0, 4).map((x: string) => '- [ ] ' + x).join('\n'),
            '', '## Source evidence', '- ' + sourceUrl
        ].join('\n');
        fetch('https://api.github.com/repos/' + target + '/issues', {
            method: 'POST', signal: args.signal,
            headers: { Accept: 'application/vnd.github+json', Authorization: 'Bearer ' + token, 'X-GitHub-Api-Version': '2022-11-28', 'Content-Type': 'application/json' },
            body: JSON.stringify({ title: issueTitle, body: body, labels: labels })
        }).then((r: Response) => r.json().then((data: { number?: number; html_url?: string; message?: string }) => {
            if (!r.ok) { throw new Error('GitHub: ' + (data.message || 'HTTP ' + r.status)); }
            notify('success', 'GitHub issue created', '#' + data.number + ' was created in ' + target + '.');
            // Only the issue's number and address go back to the workflow, never the token.
            // The analysis goes back too, so the Notify step reads it from here.
            args.complete({ number: data.number, html_url: data.html_url, issueTitle: sourceTitle, severity: text('severity'), summary: text('executiveSummary'), owner: text('ownerTeam') });
        })).catch((e: Error) => args.fail(new Error(String(e.message || e).split(token).join('[REDACTED]'))));
    };

export const incidentTemplate: LiveTemplate = {
    id: 'incident-commander',
    team: 'Engineering',
    title: 'AI incident commander',
    pain: 'Production issues sit in the tracker until someone has time to triage them.',
    fix: 'AI judges a live GitHub issue’s severity, owner and next actions; the incident is filed and posted to Teams.',
    tags: ['Form', 'Live GitHub', 'AI', 'Teams'],
    howToRun: 'Add your GitHub token to the Publish step in Properties, then click Execute.',
    workflow: (): WorkflowDefinition => {
        const workflow: WorkflowDefinition = JSON.parse(JSON.stringify(FLOW));
        (workflow as { stickyNotes?: unknown[] }).stickyNotes = [{
            id: 'HowToRun', position: { x: 826, y: 84 }, size: { width: 460, height: 160 },
            content: '## How to run this workflow\n- Review the AI server URL on **Analyse incident with AI** in Properties\n- Add your **GitHub token** to **Publish incident record** in Properties\n- Select **Execute** and submit the form\n- The incident is filed in GitHub and posted to Teams'
        }];
        return workflow;
    },
    aiAssist: false,
    stepDelay: 350,
    customSteps: CUSTOM_STEPS,
    sensitiveFields: { 'github-incident': ['token'] },
    // Steps added from the palette get the size of the steps in this workflow.
    getStepDefaults: (step) => { step.size = { width: 270, height: 205 }; return step; },
    stepTemplate: stepTemplateFrom(IncidentStepCard),
    handlers: { customStepRequested: customStepRequested, notificationRequested: handleNotify }
};
