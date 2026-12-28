/** Pulls a JSON object out of an AI answer: plain JSON, JSON inside a Markdown fence, or JSON wrapped in other text. */
export function jsonObjectFrom(text: string): { [key: string]: unknown } | null {
  const body = text.trim().replace(/^```(?:json)?\s*/i, '').replace(/\s*```$/, '');
  const candidates = [body];
  const start = body.indexOf('{');
  const end = body.lastIndexOf('}');
  if (start >= 0 && end > start) { candidates.push(body.slice(start, end + 1)); }
  for (const candidate of candidates) {
    try {
      const value = JSON.parse(candidate);
      if (typeof value === 'string') { return jsonObjectFrom(value); }
      if (value && typeof value === 'object' && !Array.isArray(value)) { return value as { [key: string]: unknown }; }
    } catch (e) { /* try the next form */ }
  }
  return null;
}

export const present = (value: unknown): boolean => value !== null && value !== undefined && String(value).trim() !== '';

/**
 * The fields an AI step answered with. The answer comes in different shapes: `{ response: "<JSON text>" }` (what the AI
 * server returns), the fields directly (`{ severity, ... }`), or the JSON text itself. `key` is a field every valid answer has.
 */
export function aiFieldsFrom(output: unknown, key: string): { [key: string]: unknown } | null {
  let value: unknown = output;
  for (let depth = 0; depth < 4 && value !== null && value !== undefined; depth++) {
    if (typeof value === 'string') { value = jsonObjectFrom(value); continue; }
    if (typeof value !== 'object') { return null; }
    const record = value as { [key: string]: unknown };
    if (present(record[key])) { return record; }
    value = ['response', 'text', 'content', 'result', 'output'].map((k: string) => record[k]).filter((v: unknown) => v !== null && v !== undefined && typeof v !== 'number' && typeof v !== 'boolean')[0];
  }
  return null;
}
