export interface Engineer { id: string; productTeam: string; engineerName: string; email: string; skillLevel?: string; expertise?: string; isAvailable: boolean; }

export const TEAMS: string[] = ['UX', 'Diagram', 'Workflow Designer', 'Core'];
export const EMAIL = /^[^@\s]+@[^@\s]+\.[^@\s]+$/;

/** Initials shown in an engineer's avatar. */
export const initials = (name: string): string =>
  (name || '').split(' ').filter((part: string) => !!part).map((part: string) => part.charAt(0)).join('').slice(0, 2);
