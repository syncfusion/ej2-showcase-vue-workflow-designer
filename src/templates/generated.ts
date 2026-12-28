import { WorkflowDefinition, WorkflowCustomStepRequestedEventArgs } from '@syncfusion/ej2-workflow-designer';
import { handleNotify } from '../services/notify';
import { LiveTemplate } from './types';

/** Notify is simulated; Custom steps have no handler, because this workflow belongs to the user, not the showcase. */
const ownWorkflowHandlers = {
  notificationRequested: handleNotify,
  customStepRequested: (args: WorkflowCustomStepRequestedEventArgs): void => {
    args.fail(new Error('Custom steps need an application handler, which the showcase does not provide for your own workflows.'));
  }
};

const ownWorkflow = (id: string, title: string, workflow: () => WorkflowDefinition): LiveTemplate => ({
  id, team: '', title, pain: '', fix: '', tags: [], howToRun: '', workflow,
  aiAssist: true, stepDelay: 350, customSteps: [], sensitiveFields: {},
  handlers: ownWorkflowHandlers
});

/** The workflow AI Assist generated on the home page. */
export const generatedTemplate: LiveTemplate = ownWorkflow('generated', 'AI-generated workflow',
  (): WorkflowDefinition => ({ schemaVersion: '1.0', id: 'generated-workflow', name: 'Generated workflow', workflowSteps: [], workflowConnections: [] }));

/** Create from scratch: an empty canvas. */
export const scratchTemplate: LiveTemplate = ownWorkflow('scratch', 'New workflow',
  (): WorkflowDefinition => ({ schemaVersion: '1.0', id: 'my-workflow', name: 'My workflow', workflowSteps: [], workflowConnections: [] }));
