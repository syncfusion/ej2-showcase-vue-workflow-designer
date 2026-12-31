import { Component, h, render } from 'vue';
import { WorkflowStep, WorkflowStepTemplateArgs } from '@syncfusion/ej2-workflow-designer';

export interface StepCardProps {
  step: WorkflowStep;
  /** Lower-case run state: idle, running, completed or failed. */
  state: string;
  selected: boolean;
  /** A number unique to this card, for SVG ids that must not collide between cards. */
  uid: number;
}

let cardCounter: number = 0;

/**
 * The Workflow Designer's `stepTemplate` expects a function that returns an element. The step cards are pure
 * presentation, so each is a Vue component rendered once to static markup for the designer to place on the canvas.
 */
export function stepTemplateFrom(Card: Component): (isSelected: (stepId: string) => boolean) => (args: WorkflowStepTemplateArgs) => HTMLElement {
  return (isSelected: (stepId: string) => boolean) => (args: WorkflowStepTemplateArgs): HTMLElement => {
    const mount: HTMLElement = document.createElement('div');
    const props: StepCardProps = { step: args.step, state: String(args.state || 'Idle').toLowerCase(), selected: isSelected(String(args.step.id)), uid: cardCounter++ };
    render(h(Card, props as unknown as Record<string, unknown>), mount);
    const markup: string = mount.innerHTML;
    render(null, mount);
    const host: HTMLElement = document.createElement('div');
    host.innerHTML = markup;
    return host.firstElementChild as HTMLElement;
  };
}
