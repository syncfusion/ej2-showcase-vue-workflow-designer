export const META: { [id: string]: { label: string; tint: string; icon: string; description: string } } = {
    SupportTicketWebhook: { label: 'Webhook trigger', tint: '#4f46e5', icon: 'webhook', description: 'Receives the submitted customer support ticket in real time.' },
    GetAvailableEngineers: { label: 'Postgres action', tint: '#0284c7', icon: 'database', description: 'Retrieves engineers currently available for the selected product team.' },
    SelectEngineerAI: { label: 'AI', tint: '#6d5dfc', icon: 'spark', description: 'Matches ticket details with expertise and selects the best engineer.' },
    AssignEngineer: { label: 'Postgres action', tint: '#d97706', icon: 'user-check', description: 'Assigns the selected engineer and updates availability atomically.' },
    NotifyCustomer: { label: 'Email notification', tint: '#0f8a9d', icon: 'mail', description: 'Sends the customer the assigned engineer and ticket details.' },
    Formatter: { label: 'Formatter', tint: '#0284c7', icon: 'format', description: 'Formats the engineers for the AI prompt.' },
    EngineersAvailable: { label: 'Condition', tint: '#38a169', icon: 'format', description: 'Checks that the product team has an available engineer.' },
    NotifyTeamNoEngineers: { label: 'Email notification', tint: '#d14a57', icon: 'mail', description: 'Tells the team that no engineer was available.' },
    TicketUnassigned: { label: 'Completed', tint: '#c83c4c', icon: 'status-cross', description: 'Ends the workflow without an assignment.' },
    TicketCompleted: { label: 'Completed', tint: '#16a34a', icon: 'check', description: 'Finishes the workflow after the ticket assignment is confirmed.' }
};

export const ICONS: { [name: string]: string } = {
    webhook: 'M12 2a10 10 0 1 0 0 20 10 10 0 0 0 0-20Zm6.92 6h-3.05a15.8 15.8 0 0 0-1.38-3.32A8.04 8.04 0 0 1 18.92 8ZM12 4.04c.84 1.02 1.54 2.35 1.94 3.96h-3.88c.4-1.61 1.1-2.94 1.94-3.96ZM4.26 14a8.1 8.1 0 0 1 0-4h3.2a16.8 16.8 0 0 0 0 4h-3.2Zm.82 2h3.05c.3 1.2.77 2.32 1.38 3.32A8.04 8.04 0 0 1 5.08 16Zm3.05-8H5.08a8.04 8.04 0 0 1 4.43-3.32A15.8 15.8 0 0 0 8.13 8ZM12 19.96A11.8 11.8 0 0 1 10.06 16h3.88A11.8 11.8 0 0 1 12 19.96ZM14.35 14h-4.7a14.4 14.4 0 0 1 0-4h4.7a14.4 14.4 0 0 1 0 4Zm.14 5.32c.61-1 .98-2.12 1.38-3.32h3.05a8.04 8.04 0 0 1-4.43 3.32ZM16.54 14a16.8 16.8 0 0 0 0-4h3.2a8.1 8.1 0 0 1 0 4h-3.2Z',
    database: 'M4 5c0-1.66 3.58-3 8-3s8 1.34 8 3-3.58 3-8 3-8-1.34-8-3Zm0 5v4c0 1.66 3.58 3 8 3s8-1.34 8-3v-4c-1.74 1.22-4.67 2-8 2s-6.26-.78-8-2Zm0 9v-3c1.74 1.22 4.67 2 8 2s6.26-.78 8-2v3c0 1.66-3.58 3-8 3s-8-1.34-8-3Z',
    format: 'M4 5h16v2H4V5Zm0 6h11v2H4v-2Zm0 6h8v2H4v-2Zm13-5 4 3-4 3v-2h-3v-2h3v-2Z',
    spark: 'M12 2c.5 5.1 4.4 9 9.5 9.5C16.4 12 12.5 15.9 12 21c-.5-5.1-4.4-9-9.5-9.5C7.6 11 11.5 7.1 12 2Z',
    'user-check': 'M9 11a4 4 0 1 0 0-8 4 4 0 0 0 0 8Zm0 2c-4.4 0-7 2.2-7 5v2h10.2a7 7 0 0 1-.2-1.5c0-2.1.9-4 2.4-5.3A15.7 15.7 0 0 0 9 13Zm9.2.8-3.7 3.7-1.7-1.7-1.3 1.4 3 3 5-5-1.3-1.4Z',
    mail: 'M3 5h18v14H3V5Zm2 2v.35l7 4.38 7-4.38V7l-7 4.38L5 7Z',
    check: 'M12 2a10 10 0 1 1 0 20 10 10 0 0 1 0-20Zm-1.1 14.2 6-6-1.4-1.4-4.6 4.6-2.4-2.4-1.4 1.4 3.8 3.8Z',
    'status-check': 'M5.5 12.5 9.5 16.5 18.5 7.5',
    'status-cross': 'M7.5 7.5 16.5 16.5M16.5 7.5 7.5 16.5'
};
