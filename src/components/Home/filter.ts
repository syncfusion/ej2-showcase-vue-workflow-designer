import { LiveTemplate } from '../../templates/types';

/** Templates whose title, fix text or tags contain the query, ignoring case and surrounding spaces. */
export function filterTemplates(templates: LiveTemplate[], query: string): LiveTemplate[] {
  const q = query.trim().toLowerCase();
  return templates.filter((t: LiveTemplate) => !q || (t.title + ' ' + t.fix + ' ' + t.tags.join(' ')).toLowerCase().indexOf(q) >= 0);
}
