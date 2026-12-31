import {
  WorkflowDefinition, WorkflowBeforeRequestSendEventArgs, WorkflowBeforeStepExecuteEventArgs,
  WorkflowCustomStepRequestedEventArgs
} from '@syncfusion/ej2-workflow-designer';
import { backendBase, backendJson } from '../../services/backend';
import { handleNotify } from '../../services/notify';
import { confirmDialog, notify } from '../../services/feedback';
import { LiveTemplate } from '../types';
import { stepTemplateFrom } from '../step-card';
import { aiFieldsFrom, present } from '../ai-answer';
import SupportStepCard from './SupportStepCard.vue';
import CreateTicketDialog from './SupportDialogs.vue';
import ViewEngineersDialog from './ViewEngineersDialog.vue';
import workflowJson from './workflow.json';

/**
 * AI support-ticket routing with PostgreSQL, from the "SupportTicketWorkflowSample" sample.
 *
 * A customer submits a ticket; the ASP.NET Core API stores it and raises the ticket webhook over SignalR; the page
 * starts the workflow with `triggerWebhook`; the workflow reads the engineers who are free from PostgreSQL (through the
 * API's custom-execute endpoint), asks AI to pick the best match, marks that engineer unavailable, and emails
 * the customer.
 *
 * This file holds only the frontend. The backend (SupportTicket.Api, with its PostgreSQL access) runs locally; its
 * address is the one value in src/services/sample-config.ts.
 *
 * - The custom steps are defined in `CUSTOM_STEPS`; their fields (`actionType` and the values) are the step's props, and the
 *   handler sends `{ actionType, input }` to the backend.
 * - The AI step calls the AI server set in its Properties (serverUrl); no key is needed.
 * - Notify is handled by the shared simulated handler (no mail credentials).
 */

const WORKFLOW_ID: string = 'support-ticket-routing';

/** The two custom steps. Their fields are the step's props, and `actionType` selects the backend action. */
const CUSTOM_STEPS = [
    {
        id: 'get-available-engineers', label: 'Get Available Engineers', description: 'Find available engineers for a product team.',
        fields: [
            { key: 'actionType', label: 'Action type', type: 'TextBox' as const, required: true, defaultValue: 'postgres.getAvailableEngineers' },
            { key: 'productTeam', label: 'Product Team', type: 'TextBox' as const, required: true, defaultValue: '{{$.nodes[\'SupportTicketWebhook\'].response.productTeam}}',
                description: 'The team to look in. Usually the ticket’s product team.' }
        ]
    },
    {
        id: 'assign-engineer', label: 'Assign Engineer', description: 'Assign an engineer to a ticket and update availability.',
        fields: [
            { key: 'actionType', label: 'Action type', type: 'TextBox' as const, required: true, defaultValue: 'postgres.assignEngineer' },
            { key: 'ticketId', label: 'Ticket ID', type: 'TextBox' as const, required: true, defaultValue: '{{$.nodes[\'SupportTicketWebhook\'].response.ticketId}}' },
            { key: 'aiStepId', label: 'AI step', type: 'TextBox' as const, required: true, defaultValue: 'SelectEngineerAI',
                description: 'The engineer is read from this AI step’s answer (its id and name), so no engineer fields are needed here.' }
        ]
    }
];

/** Reset Engineers: every engineer available again; separate from resetting the workflow. */
function resetEngineers(): void {
  confirmDialog('Reset engineers', 'Make every engineer available again? Assignments made by earlier runs are cleared from the sample data.', 'Reset engineers').then((ok: boolean) => {
    if (!ok) { return; }
    backendJson('/api/engineers/reset', { method: 'POST' })
      .then(() => notify('success', 'Engineers reset', 'Every engineer is available again.'))
      .catch((e: Error) => notify('error', 'Engineers not reset', e.message));
  });
}

/** The engineer an AI step chose (`engineerId`, `engineerName`; the id may be a number). */
export function engineerFromAi(output: unknown): { id: string; name: string } | null {
  const fields = aiFieldsFrom(output, 'engineerId');
  return fields ? { id: String(fields.engineerId).trim(), name: present(fields.engineerName) ? String(fields.engineerName).trim() : '' } : null;
}

const handlers = {
  beforeRequestSend: (args: WorkflowBeforeRequestSendEventArgs): void => {
    if (args.requestType === 'AI') {
      // The prompt ends with "Available engineers: "; add the engineers the Get Available Engineers step found.
      const found = (args.stepResults || []).filter((r) => r.id === 'GetAvailableEngineers')[0];
      const response = ((found && found.response) || (args.previousStepResult && args.previousStepResult.response) || {}) as { engineers?: unknown; result?: { engineers?: unknown } };
      const request = args.request as { prompt?: string };
      request.prompt = String(request.prompt || '') + JSON.stringify(response.engineers || (response.result && response.result.engineers) || []);
    }
    if (args.requestType === 'ApiRequest' && String((args.request as { url?: string }).url || '').indexOf(backendBase() + '/') !== 0) {
      args.cancel = true;
      notify('warning', 'Request blocked', 'This workflow may call only the backend at ' + backendBase() + '.');
    }
  },
  // Custom steps call the ASP.NET Core endpoint, which performs the PostgreSQL work.
  customStepRequested: (args: WorkflowCustomStepRequestedEventArgs): void => {
    // The designer resolves expressions in the step's props before raising this event.
    const stepProps = (args.step.props || {}) as { [key: string]: unknown };
    const actionType = String(stepProps.actionType || '');
    const input: { [key: string]: unknown } = {};
    Object.keys(stepProps).forEach((key: string) => {
      input[key] = stepProps[key];
    });
    if (actionType === 'postgres.assignEngineer') {
      // The engineer is read from the AI step's answer here, not from fields on this step.
      const aiStepId = String(input.aiStepId || 'SelectEngineerAI');
      const answer = (args.stepResults || []).filter((r) => r.id === aiStepId)[0];
      const engineer = engineerFromAi(answer && answer.response);
      if (!engineer) {
        args.fail(new Error('The AI step did not return an engineer. Run the workflow again.'));
        return;
      }
      input.engineerId = engineer.id;
      input.engineerName = engineer.name;
    }
    backendJson<{ engineers?: unknown[]; result?: { engineers?: unknown[] } }>('/api/custom/execute', {
      method: 'POST', headers: { 'Content-Type': 'application/json' }, signal: args.signal,
      body: JSON.stringify({ actionType: actionType, input: input })
    }).then((result) => {
      // "Engineers Available?" tests this flag.
      const engineers = result.engineers || (result.result && result.result.engineers);
      args.complete(Array.isArray(engineers) ? { ...result, hasEngineers: engineers.length > 0 } : result);
    }).catch((error: Error) => args.fail(error));
  },
  notificationRequested: handleNotify
};


export const supportTemplate: LiveTemplate = {
    id: 'support-ticket-routing',
    team: 'Support',
    title: 'AI support ticket routing',
    pain: 'Tickets wait for someone to decide who should take them.',
    fix: 'AI matches each ticket to the best available engineer, marks them busy and emails the customer.',
    tags: ['Webhook', 'Live API', 'AI'],
    howToRun: 'Open the workflow, wait for the server to connect, then select Create Ticket.',
    workflow: (): WorkflowDefinition => {
        return JSON.parse(JSON.stringify(workflowJson));
    },
    aiAssist: false,
    usesBackend: true,
    stepDelay: 1000,
    customSteps: CUSTOM_STEPS,
    sensitiveFields: {},
    // Steps added from the palette get the size of the steps in this workflow.
    getStepDefaults: (step) => { step.size = { width: 280, height: 90 }; return step; },
    stepTemplate: stepTemplateFrom(SupportStepCard),
    webhook: { workflowId: WORKFLOW_ID, triggerId: 'SupportTicketWebhook', path: 'tickets/created', receivedTitle: 'Ticket received', idKey: 'ticketId' },
    actions: [
        { label: 'Create Ticket', primary: true, needsConnection: true, Dialog: CreateTicketDialog },
        { label: 'View Engineers', Dialog: ViewEngineersDialog },
        { label: 'Reset Engineers', run: resetEngineers }
    ],
    handlers: handlers,
    // Run from the toolbar there is no ticket: stop at the trigger instead of failing at the next step.
    guardStep: (args: WorkflowBeforeStepExecuteEventArgs): void => {
        const ticket = args.context && args.context.input ? (args.context.input.response as { ticketId?: string } | undefined) : undefined;
        if (args.step.stepType === 'WebhookTrigger' && !(ticket && ticket.ticketId)) {
            args.cancel = true;
            notify('info', 'Start with a ticket', 'This workflow starts when a support ticket is created. Select Create Ticket to continue.');
        }
    }
};

