
export type NodeShape = 'round' | 'condition' | 'terminal';
export interface NodeVisual { eyebrow: string; accent: string; soft: string; shape: NodeShape; icon: string; shortName: string; }

export const NODE_VISUALS: { [id: string]: NodeVisual } = {
    InventoryOrderWebhook: { eyebrow: 'Webhook trigger', accent: '#e24329', soft: '#fff0ed', shape: 'round', icon: 'webhook', shortName: 'Order submitted' },
    GetInventory: { eyebrow: 'Live API', accent: '#1687c9', soft: '#e9f7ff', shape: 'round', icon: 'database', shortName: 'Get inventory' },
    ValidateOrder: { eyebrow: 'Live API', accent: '#e18a13', soft: '#fff6df', shape: 'round', icon: 'shield', shortName: 'Validate order' },
    StockAvailable: { eyebrow: 'Condition', accent: '#38a169', soft: '#ecfaef', shape: 'condition', icon: 'branch', shortName: 'Stock available?' },
    CommitInventory: { eyebrow: 'Live API', accent: '#00875a', soft: '#e8f8f1', shape: 'round', icon: 'commit', shortName: 'Commit stock' },
    SuccessEmail: { eyebrow: 'Email', accent: '#0b91a6', soft: '#e8fafd', shape: 'round', icon: 'mail', shortName: 'Confirm order' },
    UnavailableEmail: { eyebrow: 'Email', accent: '#d14a57', soft: '#fff0f2', shape: 'round', icon: 'mail', shortName: 'Stock notice' },
    OrderCompleted: { eyebrow: 'Completed', accent: '#178754', soft: '#eaf9f1', shape: 'terminal', icon: 'check', shortName: 'Order completed' },
    OrderRejected: { eyebrow: 'Rejected', accent: '#c83c4c', soft: '#fff0f2', shape: 'terminal', icon: 'cross', shortName: 'Order rejected' }
};

export const NODE_ICON_PATHS: { [name: string]: string } = {
    webhook: 'M12 2a10 10 0 1 0 0 20 10 10 0 0 0 0-20Zm6.92 6h-3.05a15.8 15.8 0 0 0-1.38-3.32A8.04 8.04 0 0 1 18.92 8ZM12 4.04c.84 1.02 1.54 2.35 1.94 3.96h-3.88c.4-1.61 1.1-2.94 1.94-3.96ZM4.26 14a8.1 8.1 0 0 1 0-4h3.2a16.8 16.8 0 0 0 0 4h-3.2Zm.82 2h3.05c.3 1.2.77 2.32 1.38 3.32A8.04 8.04 0 0 1 5.08 16Zm3.05-8H5.08a8.04 8.04 0 0 1 4.43-3.32A15.8 15.8 0 0 0 8.13 8ZM12 19.96A11.8 11.8 0 0 1 10.06 16h3.88A11.8 11.8 0 0 1 12 19.96ZM14.35 14h-4.7a14.4 14.4 0 0 1 0-4h4.7a14.4 14.4 0 0 1 0 4Zm.14 5.32c.61-1 .98-2.12 1.38-3.32h3.05a8.04 8.04 0 0 1-4.43 3.32ZM16.54 14a16.8 16.8 0 0 0 0-4h3.2a8.1 8.1 0 0 1 0 4h-3.2Z',
    database: 'M4 5c0-1.66 3.58-3 8-3s8 1.34 8 3-3.58 3-8 3-8-1.34-8-3Zm0 5v4c0 1.66 3.58 3 8 3s8-1.34 8-3v-4c-1.74 1.22-4.67 2-8 2s-6.26-.78-8-2Zm0 9v-3c1.74 1.22 4.67 2 8 2s6.26-.78 8-2v3c0 1.66-3.58 3-8 3s-8-1.34-8-3Z',
    shield: 'M12 2 4.5 5v5.5c0 5.1 3.2 9.7 7.5 11.5 4.3-1.8 7.5-6.4 7.5-11.5V5L12 2Zm-1 14-3-3 1.4-1.4 1.6 1.6 3.8-3.8 1.4 1.4L11 16Z',
    branch: 'M7 3a3 3 0 1 1 0 6 3 3 0 0 1 0-6Zm10 12a3 3 0 1 1 0 6 3 3 0 0 1 0-6ZM7 9v2c0 3.31 2.69 6 6 6h1v2h-1c-4.42 0-8-3.58-8-8V9h2Zm10-6a3 3 0 1 1 0 6 3 3 0 0 1 0-6Z',
    commit: 'M5 3h11l3 3v15H5V3Zm2 2v5h9V5H7Zm5 14a3 3 0 1 0 0-6 3 3 0 0 0 0 6Z',
    mail: 'M3 5h18v14H3V5Zm2 2v.35l7 4.38 7-4.38V7l-7 4.38L5 7Z',
    check: 'M9.2 16.4 4.8 12l1.8-1.8 2.6 2.6 8.2-8.2 1.8 1.8-10 10Z',
    cross: 'm7.4 5.6 4.6 4.6 4.6-4.6 1.8 1.8-4.6 4.6 4.6 4.6-1.8 1.8-4.6-4.6-4.6 4.6-1.8-1.8 4.6-4.6-4.6-4.6 1.8-1.8Z'
};
