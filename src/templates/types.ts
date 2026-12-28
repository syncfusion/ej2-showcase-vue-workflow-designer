import { Component } from 'vue';
import {
  WorkflowDefinition, WorkflowStep, WorkflowCustomStepDefinitionModel, WorkflowStepTemplateArgs, WorkflowBeforeStepExecuteEventArgs,
  WorkflowBeforeRequestSendEventArgs, WorkflowCustomStepRequestedEventArgs, WorkflowNotificationRequestedEventArgs
} from '@syncfusion/ej2-workflow-designer';

/** A button the template adds to the action bar: it opens a dialog, or runs a command. */
export interface TemplateAction {
  label: string;
  primary?: boolean;
  /** Disabled until the template's server connection is up (for actions that raise a webhook). */
  needsConnection?: boolean;
  /** A dialog component, shown while the action is open. It emits `close` when it is done. */
  Dialog?: Component;
  /** A command that needs no dialog of its own (for example resetting sample data). */
  run?: () => void;
}

/** Designer events a template handles. They are passed to the Workflow Designer as props. */
export interface TemplateHandlers {
  beforeRequestSend?: (args: WorkflowBeforeRequestSendEventArgs) => void;
  customStepRequested?: (args: WorkflowCustomStepRequestedEventArgs) => void;
  notificationRequested?: (args: WorkflowNotificationRequestedEventArgs) => void;
}

/** A SignalR workflow room the template joins to start runs from backend webhooks. */
export interface TemplateWebhook {
  workflowId: string;
  /** The trigger step's id and the webhook path, used if the page has to start the run itself. */
  triggerId: string;
  path: string;
  receivedTitle: string;
  idKey: string;
}

/** A showcase template: one real-time use case with its own integrations and step cards. */
export interface LiveTemplate {
  id: string;
  team: string;
  title: string;
  /** The problem, in the user's words. */
  pain: string;
  /** What the workflow does about it. */
  fix: string;
  tags: string[];
  /** How the user starts a run, shown on the gallery card. */
  howToRun: string;
  /** The original workflow, with the configured backend address filled in. */
  workflow(): WorkflowDefinition;
  /** Whether the template's designer offers AI Assist (only the home page, Create from scratch and generated workflows do). */
  aiAssist?: boolean;
  /** True when the template calls the ASP.NET Core backend, so network failures can name it. */
  usesBackend?: boolean;
  stepDelay: number;
  customSteps: WorkflowCustomStepDefinitionModel[];
  /** Custom step fields that hold secrets; they are emptied before anything is saved. */
  sensitiveFields: { [customStepId: string]: string[] };
  /** Step cards. Omit it to use the designer's default step card. */
  /** Size (and other defaults) given to a step added from the step palette. */
  getStepDefaults?: (step: WorkflowStep) => WorkflowStep;
  stepTemplate?(isSelected: (stepId: string) => boolean): (args: WorkflowStepTemplateArgs) => HTMLElement;
  actions?: TemplateAction[];
  handlers?: TemplateHandlers;
  webhook?: TemplateWebhook;
  /** Called before every step runs; set args.cancel to stop the run (for example at a trigger with no payload). */
  guardStep?(args: WorkflowBeforeStepExecuteEventArgs): void;
}
