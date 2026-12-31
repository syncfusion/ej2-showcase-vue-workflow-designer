export const TYPE_LABELS: { [type: string]: string } = {
  ApiRequest: 'API request', AI: 'AI', Notify: 'Notify', Custom: 'Custom', Condition: 'Condition', Switch: 'Switch', Loop: 'Loop', Delay: 'Delay',
  SetVariable: 'Set variable', Filter: 'Filter', Sort: 'Sort', Formatter: 'Formatter', Approve: 'Approval', End: 'End',
  WebhookTrigger: 'Webhook trigger', ManualTrigger: 'Manual trigger', ScheduledTrigger: 'Scheduled trigger', FormInputTrigger: 'Form trigger'
};

export const formatTime = (iso?: string): string => (iso ? new Date(iso).toLocaleString() : '—');
export const formatDuration = (ms?: number): string => (ms === undefined || ms === null ? '—' : ms < 1000 ? ms + ' ms' : (ms / 1000).toFixed(1) + ' s');
export const statusTone = (status: string): string => (status === 'Completed' ? 'ok' : status === 'Failed' ? 'err' : status === 'Running' ? 'info' : 'muted');
