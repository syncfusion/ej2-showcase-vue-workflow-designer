import { LiveTemplate } from '../../templates/types';
import { getGeneratedOriginal, isGeneratedId } from '../../services/store';

export const PROMPT_SUGGESTIONS: string[] = [
  'When a support ticket arrives, pick the best available engineer with AI and email the customer',
  'Check an order against live stock, then confirm it or tell the customer what is missing',
  'Triage a GitHub issue with AI, file an incident and notify engineering'
];

/** Workflows saved before the AI server was configured have AI steps without a server URL; fill it in when they open. */
export const withAiServer = (json: string, serverUrl: string): string => {
  try {
    const definition = JSON.parse(json);
    (definition.workflowSteps || []).forEach((step: { stepType?: string; props?: { serverUrl?: string } }) => {
      if (step.stepType === 'AI') {
        step.props = step.props || {};
        if (!String(step.props.serverUrl || '').trim()) { step.props.serverUrl = serverUrl; }
      }
    });
    return JSON.stringify(definition);
  } catch (e) {
    return json;
  }
};

export const originalOf = (template: LiveTemplate): string =>
  isGeneratedId(template.id) ? getGeneratedOriginal(template.id) : JSON.stringify(template.workflow());
