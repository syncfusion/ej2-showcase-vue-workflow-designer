import { LiveTemplate } from './types';
import { inventoryTemplate } from './inventory/inventory';
import { incidentTemplate } from './incident/incident';
import { supportTemplate } from './support/support';
import { generatedTemplate, scratchTemplate } from './generated';

/** The real-time use cases shown in the gallery. */
export const TEMPLATES: LiveTemplate[] = [supportTemplate, inventoryTemplate, incidentTemplate];

/** The workflow AI Assist generated, and the empty workflow of Create from scratch. Never listed as templates. */
export const GENERATED: LiveTemplate = generatedTemplate;
export const SCRATCH: LiveTemplate = scratchTemplate;

const scratchInstances: { [id: string]: LiveTemplate } = {};
const generatedInstances: { [id: string]: LiveTemplate } = {};

export function findTemplate(id: string): LiveTemplate | undefined {
    if (id.indexOf('scratch-') === 0) {
        // One stable object per project, so the designer is not rebuilt on every render.
        return scratchInstances[id] || (scratchInstances[id] = { ...scratchTemplate, id });
    }
    if (id.indexOf('generated-') === 0) {
        return generatedInstances[id] || (generatedInstances[id] = { ...generatedTemplate, id });
    }
    return TEMPLATES.concat([GENERATED, SCRATCH]).filter((t: LiveTemplate) => t.id === id)[0];
}
