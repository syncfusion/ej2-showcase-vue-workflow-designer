import { WorkflowNotificationRequestedEventArgs } from '@syncfusion/ej2-workflow-designer';
import { notify } from './feedback';

/** How each Notify channel is named in the toast. */
function channelLabel(channel: string): string {
    return channel === 'Email' ? 'Gmail' : channel === 'Teams' ? 'Microsoft Teams' : channel;
}

/**
 * Handles `notificationRequested` for every showcase workflow.
 *
 * This is a simulation: nothing is sent and no credentials are asked for. The step reports that the request was
 * processed, shows a Syncfusion Toast at the bottom right, and completes so the workflow continues.
 */
export function handleNotify(args: WorkflowNotificationRequestedEventArgs): void {
    const n = (args.notification || {}) as unknown as { [key: string]: unknown };
    const channel: string = String(n.channel || 'Email');
    const label: string = channelLabel(channel);
    const recipient: string = String(n.to || n.target || n.channelId || n.phoneNumber || '');
    const subject: string = String(n.subject || '');
    notify('success', subject ? subject : 'Notification', label + ' notification request processed successfully.' + (recipient ? ' Recipient: ' + recipient + '.' : ''));
    args.complete({
        status: 'processed',
        simulated: true,
        notificationType: label,
        channel: channel,
        recipient: recipient,
        subject: subject,
        message: String(n.message || ''),
        completedAtUtc: new Date().toISOString()
    });
}
