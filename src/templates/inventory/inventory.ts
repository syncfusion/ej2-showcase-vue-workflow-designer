import { WorkflowDefinition, WorkflowBeforeRequestSendEventArgs, WorkflowBeforeStepExecuteEventArgs } from '@syncfusion/ej2-workflow-designer';
import { backendBase, backendJson } from '../../services/backend';
import { handleNotify } from '../../services/notify';
import { confirmDialog, notify } from '../../services/feedback';
import { LiveTemplate } from '../types';
import { stepTemplateFrom } from '../step-card';
import InventoryStepCard from './InventoryStepCard.vue';
import PlaceOrderDialog from './PlaceOrderDialog.vue';
import ViewInventoryDialog from './ViewInventoryDialog.vue';
import workflowJson from './workflow.json';

/**
 * E-commerce inventory validation and fulfilment, from the "inventorysample-enhanced" sample.
 *
 * A shopper places an order; the inventory API raises the order webhook over SignalR; the page starts the
 * workflow with `triggerWebhook`; the workflow reads stock, validates the quantities, and either commits the
 * order (reducing stock) and emails a confirmation, or emails a stock notice without changing stock.
 *
 * The API address is the one value in src/services/sample-config.ts. Emails are handled by the shared simulated
 * Notify handler; no mail credentials are asked for.
 */

/** Reset Inventory: puts the sample stock back (10 of each); separate from resetting the workflow. */
function resetInventory(): void {
  confirmDialog('Reset inventory', 'Put every product back to its original stock and clear pending orders? Orders already processed by the workflow are not undone.', 'Reset inventory').then((ok: boolean) => {
    if (!ok) { return; }
    backendJson('/api/inventory/reset', { method: 'POST' })
      .then(() => notify('success', 'Inventory reset', 'Every product is back to its original stock.'))
      .catch((e: Error) => notify('error', 'Inventory not reset', e.message));
  });
}

export const inventoryTemplate: LiveTemplate = {
  id: 'inventory',
  team: 'E-commerce',
  title: 'Inventory validation and fulfilment',
  pain: 'Orders are confirmed for items we no longer have in stock.',
  fix: 'Checks every order against live stock, then confirms it or tells the customer which items are short.',
  tags: ['Webhook', 'Live API', 'SignalR'],
  howToRun: 'Open the workflow, wait for the server to connect, then select Place Order.',
  workflow: (): WorkflowDefinition => JSON.parse(JSON.stringify(workflowJson).split('__INVENTORY_API__').join(backendBase())),
  aiAssist: false,
  usesBackend: true,
  stepDelay: 1000,
  customSteps: [],
  sensitiveFields: {},
  stepTemplate: stepTemplateFrom(InventoryStepCard),
  webhook: { workflowId: 'ecommerce-inventory-maintenance', triggerId: 'InventoryOrderWebhook', path: 'orders/placed', receivedTitle: 'Order received', idKey: 'orderId' },
  actions: [
    { label: 'Place Order', primary: true, needsConnection: true, Dialog: PlaceOrderDialog },
    { label: 'View Inventory', Dialog: ViewInventoryDialog },
    { label: 'Reset Inventory', run: resetInventory }
  ],
  handlers: {
    // Only the inventory API may be called from this workflow.
    beforeRequestSend: (args: WorkflowBeforeRequestSendEventArgs): void => {
      if (args.requestType === 'ApiRequest' && String((args.request as { url?: string }).url || '').indexOf(backendBase() + '/') !== 0) {
        args.cancel = true;
        notify('warning', 'Request blocked', 'This workflow may call only the backend at ' + backendBase() + '.');
      }
    },
    notificationRequested: handleNotify
  },
  // Run from the toolbar there is no order: stop at the trigger instead of failing at the next step.
  guardStep: (args: WorkflowBeforeStepExecuteEventArgs): void => {
    const order = args.context && args.context.input ? (args.context.input.response as { orderId?: string } | undefined) : undefined;
    if (args.step.stepType === 'WebhookTrigger' && !(order && order.orderId)) {
      args.cancel = true;
      notify('info', 'Start with an order', 'This workflow starts when an order is placed. Select Place Order to continue.');
    }
  }
};
